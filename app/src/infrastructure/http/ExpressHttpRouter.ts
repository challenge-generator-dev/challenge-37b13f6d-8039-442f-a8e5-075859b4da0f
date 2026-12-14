// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  json,
  Router as createExpressRouter,
} from 'express';
import type {
  Application,
  NextFunction,
  Request,
  Response,
  Router,
} from 'express';
import type { OrderErrorHttpMapper } from '../../application/http/OrderErrorHttpMapper';
import type {
  HttpRequest,
  HttpResponse,
  HttpRouter,
} from '../../application/http/HttpRouter';
import { OrderErrorMapper } from './OrderErrorMapper';

export type ExpressHttpHandler = (
  request: HttpRequest,
  response: HttpResponse,
) => void | Promise<void>;

export interface ExpressHttpRouterOptions {
  errorMapper?: OrderErrorHttpMapper;
  jsonBodyLimit?: string;
}

type ExpressMethod =
  | 'get'
  | 'post'
  | 'put'
  | 'patch'
  | 'delete'
  | 'head'
  | 'options'
  | 'all';

type NativeHandler = (
  request: Request,
  response: Response,
  next: NextFunction,
) => void;

const ERROR_MAPPER_METHODS = [
  'map',
  'mapError',
  'toHttp',
  'toHttpError',
  'toHttpResponse',
  'toResponse',
  'handle',
  'translate',
  'fromError',
  'asHttp',
  'createResponse',
] as const;

/**
 * Respuesta neutral respaldada por Express. Permite que los controladores
 * trabajen sin depender de los tipos del framework.
 */
export class ExpressHttpResponse implements HttpResponse {
  public statusCode = 200;
  public body?: unknown;
  public readonly headers: Record<string, string> = {};

  private sent = false;

  constructor(private readonly response: Response) {}

  public status(code: number): this {
    if (Number.isInteger(code) && code >= 100 && code <= 599) {
      this.statusCode = code;
    }
    return this;
  }

  public set(field: string, value: string): this {
    return this.setHeader(field, value);
  }

  public header(field: string, value: string): this {
    return this.setHeader(field, value);
  }

  public setHeader(field: string, value: string): this {
    this.headers[field.toLowerCase()] = value;
    if (!this.response.headersSent) {
      this.response.setHeader(field, value);
    }
    return this;
  }

  public getHeader(field: string): string | undefined {
    return this.headers[field.toLowerCase()];
  }

  public removeHeader(field: string): this {
    delete this.headers[field.toLowerCase()];
    if (!this.response.headersSent) {
      this.response.removeHeader(field);
    }
    return this;
  }

  public type(contentType: string): this {
    return this.setHeader('Content-Type', contentType);
  }

  public json(payload: unknown): this {
    this.body = payload;
    if (this.sent || this.response.headersSent) {
      return this;
    }

    this.sent = true;
    this.applyHeaders();
    this.response.status(this.statusCode).json(payload);
    return this;
  }

  public send(payload?: unknown): this {
    if (
      payload !== undefined &&
      payload !== null &&
      typeof payload === 'object' &&
      !Buffer.isBuffer(payload)
    ) {
      return this.json(payload);
    }

    this.body = payload;
    if (this.sent || this.response.headersSent) {
      return this;
    }

    this.sent = true;
    this.applyHeaders();

    if (payload === undefined) {
      this.response.status(this.statusCode).end();
    } else {
      this.response.status(this.statusCode).send(payload as string);
    }
    return this;
  }

  public end(): this {
    if (this.sent || this.response.headersSent) {
      return this;
    }

    this.sent = true;
    this.applyHeaders();
    this.response.status(this.statusCode).end();
    return this;
  }

  public sendStatus(code: number): this {
    return this.status(code).json({ status: code });
  }

  public redirect(url: string): this {
    if (this.sent || this.response.headersSent) {
      return this;
    }

    this.sent = true;
    this.applyHeaders();
    this.response.redirect(this.statusCode === 200 ? 302 : this.statusCode, url);
    return this;
  }

  public isSent(): boolean {
    return this.sent || this.response.headersSent;
  }

  private applyHeaders(): void {
    if (this.response.headersSent) {
      return;
    }

    for (const [field, value] of Object.entries(this.headers)) {
      this.response.setHeader(field, value);
    }
  }
}

/**
 * Implementación de HttpRouter sobre Express 4.
 *
 * Acepta una Application o un Router de Express y siempre expone un Router
 * neutral mediante getRouter(), asRouter() o expressRouter. Los paths del
 * contrato en formato /orders/{orderId} se convierten a /orders/:orderId.
 */
export class ExpressHttpRouter implements HttpRouter {
  public readonly router: Router;
  public readonly expressRouter: Router;

  private readonly target?: Application | Router;
  private readonly errorMapper?: (error: unknown) => unknown;
  private readonly fallbackMapper = new OrderErrorMapper();
  private readonly jsonBodyLimit: string;

  constructor(
    target?: Application | Router,
    errorMapperOrOptions?: OrderErrorHttpMapper | ExpressHttpRouterOptions,
  ) {
    this.target = target;
    this.jsonBodyLimit = this.readJsonBodyLimit(errorMapperOrOptions);
    this.errorMapper = this.resolveErrorMapper(
      this.readErrorMapper(errorMapperOrOptions),
    );

    this.router = createExpressRouter();
    this.expressRouter = this.router;

    this.router.use(json({ limit: this.jsonBodyLimit }));
    this.router.use(
      (
        error: unknown,
        _request: Request,
        response: Response,
        next: NextFunction,
      ) => {
        this.handleError(error, response, next);
      },
    );

    if (target !== undefined) {
      (target as unknown as Router).use(this.router);
    }
  }

  public get(path: string, handler: ExpressHttpHandler): this {
    throw new Error('TODO(reto): get');
  }

  public post(path: string, handler: ExpressHttpHandler): this {
    return this.add('post', path, handler);
  }

  public put(path: string, handler: ExpressHttpHandler): this {
    return this.add('put', path, handler);
  }

  public patch(path: string, handler: ExpressHttpHandler): this {
    return this.add('patch', path, handler);
  }

  public delete(path: string, handler: ExpressHttpHandler): this {
    return this.add('delete', path, handler);
  }

  public head(path: string, handler: ExpressHttpHandler): this {
    return this.add('head', path, handler);
  }

  public options(path: string, handler: ExpressHttpHandler): this {
    return this.add('options', path, handler);
  }

  public all(path: string, handler: ExpressHttpHandler): this {
    return this.add('all', path, handler);
  }

  public use(...args: unknown[]): this {
    (this.router.use as unknown as (...values: unknown[]) => unknown).apply(
      this.router,
      args,
    );
    return this;
  }

  public register(...args: unknown[]): this {
    const method = args[0];
    const path = args[1];
    const handler = args[2];

    if (
      typeof method === 'string' &&
      typeof path === 'string' &&
      typeof handler === 'function'
    ) {
      const normalized = method.trim().toLowerCase();
      if (this.isExpressMethod(normalized)) {
        return this.add(normalized, path, handler as ExpressHttpHandler);
      }
    }

    return this;
  }

  public getRouter(): Router {
    return this.router;
  }

  public asRouter(): Router {
    return this.router;
  }

  public getExpressRouter(): Router {
    return this.router;
  }

  public handler(): Router {
    return this.router;
  }

  public attach(app: Application): void {
    app.use(this.router);
  }

  public listen(port: number, callback?: () => void): unknown {
    const app = this.target as unknown as Application | undefined;
    if (app === undefined || typeof app.listen !== 'function') {
      throw new Error(
        'Este router no está asociado a una Application de Express; usa app.listen().',
      );
    }
    return app.listen(port, callback);
  }

  private add(
    method: ExpressMethod,
    path: string,
    handler: ExpressHttpHandler,
  ): this {
    const expressPath = this.toExpressPath(path);
    const registrar = this.router[method] as unknown as (
      route: string,
      nativeHandler: NativeHandler,
    ) => unknown;

    registrar.call(this.router, expressPath, (request, response, next) => {
      this.invoke(handler, request, response, next);
    });

    return this;
  }

  private invoke(
    handler: ExpressHttpHandler,
    request: Request,
    response: Response,
    next: NextFunction,
  ): void {
    const httpRequest: HttpRequest = {
      body: request.body,
      params: request.params as Record<string, string | undefined>,
      query: request.query as Record<string, unknown>,
      headers: request.headers as Record<string, string | string[] | undefined>,
      method: request.method,
      path: request.path,
    };
    const httpResponse = new ExpressHttpResponse(response);

    let result: void | Promise<void>;
    try {
      result = handler(httpRequest, httpResponse);
    } catch (error) {
      next(error);
      return;
    }

    Promise.resolve(result).then(
      () => undefined,
      (error: unknown) => next(error),
    );
  }

  private toExpressPath(path: string): string {
    const trimmed = path.trim();
    const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    return withLeadingSlash.replace(/\{([A-Za-z0-9_]+)\}/g, ':$1');
  }

  private handleError(
    error: unknown,
    response: Response,
    next: NextFunction,
  ): void {
    if (response.headersSent) {
      next(error);
      return;
    }

    const mapped = this.mapError(error);
    const status = this.extractStatus(mapped) ?? 500;
    const body = this.extractBody(mapped);

    this.applyMappedHeaders(response, mapped);
    response.status(status);

    if (status === 204 || body === undefined) {
      response.end();
      return;
    }

    if (typeof body === 'string' || Buffer.isBuffer(body)) {
      response.send(body);
      return;
    }

    response.json(body);
  }

  private mapError(error: unknown): unknown {
    if (this.errorMapper !== undefined) {
      try {
        const mapped = this.errorMapper(error);
        if (mapped !== undefined && mapped !== null) {
          return mapped;
        }
      } catch {
        // El mapper alternativo no debe tumbar el proceso: se usa el propio.
      }
    }

    return this.fallbackMapper.map(error);
  }

  private extractStatus(mapped: unknown): number | undefined {
    if (typeof mapped === 'number') {
      return this.validStatus(mapped);
    }
    if (!this.isRecord(mapped)) {
      return undefined;
    }

    return (
      this.validStatus(mapped.status) ??
      this.validStatus(mapped.statusCode) ??
      this.validStatus(mapped.httpStatus)
    );
  }

  private extractBody(mapped: unknown): unknown {
    if (this.isRecord(mapped)) {
      if ('body' in mapped) {
        return mapped.body;
      }
      if ('payload' in mapped) {
        return mapped.payload;
      }
    }
    return mapped;
  }

  private applyMappedHeaders(response: Response, mapped: unknown): void {
    if (!this.isRecord(mapped) || !this.isRecord(mapped.headers)) {
      return;
    }

    for (const [field, value] of Object.entries(mapped.headers)) {
      if (typeof value === 'string') {
        response.setHeader(field, value);
      }
    }
  }

  private readErrorMapper(
    value: OrderErrorHttpMapper | ExpressHttpRouterOptions | undefined,
  ): unknown {
    if (value === undefined) {
      return undefined;
    }

    if (
      this.isRecord(value) &&
      ('errorMapper' in value || 'jsonBodyLimit' in value)
    ) {
      return (value as ExpressHttpRouterOptions).errorMapper;
    }

    return value;
  }

  private readJsonBodyLimit(
    value: OrderErrorHttpMapper | ExpressHttpRouterOptions | undefined,
  ): string {
    if (
      this.isRecord(value) &&
      typeof (value as ExpressHttpRouterOptions).jsonBodyLimit === 'string'
    ) {
      return (value as ExpressHttpRouterOptions).jsonBodyLimit as string;
    }
    return '1mb';
  }

  private resolveErrorMapper(
    candidate: unknown,
  ): ((error: unknown) => unknown) | undefined {
    if (candidate === undefined || candidate === null) {
      return undefined;
    }

    if (typeof candidate === 'function') {
      return (error: unknown) =>
        (candidate as (input: unknown) => unknown)(error);
    }

    if (typeof candidate !== 'object') {
      return undefined;
    }

    const record = candidate as Record<string, unknown>;
    for (const method of ERROR_MAPPER_METHODS) {
      const mapper = record[method];
      if (typeof mapper === 'function') {
        return (error: unknown) =>
          (mapper as (input: unknown) => unknown).call(candidate, error);
      }
    }

    return undefined;
  }

  private isExpressMethod(value: string): value is ExpressMethod {
    return (
      value === 'get' ||
      value === 'post' ||
      value === 'put' ||
      value === 'patch' ||
      value === 'delete' ||
      value === 'head' ||
      value === 'options' ||
      value === 'all'
    );
  }

  private validStatus(value: unknown): number | undefined {
    return typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= 100 &&
      value <= 599
      ? value
      : undefined;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }
}

export default ExpressHttpRouter;