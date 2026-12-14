import {
  CreateOrderInput,
  ListOrdersInput as ListOrdersQueryInput,
  Order,
  OrderItem,
  OrderItemResponse,
  OrderPageResponse,
  OrderResponse,
  UpdateOrderInput,
} from '../../domain/orders/Order';
import { ValidationError, ValidationErrorDetail } from '../../domain/orders/errors';
import { Orders } from '../../domain/orders/Orders';
import { HttpRouter, HttpRequest, HttpResponse } from '../../application/http/HttpRouter';
import { OrderErrorHttpMapper } from '../../application/http/OrderErrorHttpMapper';

type RouteHandler = (req: HttpRequest, res: HttpResponse) => Promise<void>;
type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

interface RequestLike {
  body?: unknown;
  params?: Record<string, unknown>;
  query?: Record<string, unknown>;
  headers?: Record<string, unknown>;
}

interface ResponseLike {
  statusCode?: number;
  body?: unknown;
  headers?: Record<string, string>;
  status?: (code: number) => unknown;
  json?: (payload: unknown) => unknown;
  send?: (payload?: unknown) => unknown;
  end?: () => unknown;
  set?: (field: string, value: string) => unknown;
  header?: (field: string, value: string) => unknown;
  setHeader?: (field: string, value: string) => unknown;
}

interface MappedError {
  status: number;
  body: unknown;
}

const MAX_LIST_LIMIT = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function firstValue(value: unknown): unknown {
  return Array.isArray(value) ? value[0] : value;
}

function readText(value: unknown): string | undefined {
  const candidate = firstValue(value);
  if (typeof candidate !== 'string') {
    return undefined;
  }
  const trimmed = candidate.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readInteger(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) ? value : undefined;
}

function addDetail(details: ValidationErrorDetail[], field: string, message: string): void {
  details.push({ field, message });
}

function toOrderResponse(order: Order): OrderResponse {
  const items: OrderItemResponse[] = order.items.map((item) => ({
    productId: item.productId,
    quantity: item.quantity,
    unitPriceInCents: item.unitPriceInCents,
    subtotalInCents: item.quantity * item.unitPriceInCents,
  }));
  return {
    orderId: order.orderId,
    customerId: order.customerId,
    status: String(order.status),
    items,
    totalInCents: order.totalInCents,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    version: order.version,
  };
}

function applyStatus(response: ResponseLike, status: number): ResponseLike {
  response.statusCode = status;
  if (typeof response.status === 'function') {
    const result = response.status(status);
    if (result !== null && typeof result === 'object') {
      return result as ResponseLike;
    }
  }
  return response;
}

function writeJson(res: HttpResponse, status: number, body: unknown): void {
  const response = res as unknown as ResponseLike;
  response.body = body;
  const target = applyStatus(response, status);
  if (typeof target.json === 'function') {
    target.json(body);
    return;
  }
  if (typeof response.json === 'function') {
    response.json(body);
    return;
  }
  if (typeof target.send === 'function') {
    target.send(body);
    return;
  }
  if (typeof target.end === 'function') {
    target.end();
  }
}

function writeNoContent(res: HttpResponse): void {
  const response = res as unknown as ResponseLike;
  response.body = undefined;
  const target = applyStatus(response, 204);
  if (typeof target.send === 'function') {
    target.send();
    return;
  }
  if (typeof target.end === 'function') {
    target.end();
    return;
  }
  if (typeof target.json === 'function') {
    target.json(undefined);
  }
}

function setHeader(res: HttpResponse, name: string, value: string): void {
  const response = res as unknown as ResponseLike;
  response.headers = { ...(response.headers ?? {}), [name.toLowerCase()]: value };
  if (typeof response.set === 'function') {
    response.set(name, value);
    return;
  }
  if (typeof response.header === 'function') {
    response.header(name, value);
    return;
  }
  if (typeof response.setHeader === 'function') {
    response.setHeader(name, value);
  }
}

function readStatus(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 100 && value <= 599) {
    return value;
  }
  return undefined;
}

function extractMappedStatus(value: unknown): number | undefined {
  if (!isRecord(value)) {
    return undefined;
  }
  return readStatus(value.status) ?? readStatus(value.statusCode) ?? readStatus(value.httpStatus);
}

function extractMappedBody(value: unknown): unknown {
  if (!isRecord(value)) {
    return value;
  }
  if ('body' in value) {
    return value.body;
  }
  if ('payload' in value) {
    return value.payload;
  }
  if ('error' in value) {
    return { error: value.error };
  }
  return value;
}

function errorStatus(error: unknown): number | undefined {
  if (!isRecord(error)) {
    return undefined;
  }
  return readStatus(error.statusCode) ?? readStatus(error.httpStatus);
}

function errorBody(error: unknown): unknown {
  if (isRecord(error) && typeof error.toJSON === 'function') {
    return (error.toJSON as () => unknown).call(error);
  }
  if (isRecord(error) && typeof error.toErrorDetail === 'function') {
    return { error: (error.toErrorDetail as () => unknown).call(error) };
  }
  return undefined;
}

function internalErrorBody(): unknown {
  return {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Ocurrió un error interno al procesar la solicitud.',
      retryable: false,
    },
  };
}

export class OrdersController {
  constructor(
    private readonly orders: Orders,
    private readonly errors: OrderErrorHttpMapper,
  ) {}

  public register(router: HttpRouter): void {
    const routes: Array<{ method: HttpMethod; path: string; handler: RouteHandler }> = [
      { method: 'post', path: '/orders', handler: (req, res) => this.create(req, res) },
      { method: 'get', path: '/orders', handler: (req, res) => this.list(req, res) },
      { method: 'get', path: '/orders/:orderId', handler: (req, res) => this.getById(req, res) },
      { method: 'put', path: '/orders/:orderId', handler: (req, res) => this.update(req, res) },
      { method: 'patch', path: '/orders/:orderId', handler: (req, res) => this.update(req, res) },
      { method: 'delete', path: '/orders/:orderId', handler: (req, res) => this.remove(req, res) },
    ];
    for (const route of routes) {
      this.registerRoute(router, route.method, route.path, route.handler);
    }
  }

  public async create(req: HttpRequest, res: HttpResponse): Promise<void> {
    try {
      const input = this.parseCreate(this.request(req).body);
      const order = await this.orders.createOrder(input);
      const body = toOrderResponse(order);
      setHeader(res, 'Location', '/orders/' + encodeURIComponent(order.orderId));
      writeJson(res, 201, body);
    } catch (error) {
      await this.handleError(res, error);
    }
  }

  public async getById(req: HttpRequest, res: HttpResponse): Promise<void> {
    try {
      const orderId = this.readOrderId(req);
      const order = await this.orders.getOrder(orderId);
      writeJson(res, 200, toOrderResponse(order));
    } catch (error) {
      await this.handleError(res, error);
    }
  }

  public async update(req: HttpRequest, res: HttpResponse): Promise<void> {
    try {
      const request = this.request(req);
      const orderId = this.readOrderId(req);
      const input = this.parseUpdate(request.body);
      const order = await this.orders.updateOrder(orderId, input);
      writeJson(res, 200, toOrderResponse(order));
    } catch (error) {
      await this.handleError(res, error);
    }
  }

  public async remove(req: HttpRequest, res: HttpResponse): Promise<void> {
    try {
      const orderId = this.readOrderId(req);
      const version = this.readOptionalVersion(req);
      await this.orders.deleteOrder(orderId, version);
      writeNoContent(res);
    } catch (error) {
      await this.handleError(res, error);
    }
  }

  public async list(req: HttpRequest, res: HttpResponse): Promise<void> {
    try {
      const query = this.parseListQuery(this.request(req));
      const page = await this.orders.listOrders(query);
      const body: OrderPageResponse = {
        items: page.items.map(toOrderResponse),
        limit: page.limit,
      };
      if (page.nextCursor !== undefined) {
        body.nextCursor = page.nextCursor;
      }
      writeJson(res, 200, body);
    } catch (error) {
      await this.handleError(res, error);
    }
  }

  private request(req: HttpRequest): RequestLike {
    return req as unknown as RequestLike;
  }

  private registerRoute(
    router: HttpRouter,
    method: HttpMethod,
    path: string,
    handler: RouteHandler,
  ): void {
    const target = router as unknown as Record<string, unknown>;
    const direct = target[method];
    if (typeof direct === 'function') {
      (direct as (routePath: string, routeHandler: RouteHandler) => void).call(router, path, handler);
      return;
    }
    const specificName = 'register' + method.charAt(0).toUpperCase() + method.slice(1);
    const specific = target[specificName];
    if (typeof specific === 'function') {
      (specific as (routePath: string, routeHandler: RouteHandler) => void).call(router, path, handler);
      return;
    }
    for (const name of ['register', 'addRoute', 'route', 'on']) {
      const candidate = target[name];
      if (typeof candidate === 'function') {
        (candidate as (verb: string, routePath: string, routeHandler: RouteHandler) => void).call(
          router,
          method.toUpperCase(),
          path,
          handler,
        );
        return;
      }
    }
  }

  private readOrderId(req: HttpRequest): string {
    const request = this.request(req);
    const orderId = readText(request.params?.orderId);
    if (orderId === undefined) {
      throw new ValidationError('La solicitud contiene datos inválidos.', [
        { field: 'orderId', message: 'El identificador de la orden es obligatorio.' },
      ]);
    }
    return orderId;
  }

  private readOptionalVersion(req: HttpRequest): number | undefined {
    const request = this.request(req);
    let raw = firstValue(request.query?.version);
    if (raw === undefined && isRecord(request.body)) {
      raw = firstValue(request.body.version);
    }
    if (raw === undefined || raw === '') {
      return undefined;
    }
    const version = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isInteger(version) || version < 1) {
      throw new ValidationError('La solicitud contiene datos inválidos.', [
        { field: 'version', message: 'La versión debe ser un entero mayor o igual que 1.' },
      ]);
    }
    return version;
  }

  private parseCreate(body: unknown): CreateOrderInput {
    if (!isRecord(body)) {
      throw new ValidationError('La solicitud contiene datos inválidos.', [
        { field: 'body', message: 'El cuerpo debe ser un objeto JSON.' },
      ]);
    }
    const details: ValidationErrorDetail[] = [];
    const customerId = readText(body.customerId);
    if (customerId === undefined) {
      addDetail(details, 'customerId', 'El identificador del cliente es obligatorio.');
    }
    const items = this.parseItems(body.items, 'items', details);
    let orderId: string | undefined;
    if (body.orderId !== undefined) {
      orderId = readText(body.orderId);
      if (orderId === undefined) {
        addDetail(details, 'orderId', 'El identificador de la orden no puede estar vacío.');
      }
    }
    if (details.length > 0) {
      throw new ValidationError('La solicitud contiene datos inválidos.', details);
    }
    const input: CreateOrderInput = {
      customerId: customerId as string,
      items,
    };
    if (orderId !== undefined) {
      input.orderId = orderId;
    }
    return input;
  }

  private parseUpdate(body: unknown): UpdateOrderInput {
    if (!isRecord(body)) {
      throw new ValidationError('La solicitud contiene datos inválidos.', [
        { field: 'body', message: 'El cuerpo debe ser un objeto JSON.' },
      ]);
    }
    const details: ValidationErrorDetail[] = [];
    const version = readInteger(body.version);
    if (version === undefined || version < 1) {
      addDetail(details, 'version', 'La versión es obligatoria y debe ser un entero positivo.');
    }
    const input: UpdateOrderInput = { version: version ?? 0 };
    if (body.status !== undefined) {
      const status = readText(body.status);
      if (status === undefined) {
        addDetail(details, 'status', 'El estado debe ser un texto no vacío.');
      } else {
        input.status = status;
      }
    }
    if (body.customerId !== undefined) {
      const customerId = readText(body.customerId);
      if (customerId === undefined) {
        addDetail(details, 'customerId', 'El identificador del cliente no puede estar vacío.');
      } else {
        input.customerId = customerId;
      }
    }
    if (body.items !== undefined) {
      const items = this.parseItems(body.items, 'items', details);
      if (details.length === 0) {
        input.items = items;
      }
    }
    if (details.length > 0) {
      throw new ValidationError('La solicitud contiene datos inválidos.', details);
    }
    return input;
  }

  private parseItems(value: unknown, field: string, details: ValidationErrorDetail[]): OrderItem[] {
    if (!Array.isArray(value) || value.length === 0) {
      addDetail(details, field, 'Debe incluir al menos un ítem.');
      return [];
    }
    const items: OrderItem[] = [];
    value.forEach((raw, index) => {
      if (!isRecord(raw)) {
        addDetail(details, field + '[' + index + ']', 'El ítem debe ser un objeto.');
        return;
      }
      const productId = readText(raw.productId);\n      const quantity = readInteger(raw.quantity);\n      const unitPriceInCents = readInteger(raw.unitPriceInCents);\n      if (productId === undefined) {\n        addDetail(details, field + '[' + index + '].productId', 'El producto es obligatorio.');\n      }\n      if (quantity === undefined || quantity <= 0) {\n        addDetail(details, field + '[' + index + '].quantity', 'La cantidad debe ser un entero mayor que cero.');\n      }\n      if (unitPriceInCents === undefined || unitPriceInCents < 0) {\n        addDetail(\n          details,\n          field + '[' + index + '].unitPriceInCents',\n          'El precio unitario debe ser un entero mayor o igual que cero.',\n        );\n      }\n      if (\n        productId !== undefined &&\n        quantity !== undefined &&\n        quantity > 0 &&\n        unitPriceInCents !== undefined &&\n        unitPriceInCents >= 0\n      ) {\n        items.push({ productId, quantity, unitPriceInCents });\n      }\n    });\n    return items;\n  }\n\n  private parseListQuery(request: RequestLike): ListOrdersQueryInput {\n    const query = request.query ?? {};\n    const details: ValidationErrorDetail[] = [];\n    const status = this.optionalQueryText(query.status, 'status', details);\n    const customerId = this.optionalQueryText(query.customerId, 'customerId', details);\n    const cursor = this.optionalQueryText(query.cursor, 'cursor', details);\n    let limit: number | undefined;\n    const rawLimit = firstValue(query.limit);\n    if (rawLimit !== undefined && rawLimit !== '') {\n      const parsed = typeof rawLimit === 'number' ? rawLimit : Number(rawLimit);\n      if (!Number.isInteger(parsed)) {\n        addDetail(details, 'limit', 'El límite debe ser un número entero.');\n      } else if (parsed < 1 || parsed > MAX_LIST_LIMIT) {\n        addDetail(details, 'limit', 'El límite debe estar entre 1 y 100.');\n      } else {\n        limit = parsed;\n      }\n    }\n    if (details.length > 0) {\n      throw new ValidationError('La solicitud contiene datos inválidos.', details);\n    }\n    const input: ListOrdersQueryInput = {};\n    if (status !== undefined) {\n      input.status = status;\n    }\n    if (customerId !== undefined) {\n      input.customerId = customerId;\n    }\n    if (cursor !== undefined) {\n      input.cursor = cursor;\n    }\n    if (limit !== undefined) {\n      input.limit = limit;\n    }\n    return input;\n  }\n\n  private optionalQueryText(\n    value: unknown,\n    field: string,\n    details: ValidationErrorDetail[],\n  ): string | undefined {\n    if (value === undefined || value === '') {\n      return undefined;\n    }\n    const text = readText(value);\n    if (text === undefined) {\n      addDetail(details, field, 'El filtro debe ser un texto no vacío.');\n      return undefined;\n    }\n    return text;\n  }\n\n  private async handleError(res: HttpResponse, error: unknown): Promise<void> {\n    try {\n      const mapped = await this.mapError(error);\n      writeJson(res, mapped.status, mapped.body);\n    } catch {\n      writeJson(res, 500, internalErrorBody());\n    }\n  }\n\n  private async mapError(error: unknown): Promise<MappedError> {\n    const mapper = this.errors as unknown as Record<string, unknown> | undefined;\n    let raw: unknown;\n    if (typeof this.errors === 'function') {\n      raw = await (this.errors as unknown as (value: unknown) => unknown)(error);\n    } else if (mapper !== undefined) {\n      for (const name of ['map', 'toHttp', 'toHttpResponse', 'mapError', 'fromError', 'toResponse', 'handle']) {\n        const candidate = mapper[name];\n        if (typeof candidate === 'function') {\n          raw = await (candidate as (value: unknown) => unknown).call(this.errors, error);\n          break;\n        }\n      }\n    }\n    const status =\n      extractMappedStatus(raw) ??\n      errorStatus(error) ??\n      (error instanceof ValidationError ? 400 : 500);\n    const body = extractMappedBody(raw) ?? errorBody(error) ?? internalErrorBody();\n    return { status, body };\n  }\n}\n<<<END FILE>>>\n<<<FILE path="src/application/orders/OrderListQuery.ts">>>
import {\n  ListOrdersInput as ListOrdersQueryInput,\n  Order,\n  OrderListCriteria as ListOrdersCriteria,\n  OrderStatus,\n} from '../../domain/orders/Order';\nimport {\n  InvalidCursorError,\n  ValidationError,\n  ValidationErrorDetail,\n} from '../../domain/orders/errors';\nimport {\n  CreateOrderCursorInput,\n  OrderCursorCodec,\n} from '../../domain/orders/OrderCursor';\nimport {\n  OrderCursorPosition,\n  OrderListQueryPolicy,\n  OrderReadStrategy,\n} from '../../domain/orders/OrderListQueryPolicy';\n\nconst DEFAULT_LIMIT = 20;\nconst MAX_LIMIT = 100;\nconst STATUS_INDEX_NAME = 'status-createdAt-index';\nconst DEFAULT_CURSOR_SECRET = 'orders-cursor-local-signing-key';\nconst ALLOWED_STATUSES: readonly OrderStatus[] = [\n  'PENDING',\n  'CONFIRMED',\n  'SHIPPED',\n  'DELIVERED',\n  'CANCELLED',\n];\n\nexport class InvalidOrderQueryError extends ValidationError {\n  constructor(\n    message = 'La consulta de órdenes no es válida.',\n    details: readonly ValidationErrorDetail[] = [],\n  ) {\n    super(message, details, 'INVALID_ORDER_QUERY');\n    this.name = 'InvalidOrderQueryError';\n  }\n}\n\nexport class InvalidOrderCursorError extends InvalidCursorError {\n  constructor(message = 'El cursor de paginación no es válido para esta consulta.') {\n    super(message);\n    this.name = 'InvalidOrderCursorError';\n  }\n}\n\nexport interface OrderListQueryOptions {\n  cursorCodec?: OrderCursorCodec;\n  secret?: string;\n  cursorSecret?: string;\n  ttlSeconds?: number;\n  now?: () => number;\n}\n\nexport class OrderListQuery implements OrderListQueryPolicy {\n  private readonly cursorCodec: OrderCursorCodec;\n\n  constructor(\n    codecOrOptions: OrderCursorCodec | OrderListQueryOptions = {},\n    extraOptions: OrderListQueryOptions = {},\n  ) {\n    if (codecOrOptions instanceof OrderCursorCodec) {\n      this.cursorCodec = codecOrOptions;\n      return;\n    }\n    const options: OrderListQueryOptions = { ...codecOrOptions, ...extraOptions };\n    if (options.cursorCodec !== undefined) {\n      this.cursorCodec = options.cursorCodec;\n      return;\n    }\n    this.cursorCodec = new OrderCursorCodec({\n      secret: options.cursorSecret ?? options.secret ?? DEFAULT_CURSOR_SECRET,\n      ttlSeconds: options.ttlSeconds,\n      now: options.now,\n    });\n  }\n\n  public parse(input: ListOrdersQueryInput): ListOrdersCriteria {\n    const criteria = this.normalize(input);\n    if (criteria.cursor !== undefined) {\n      this.readCursor(criteria.cursor, criteria);\n    }\n    return criteria;\n  }\n\n  public nextCursor(items: Order[], criteria: ListOrdersCriteria): string | undefined {\n    if (!Array.isArray(items) || items.length <= criteria.limit) {\n      return undefined;\n    }\n    const lastVisible = items[criteria.limit - 1];\n    if (lastVisible === undefined) {\n      return undefined;\n    }\n    const lastEvaluatedKey = this.buildLastEvaluatedKey(lastVisible, criteria);\n    if (lastEvaluatedKey === undefined) {\n      return undefined;\n    }\n    return this.createCursor(criteria, lastEvaluatedKey, this.selectStrategy(criteria));\n  }\n\n  public normalize(query: ListOrdersQueryInput): ListOrdersCriteria {\n    const source = query ?? {};\n    const details: ValidationErrorDetail[] = [];\n    const limit = this.normalizeLimit(source.limit, details);\n    const status = this.normalizeStatus(source.status);\n    const customerId = this.normalizeCustomerId(source.customerId);\n    const cursor = this.normalizeCursor(source.cursor, details);\n    if (details.length > 0) {\n      throw new InvalidOrderQueryError('La consulta de órdenes no es válida.', details);\n    }\n    const criteria: ListOrdersCriteria = { limit };\n    if (status !== undefined) {\n      criteria.status = status;\n    }\n    if (customerId !== undefined) {\n      criteria.customerId = customerId;\n    }\n    if (cursor !== undefined) {\n      criteria.cursor = cursor;\n    }\n    return this.attachStrategy(criteria);\n  }\n\n  public selectStrategy(query: ListOrdersCriteria): OrderReadStrategy {\n    return query.status !== undefined\n      ? OrderReadStrategy.STATUS_CREATED_AT_INDEX\n      : OrderReadStrategy.BOUNDED_SCAN;\n  }\n\n  public createCursor(\n    query: ListOrdersCriteria,\n    lastEvaluatedKey: Record<string, unknown>,\n    strategy: OrderReadStrategy = this.selectStrategy(query),\n  ): string {\n    const input: CreateOrderCursorInput = {\n      strategy,\n      filters: this.filtersOf(query),\n      lastEvaluatedKey,\n    };\n    return this.cursorCodec.create(input);\n  }\n\n  public readCursor(cursor: string, query: ListOrdersCriteria): OrderCursorPosition {\n    try {\n      const payload = this.cursorCodec.decode(cursor, this.filtersOf(query));\n      const strategy = this.isStrategy(payload.strategy)\n        ? payload.strategy\n        : this.selectStrategy(query);\n      return {\n        strategy,\n        lastEvaluatedKey: payload.lastEvaluatedKey,\n      };\n    } catch (error) {\n      if (error instanceof InvalidOrderCursorError) {\n        throw error;\n      }\n      const message = error instanceof Error && error.message.length > 0 ? error.message : undefined;\n      throw new InvalidOrderCursorError(message);\n    }\n  }\n\n  private normalizeLimit(\n    value: number | undefined,\n    details: ValidationErrorDetail[],\n  ): number {\n    if (value === undefined || value === null) {\n      return DEFAULT_LIMIT;\n    }\n    const numeric = typeof value === 'number' ? value : Number(value);\n    if (!Number.isInteger(numeric) || numeric < 1 || numeric > MAX_LIMIT) {\n      details.push({\n        field: 'limit',\n        message: 'El límite debe ser un entero entre 1 y 100.',\n      });\n      return DEFAULT_LIMIT;\n    }\n    return numeric;\n  }\n\n  private normalizeStatus(value: string | undefined): OrderStatus | undefined {\n    if (typeof value !== 'string') {\n      return undefined;\n    }\n    const candidate = value.trim().toUpperCase();\n    return (ALLOWED_STATUSES as readonly string[]).includes(candidate)\n      ? (candidate as OrderStatus)\n      : undefined;\n  }\n\n  private normalizeCustomerId(value: string | undefined): string | undefined {\n    if (typeof value !== 'string') {\n      return undefined;\n    }\n    const trimmed = value.trim();\n    return trimmed.length > 0 ? trimmed : undefined;\n  }\n\n  private normalizeCursor(\n    value: string | undefined,\n    details: ValidationErrorDetail[],\n  ): string | undefined {\n    if (value === undefined || value === null) {\n      return undefined;\n    }\n    if (typeof value !== 'string') {\n      details.push({ field: 'cursor', message: 'El cursor debe ser un texto opaco.' });\n      return undefined;\n    }\n    const trimmed = value.trim();\n    return trimmed.length > 0 ? trimmed : undefined;\n  }\n\n  private attachStrategy(criteria: ListOrdersCriteria): ListOrdersCriteria {\n    const strategy = this.selectStrategy(criteria);\n    const indexName =\n      strategy === OrderReadStrategy.STATUS_CREATED_AT_INDEX ? STATUS_INDEX_NAME : undefined;\n    const extra: Record<string, unknown> = {\n      strategy,\n      readStrategy: strategy,\n      queryStrategy: strategy,\n    };\n    if (indexName !== undefined) {\n      extra.indexName = indexName;\n    }\n    for (const [key, value] of Object.entries(extra)) {\n      Object.defineProperty(criteria, key, {\n        value,\n        enumerable: false,\n        configurable: true,\n        writable: false,\n      });\n    }\n    return criteria;\n  }\n\n  private filtersOf(query: ListOrdersCriteria): { status?: string; customerId?: string } {\n    const filters: { status?: string; customerId?: string } = {};\n    if (query.status !== undefined) {\n      filters.status = query.status;\n    }\n    if (query.customerId !== undefined) {\n      filters.customerId = query.customerId;\n    }\n    return filters;\n  }\n\n  private buildLastEvaluatedKey(\n    order: Order,\n    criteria: ListOrdersCriteria,\n  ): Record<string, unknown> | undefined {\n    if (typeof order.orderId !== 'string' || order.orderId.length === 0) {\n      return undefined;\n    }\n    const key: Record<string, unknown> = { orderId: order.orderId };\n    if (this.selectStrategy(criteria) === OrderReadStrategy.STATUS_CREATED_AT_INDEX) {\n      if (typeof order.status === 'string') {\n        key.status = order.status;\n      }\n      if (typeof order.createdAt === 'string') {\n        key.createdAt = order.createdAt;\n      }\n    }\n    return key;\n  }\n\n  private isStrategy(value: string): value is OrderReadStrategy {\n    return (\n      value === OrderReadStrategy.STATUS_CREATED_AT_INDEX ||\n      value === OrderReadStrategy.BOUNDED_SCAN\n    );\n  }\n}\n<<<END FILE>>>\n<<<FILE path="src/acceptance/f2.test.ts">>>
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';\nimport type { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';\nimport { OrdersController } from '../infrastructure/http/OrdersController';\nimport { OrderService } from '../application/orders/OrderService';\nimport {\n  DynamoOrderRepository,\n  OrderRepositoryUnavailableError,\n} from '../infrastructure/dynamodb/DynamoOrderRepository';\nimport {\n  CreateOrderInput,\n  Order,\n  OrderItem,\n  OrderListCriteria,\n  OrderPage,\n  UpdateOrderInput,\n} from '../domain/orders/Order';\nimport { OrderNotFoundError, ValidationError } from '../domain/orders/errors';\nimport { OrderRepository, OrderRepositoryPage } from '../domain/orders/OrderRepository';\nimport { Orders } from '../domain/orders/Orders';\nimport {\n  OrderListQueryPolicy,\n  OrderReadStrategy,\n} from '../domain/orders/OrderListQueryPolicy';\nimport { HttpRouter, HttpRequest, HttpResponse } from '../application/http/HttpRouter';\nimport { OrderErrorHttpMapper } from '../application/http/OrderErrorHttpMapper';\n\nfunction makeOrder(overrides: Partial<Order> = {}): Order {\n  const items: OrderItem[] = [\n    { productId: 'product-1', quantity: 2, unitPriceInCents: 1500 },\n  ];\n  return {\n    orderId: 'order-1',\n    customerId: 'customer-1',\n    status: 'PENDING',\n    items,\n    totalInCents: 3000,\n    createdAt: '2026-01-01T00:00:00.000Z',\n    updatedAt: '2026-01-01T00:00:00.000Z',\n    version: 1,\n    ...overrides,\n  };\n}\n\nfunction makeStoredItem(overrides: Record<string, unknown> = {}): Record<string, unknown> {\n  return {\n    orderId: 'order-1',\n    customerId: 'customer-1',\n    status: 'PENDING',\n    items: [{ productId: 'product-1', quantity: 2, unitPriceInCents: 1500 }],\n    totalInCents: 3000,\n    createdAt: '2026-01-01T00:00:00.000Z',\n    updatedAt: '2026-01-01T00:00:00.000Z',\n    version: 1,\n    ...overrides,\n  };\n}\n\nclass TestHttpResponse {\n  public statusCode = 200;\n  public body: unknown;\n  public headers: Record<string, string> = {};\n\n  public status(code: number): this {\n    this.statusCode = code;\n    return this;\n  }\n\n  public json(payload: unknown): this {\n    this.body = payload;\n    return this;\n  }\n\n  public send(payload?: unknown): this {\n    this.body = payload;\n    return this;\n  }\n\n  public end(): this {\n    return this;\n  }\n\n  public set(field: string, value: string): this {\n    this.headers[field.toLowerCase()] = value;\n    return this;\n  }\n}\n\nclass TestHttpRouter {\n  public readonly routes: Array<{\n    method: string;\n    path: string;\n    handler: (req: HttpRequest, res: HttpResponse) => Promise<void>;\n  }> = [];\n\n  public get(path: string, handler: (req: HttpRequest, res: HttpResponse) => Promise<void>): void {\n    this.add('GET', path, handler);\n  }\n\n  public post(path: string, handler: (req: HttpRequest, res: HttpResponse) => Promise<void>): void {\n    this.add('POST', path, handler);\n  }\n\n  public put(path: string, handler: (req: HttpRequest, res: HttpResponse) => Promise<void>): void {\n    this.add('PUT', path, handler);\n  }\n\n  public patch(path: string, handler: (req: HttpRequest, res: HttpResponse) => Promise<void>): void {\n    this.add('PATCH', path, handler);\n  }\n\n  public delete(path: string, handler: (req: HttpRequest, res: HttpResponse) => Promise<void>): void {\n    this.add('DELETE', path, handler);\n  }\n\n  private add(\n    method: string,\n    path: string,\n    handler: (req: HttpRequest, res: HttpResponse) => Promise<void>,\n  ): void {\n    this.routes.push({ method, path, handler });\n  }\n}\n\nclass FakeOrderRepository implements OrderRepository {\n  public readonly created: Order[] = [];\n  public readonly updated: Array<{ order: Order; expectedVersion: number }> = [];\n  public readonly deleted: Array<{ orderId: string; expectedVersion: number }> = [];\n  public readonly orders = new Map<string, Order>();\n  public listResult: OrderRepositoryPage = { items: [], limit: 20 };\n  public lastCriteria?: OrderListCriteria;\n\n  public async create(order: Order): Promise<void> {\n    this.created.push(order);\n    this.orders.set(order.orderId, order);\n  }\n\n  public async findById(orderId: string): Promise<Order | null> {\n    return this.orders.get(orderId) ?? null;\n  }\n\n  public async list(criteria: OrderListCriteria): Promise<OrderRepositoryPage> {\n    this.lastCriteria = criteria;\n    return this.listResult;\n  }\n\n  public async update(order: Order, expectedVersion: number): Promise<void> {\n    this.updated.push({ order, expectedVersion });\n    this.orders.set(order.orderId, order);\n  }\n\n  public async delete(orderId: string, expectedVersion: number): Promise<void> {\n    this.deleted.push({ orderId, expectedVersion });\n    this.orders.delete(orderId);\n  }\n}\n\ninterface SentCommand {\n  name: string;\n  input: Record<string, unknown>;\n}\n\nclass FakeDocumentClient {\n  public readonly sent: SentCommand[] = [];\n\n  constructor(private readonly responder: (command: SentCommand) => unknown) {}\n\n  public async send(command: { constructor?: { name?: string }; input?: Record<string, unknown> }): Promise<unknown> {\n    const sent: SentCommand = {\n      name: command?.constructor?.name ?? 'UnknownCommand',\n      input: command?.input ?? {},\n    };\n    this.sent.push(sent);\n    return this.responder(sent);\n  }\n}\n\nfunction asDocumentClient(fake: FakeDocumentClient): DynamoDBDocumentClient {\n  return fake as unknown as DynamoDBDocumentClient;\n}\n\nfunction asRequest(value: unknown): HttpRequest {\n  return value as HttpRequest;\n}\n\nfunction asResponse(value: TestHttpResponse): HttpResponse {\n  return value as unknown as HttpResponse;\n}\n\nfunction newController(): {\n  controller: OrdersController;\n  orders: jest.Mocked<Orders>;\n  mapper: { map: jest.Mock };\n} {\n  const orders: jest.Mocked<Orders> = {\n    createOrder: jest.fn(),\n    listOrders: jest.fn(),\n    getOrder: jest.fn(),\n    updateOrder: jest.fn(),\n    deleteOrder: jest.fn(),\n  };\n  const mapper = { map: jest.fn() };\n  const controller = new OrdersController(\n    orders,\n    mapper as unknown as OrderErrorHttpMapper,\n  );\n  return { controller, orders, mapper };\n}\n\ndescribe('OrderService', () => {\n  it('Crea una orden pendiente y calcula el total', async () => {\n    const repository = new FakeOrderRepository();\n    const service = new OrderService(repository);\n    const input: CreateOrderInput = {\n      customerId: 'customer-1',\n      items: [\n        { productId: 'product-1', quantity: 2, unitPriceInCents: 1500 },\n        { productId: 'product-2', quantity: 1, unitPriceInCents: 500 },\n      ],\n    };\n\n    const order = await service.createOrder(input);\n\n    expect(order.totalInCents).toBe(3500);\n    expect(order.status).toBe('PENDING');\n    expect(order.orderId.length).toBeGreaterThan(0);\n    expect(Number.isNaN(Date.parse(order.createdAt))).toBe(false);\n    expect(Number.isNaN(Date.parse(order.updatedAt))).toBe(false);\n    expect(repository.created).toHaveLength(1);\n    expect(repository.created[0].totalInCents).toBe(3500);\n  });\n\n  it('Aplica una transición de estado válida', async () => {\n    const repository = new FakeOrderRepository();\n    const existing = makeOrder({ status: 'PENDING', version: 1 });\n    repository.orders.set(existing.orderId, existing);\n    const service = new OrderService(repository);\n\n    const updated = await service.updateOrder(existing.orderId, {\n      version: 1,\n      status: 'CONFIRMED',\n    });\n\n    expect(updated.status).toBe('CONFIRMED');\n    expect(repository.updated).toHaveLength(1);\n    expect(repository.updated[0].order.status).toBe('CONFIRMED');\n  });\n\n  it('Normaliza la consulta antes de listar', async () => {\n    const repository = new FakeOrderRepository();\n    const criteria: OrderListCriteria = { status: 'CONFIRMED', limit: 7 };\n    const page: OrderPage = {\n      items: [makeOrder({ status: 'CONFIRMED' })],\n      limit: 7,\n      nextCursor: 'next-cursor',\n    };\n    repository.listResult = page;\n    const policy: OrderListQueryPolicy = {\n      normalize: jest.fn().mockReturnValue(criteria),\n      selectStrategy: jest.fn().mockReturnValue(OrderReadStrategy.STATUS_CREATED_AT_INDEX),\n      createCursor: jest.fn(),\n      readCursor: jest.fn(),\n    };\n    const service = new OrderService(repository, policy);\n\n    const result = await service.listOrders({ status: 'CONFIRMED' });\n\n    expect(policy.normalize).toHaveBeenCalledWith({ status: 'CONFIRMED' });\n    expect(repository.lastCriteria).toBe(criteria);\n    expect(result).toBe(page);\n  });\n\n  it('Rechaza ítems inválidos', async () => {\n    const repository = new FakeOrderRepository();\n    const service = new OrderService(repository);\n\n    const withoutItems = await service\n      .createOrder({ customerId: 'customer-1', items: [] })\n      .then(() => undefined)\n      .catch((error) => error);\n    const invalidQuantity = await service\n      .createOrder({\n        customerId: 'customer-1',\n        items: [{ productId: 'product-1', quantity: 0, unitPriceInCents: 100 }],\n      })\n      .then(() => undefined)\n      .catch((error) => error);\n\n    expect(withoutItems).toBeInstanceOf(ValidationError);\n    expect(invalidQuantity).toBeInstanceOf(ValidationError);\n    expect(repository.created).toHaveLength(0);\n  });\n\n  it('Rechaza una transición inválida', async () => {\n    const repository = new FakeOrderRepository();\n    const existing = makeOrder({ status: 'DELIVERED', version: 2 });\n    repository.orders.set(existing.orderId, existing);\n    const service = new OrderService(repository);\n\n    const error = await service\n      .updateOrder(existing.orderId, { version: 2, status: 'PENDING' })\n      .then(() => undefined)\n      .catch((failure) => failure);\n\n    expect(error).toBeInstanceOf(Error);\n    const name = (error as Error).name;\n    const message = (error as Error).message;\n    expect(\n      ['InvalidOrderTransitionError', 'InvalidOrderStateTransitionError'].includes(name) ||\n        /transici|estado/i.test(message),\n    ).toBe(true);\n    expect(repository.updated).toHaveLength(0);\n  });\n\n  it('Informa una orden inexistente', async () => {\n    const repository = new FakeOrderRepository();\n    const service = new OrderService(repository);\n\n    const getError = await service\n      .getOrder('missing-order')\n      .then(() => undefined)\n      .catch((error) => error);\n    const updateError = await service\n      .updateOrder('missing-order', { version: 1, status: 'CONFIRMED' })\n      .then(() => undefined)\n      .catch((error) => error);\n\n    expect(getError).toBeInstanceOf(OrderNotFoundError);\n    expect(updateError).toBeInstanceOf(OrderNotFoundError);\n    expect(repository.updated).toHaveLength(0);\n  });\n});\n\ndescribe('DynamoOrderRepository', () => {\n  it('Guarda sin sobrescribir otra orden', async () => {\n    const client = new FakeDocumentClient(() => ({}));\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n    const order = makeOrder();\n\n    await repository.save(order);\n\n    const put = client.sent.find((command) => command.name.includes('Put'));\n    expect(put).toBeDefined();\n    expect(put?.input.TableName).toBe('Orders');\n    expect(put?.input.Item).toMatchObject({ orderId: order.orderId, customerId: order.customerId });\n    expect(String(put?.input.ConditionExpression)).toContain('attribute_not_exists');\n    expect(String(put?.input.ConditionExpression)).toContain('orderId');\n  });\n\n  it('Recupera y mapea una orden', async () => {\n    const stored = makeStoredItem({\n      status: 'CONFIRMED',\n      version: 3,\n      items: [{ productId: 'product-1', quantity: 2, unitPriceInCents: 1500 }],\n      totalInCents: 3000,\n    });\n    const client = new FakeDocumentClient((command) =>\n      command.name.includes('Get') ? { Item: stored } : {},\n    );\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n\n    const order = await repository.findById('order-1');\n\n    const get = client.sent.find((command) => command.name.includes('Get'));\n    expect(get?.input.Key).toEqual({ orderId: 'order-1' });\n    expect(order).not.toBeNull();\n    expect(order?.orderId).toBe('order-1');\n    expect(order?.status).toBe('CONFIRMED');\n    expect(order?.items).toHaveLength(1);\n    expect(order?.items[0]).toMatchObject({ productId: 'product-1', quantity: 2 });\n    expect(order?.totalInCents).toBe(3000);\n  });\n\n  it('Actualiza con condición de existencia', async () => {\n    const stored = makeStoredItem({ status: 'CONFIRMED', version: 2 });\n    const client = new FakeDocumentClient((command) =>\n      command.name.includes('Update') ? { Attributes: stored } : {},\n    );\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n    const order = makeOrder({ status: 'CONFIRMED', version: 1 });\n\n    const updated = await repository.update(order);\n\n    const update = client.sent.find((command) => command.name.includes('Update'));\n    expect(update?.input.Key).toEqual({ orderId: 'order-1' });\n    expect(String(update?.input.ConditionExpression)).toContain('attribute_exists');\n    expect(updated).toBeDefined();\n    expect((updated as Order).version).toBeGreaterThanOrEqual(2);\n    expect((updated as Order).status).toBe('CONFIRMED');\n  });\n\n  it('Elimina con confirmación de existencia', async () => {\n    const client = new FakeDocumentClient(() => ({}));\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n\n    await repository.delete('order-1');\n\n    const deletion = client.sent.find((command) => command.name.includes('Delete'));\n    expect(deletion).toBeDefined();\n    expect(deletion?.input.Key).toEqual({ orderId: 'order-1' });\n    expect(String(deletion?.input.ConditionExpression)).toContain('attribute_exists');\n  });\n\n  it('Consulta por estado mediante el índice', async () => {\n    let queryCount = 0;\n    const client = new FakeDocumentClient((command) => {\n      if (command.name.includes('Query')) {\n        queryCount += 1;\n        if (queryCount === 1) {\n          return {\n            Items: [makeStoredItem({ status: 'CONFIRMED' })],\n            LastEvaluatedKey: {\n              orderId: 'order-1',\n              status: 'CONFIRMED',\n              createdAt: '2026-01-01T00:00:00.000Z',\n            },\n          };\n        }\n        return { Items: [] };\n      }\n      if (command.name.includes('Scan')) {\n        return { Items: [] };\n      }\n      return {};\n    });\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n\n    const firstPage = await repository.list({ status: 'CONFIRMED', limit: 10 });\n    expect(firstPage.nextCursor).toEqual(expect.any(String));\n\n    const firstQuery = client.sent.find((command) => command.name.includes('Query'));\n    expect(firstQuery?.input.IndexName).toBe('status-createdAt-index');\n    expect(firstQuery?.input.Limit).toBe(10);\n    expect(String(firstQuery?.input.KeyConditionExpression)).toContain('status');\n\n    await repository.list({\n      status: 'CONFIRMED',\n      limit: 10,\n      cursor: firstPage.nextCursor,\n    });\n\n    const queries = client.sent.filter((command) => command.name.includes('Query'));\n    expect(queries).toHaveLength(2);\n    expect(queries[1].input.ExclusiveStartKey).toBeDefined();\n    expect(queries[1].input.ExclusiveStartKey).toMatchObject({ orderId: 'order-1' });\n    expect(client.sent.some((command) => command.name.includes('Scan'))).toBe(false);\n  });\n\n  it('Traduce una condición fallida', async () => {\n    const conditional = new ConditionalCheckFailedException({\n      message: 'The conditional request failed',\n      $metadata: {},\n    });\n    const client = new FakeDocumentClient(() => {\n      throw conditional;\n    });\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n\n    const error = await repository\n      .save(makeOrder())\n      .then(() => undefined)\n      .catch((failure) => failure);\n\n    expect(error).toBeDefined();\n    expect(error).not.toBe(conditional);\n    expect(error).toBeInstanceOf(Error);\n    expect((error as Error).name).not.toBe('ConditionalCheckFailedException');\n    expect([\n      'DuplicateOrderError',\n      'OrderConflictError',\n      'OrderVersionConflictError',\n      'OrderNotFoundError',\n    ]).toContain((error as Error).name);\n  });\n\n  it('Aísla un fallo del cliente', async () => {\n    const client = new FakeDocumentClient(() => {\n      throw new Error('connect ECONNREFUSED 127.0.0.1:8000');\n    });\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n\n    const error = await repository\n      .findById('order-1')\n      .then(() => undefined)\n      .catch((failure) => failure);\n\n    expect(error).toBeInstanceOf(OrderRepositoryUnavailableError);\n  });\n});\n\ndescribe('OrdersController', () => {\n  it('Registra el contrato REST completo', () => {\n    const { controller } = newController();\n    const router = new TestHttpRouter();\n\n    controller.register(router as unknown as HttpRouter);\n\n    const routes = router.routes.map((route) => route.method + ' ' + route.path);\n    expect(routes).toEqual(\n      expect.arrayContaining([\n        'POST /orders',\n        'GET /orders',\n        'GET /orders/:orderId',\n        'PATCH /orders/:orderId',\n        'DELETE /orders/:orderId',\n      ]),\n    );\n    expect(routes).toContain('PUT /orders/:orderId');\n  });\n\n  it('Crea una orden y responde 201', async () => {\n    const { controller, orders } = newController();\n    const order = makeOrder();\n    orders.createOrder.mockResolvedValue(order);\n    const request = asRequest({\n      body: {\n        customerId: 'customer-1',\n        items: [{ productId: 'product-1', quantity: 2, unitPriceInCents: 1500 }],\n      },\n    });\n    const response = new TestHttpResponse();\n\n    await controller.create(request, asResponse(response));\n\n    expect(orders.createOrder).toHaveBeenCalledWith({\n      customerId: 'customer-1',\n      items: [{ productId: 'product-1', quantity: 2, unitPriceInCents: 1500 }],\n    });\n    expect(response.statusCode).toBe(201);\n    expect(response.headers.location).toBe('/orders/order-1');\n    expect(response.body).toMatchObject({\n      orderId: 'order-1',\n      status: 'PENDING',\n      totalInCents: 3000,\n    });\n  });\n\n  it('Elimina una orden y responde 204', async () => {\n    const { controller, orders } = newController();\n    orders.deleteOrder.mockResolvedValue(undefined);\n    const request = asRequest({ params: { orderId: 'order-1' }, query: {} });\n    const response = new TestHttpResponse();\n\n    await controller.remove(request, asResponse(response));\n\n    expect(orders.deleteOrder).toHaveBeenCalledTimes(1);\n    expect(orders.deleteOrder.mock.calls[0][0]).toBe('order-1');\n    expect(response.statusCode).toBe(204);\n    expect(response.body).toBeUndefined();\n  });\n\n  it('Rechaza una solicitud mal formada', async () => {\n    const { controller, orders } = newController();\n    const createResponse = new TestHttpResponse();\n    const updateResponse = new TestHttpResponse();\n\n    await controller.create(\n      asRequest({ body: { customerId: '', items: [] } }),\n      asResponse(createResponse),\n    );\n    await controller.update(\n      asRequest({ params: { orderId: 'order-1' }, body: { status: 'CONFIRMED' } }),\n      asResponse(updateResponse),\n    );\n\n    expect(orders.createOrder).not.toHaveBeenCalled();\n    expect(orders.updateOrder).not.toHaveBeenCalled();\n    expect(createResponse.statusCode).toBe(400);\n    expect(updateResponse.statusCode).toBe(400);\n    const createBody = createResponse.body as {\n      error: { details?: Array<{ field: string; message: string }> };\n    };\n    const updateBody = updateResponse.body as {\n      error: { details?: Array<{ field: string; message: string }> };\n    };\n    expect(createBody.error.details?.length).toBeGreaterThan(0);\n    expect(updateBody.error.details?.length).toBeGreaterThan(0);\n  });\n\n  it('Delega una orden inexistente al mapeador', async () => {\n    const { controller, orders, mapper } = newController();\n    const notFound = new OrderNotFoundError('missing-order');\n    orders.getOrder.mockRejectedValue(notFound);\n    mapper.map.mockReturnValue({\n      statusCode: 404,\n      body: {\n        error: {\n          code: 'ORDER_NOT_FOUND',\n          message: 'La orden no existe.',\n          retryable: false,\n        },\n      },\n    });\n    const response = new TestHttpResponse();\n\n    await controller.getById(\n      asRequest({ params: { orderId: 'missing-order' } }),\n      asResponse(response),\n    );\n\n    expect(mapper.map).toHaveBeenCalledWith(notFound);\n    expect(response.statusCode).toBe(404);\n    expect(JSON.stringify(response.body)).not.toContain('stack');\n    expect(JSON.stringify(response.body)).not.toContain('at OrdersController');\n  });\n});\n<<<END FILE>>>\n<<<FILE path="src/acceptance/f3.test.ts">>>\nimport { Order } from '../domain/orders/Order';\nimport { OrderReadStrategy } from '../domain/orders/OrderListQueryPolicy';\nimport {\n  InvalidOrderCursorError,\n  InvalidOrderQueryError,\n  OrderListQuery,\n} from '../application/orders/OrderListQuery';\n\nfunction makeOrder(orderId: string, status: Order['status'] = 'PENDING'): Order {\n  return {\n    orderId,\n    customerId: 'customer-1',\n    status,\n    items: [{ productId: 'product-1', quantity: 1, unitPriceInCents: 1000 }],\n    totalInCents: 1000,\n    createdAt: '2026-01-01T00:00:00.000Z',\n    updatedAt: '2026-01-01T00:00:00.000Z',\n    version: 1,\n  };\n}\n\nfunction capture(action: () => unknown): unknown {\n  try {\n    action();\n    return undefined;\n  } catch (error) {\n    return error;\n  }\n}\n\ndescribe('OrderListQuery', () => {\n  it('Aplica paginación acotada por defecto', () => {\n    const query = new OrderListQuery();\n\n    const criteria = query.parse({});\n\n    expect(criteria.limit).toBe(20);\n    expect(criteria.cursor).toBeUndefined();\n    expect(query.selectStrategy(criteria)).toBe(OrderReadStrategy.BOUNDED_SCAN);\n  });\n\n  it('Selecciona el índice de estado', () => {\n    const query = new OrderListQuery();\n\n    const criteria = query.parse({ status: 'CONFIRMED', limit: 10 });\n\n    expect(criteria.status).toBe('CONFIRMED');\n    expect(criteria.limit).toBe(10);\n    expect(query.selectStrategy(criteria)).toBe(OrderReadStrategy.STATUS_CREATED_AT_INDEX);\n    expect((criteria as unknown as { indexName?: string }).indexName).toBe(\n      'status-createdAt-index',\n    );\n  });\n\n  it('Emite cursor solo cuando hay página siguiente', () => {\n    const query = new OrderListQuery();\n    const criteria = query.parse({ status: 'PENDING', limit: 2 });\n    const exactPage = [makeOrder('order-1'), makeOrder('order-2')];\n    const extraPage = [...exactPage, makeOrder('order-3')];\n\n    expect(query.nextCursor(exactPage, criteria)).toBeUndefined();\n\n    const cursor = query.nextCursor(extraPage, criteria);\n    expect(typeof cursor).toBe('string');\n    expect(cursor).not.toContain('order-1');\n\n    const nextCriteria = query.parse({ status: 'PENDING', limit: 2, cursor });\n    expect(nextCriteria.cursor).toBe(cursor);\n  });\n\n  it('Rechaza un límite fuera de rango', () => {\n    const query = new OrderListQuery();\n\n    const zero = capture(() => query.parse({ limit: 0 }));\n    const excessive = capture(() => query.parse({ limit: 101 }));\n\n    expect(zero).toBeInstanceOf(InvalidOrderQueryError);\n    expect(excessive).toBeInstanceOf(InvalidOrderQueryError);\n  });\n\n  it('Rechaza un cursor de otro filtro', () => {\n    const query = new OrderListQuery();\n    const pendingCriteria = query.parse({ status: 'PENDING', limit: 2 });\n    const cursor = query.nextCursor(\n      [makeOrder('order-1'), makeOrder('order-2'), makeOrder('order-3')],\n      pendingCriteria,\n    );\n    expect(typeof cursor).toBe('string');\n\n    const error = capture(() =>\n      query.parse({ status: 'CONFIRMED', limit: 2, cursor: cursor as string }),\n    );\n\n    expect(error).toBeInstanceOf(InvalidOrderCursorError);\n  });\n});\n<<<END FILE>>>\n<<<DEPENDENCIES>>>\n[\n  { \"name\": \"@aws-sdk/client-dynamodb\", \"reason\": \"DynamoOrderRepository y la prueba de traducción de ConditionalCheckFailedException usan el SDK de DynamoDB.\" },\n  { \"name\": \"@aws-sdk/lib-dynamodb\", \"reason\": \"El adaptador y repositorio de órdenes usan DynamoDBDocumentClient y los comandos del document client.\" }\n]\n<<<END DEPENDENCIES>>>