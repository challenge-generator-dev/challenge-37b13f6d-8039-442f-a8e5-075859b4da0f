// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { Order, OrderListCriteria } from '../domain/orders/Order';
import type {
  OrderRepository,
  OrderRepositoryPage,
} from '../domain/orders/OrderRepository';
import {
  DuplicateOrderError,
  InvalidCursorError,
  OrderConflictError,
  OrderNotFoundError,
  OrderVersionConflictError,
} from '../domain/orders/errors';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const CURSOR_VERSION = 1;

interface InMemoryCursor {
  version: typeof CURSOR_VERSION;
  offset: number;
  status?: string;
  customerId?: string;
}

/**
 * Repositorio de pruebas con la misma semantica observable que las escrituras
 * condicionales de DynamoDB: no sobrescribe al crear, exige existencia al
 * actualizar o eliminar y aplica control optimista por version.
 */
export class InMemoryOrderRepository implements OrderRepository {
  private readonly orders = new Map<string, Order>();

  constructor(initialOrders: readonly Order[] = []) {
    for (const order of initialOrders) {
      this.orders.set(order.orderId, cloneOrder(order));
    }
  }

  async create(order: Order): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }

  async list(criteria: OrderListCriteria): Promise<OrderRepositoryPage> {
    throw new Error('TODO(reto): list');
  }

  async update(order: Order, expectedVersion: number): Promise<void> {
    throw new Error('TODO(reto): update');
  }

  async delete(orderId: string, expectedVersion: number): Promise<void> {
    const current = this.orders.get(orderId);

    if (current === undefined) {
      throw new OrderNotFoundError(orderId);
    }

    if (current.version !== expectedVersion) {
      throw this.versionConflict(orderId, expectedVersion);
    }

    this.orders.delete(orderId);
  }

  clear(): void {
    this.orders.clear();
  }

  private versionConflict(orderId: string, expectedVersion: number): OrderConflictError {
    return new OrderVersionConflictError(orderId, expectedVersion);
  }

  private readCursorOffset(criteria: OrderListCriteria): number {
    if (criteria.cursor === undefined || criteria.cursor.trim() === '') {
      return 0;
    }

    const cursor = decodeCursor(criteria.cursor);

    if (cursor.status !== criteria.status || cursor.customerId !== criteria.customerId) {
      throw new InvalidCursorError(
        'El cursor no corresponde a los filtros de la consulta solicitada.',
      );
    }

    return cursor.offset;
  }
}

function cloneOrder(order: Order): Order {
  return {
    orderId: order.orderId,
    customerId: order.customerId,
    status: order.status,
    items: order.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPriceInCents: item.unitPriceInCents,
    })),
    totalInCents: order.totalInCents,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    version: order.version,
  };
}

function compareOrders(left: Order, right: Order): number {
  return left.createdAt.localeCompare(right.createdAt);
}

function normalizeLimit(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_LIMIT;
  }

  const integer = Math.floor(value);

  if (integer < 1) {
    return DEFAULT_LIMIT;
  }

  return Math.min(integer, MAX_LIMIT);
}

function encodeCursor(cursor: InMemoryCursor): string {
  return Buffer.from(JSON.stringify(cursor), 'utf8').toString('base64url');
}

function decodeCursor(token: string): InMemoryCursor {
  let value: unknown;

  try {
    const json = Buffer.from(token, 'base64url').toString('utf8');
    value = JSON.parse(json);
  } catch {
    throw new InvalidCursorError();
  }

  if (!isInMemoryCursor(value)) {
    throw new InvalidCursorError();
  }

  return value;
}

function isInMemoryCursor(value: unknown): value is InMemoryCursor {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    candidate.version === CURSOR_VERSION &&
    typeof candidate.offset === 'number' &&
    Number.isSafeInteger(candidate.offset) &&
    candidate.offset >= 0 &&
    (candidate.status === undefined || typeof candidate.status === 'string') &&
    (candidate.customerId === undefined || typeof candidate.customerId === 'string')
  );
}

function toLastEvaluatedKey(order: Order, offset: number): Record<string, unknown> {
  return {
    orderId: order.orderId,
    status: order.status,
    createdAt: order.createdAt,
    offset,
  };
}

export default InMemoryOrderRepository;