import type {
  ListOrdersInput,
  NormalizedOrderListQuery,
  OrderListCriteria,
  OrderStatus,
} from './Order';
import type { OrderCursorLastKey } from './OrderCursor';

export const ORDER_LIST_DEFAULT_LIMIT = 20;
export const ORDER_LIST_MAX_LIMIT = 100;

export const OrderReadStrategy = {
  STATUS_CREATED_AT_INDEX: 'STATUS_CREATED_AT_INDEX',
  BOUNDED_SCAN: 'BOUNDED_SCAN',
} as const;

export type OrderReadStrategy =
  (typeof OrderReadStrategy)[keyof typeof OrderReadStrategy];

export interface OrderCursorPosition {
  strategy: OrderReadStrategy;
  lastEvaluatedKey: OrderCursorLastKey;
}

export interface OrderListQueryPolicy {
  normalize(query: ListOrdersInput): NormalizedOrderListQuery;
  selectStrategy(query: NormalizedOrderListQuery): OrderReadStrategy;
  createCursor(
    query: NormalizedOrderListQuery,
    lastEvaluatedKey: Record<string, unknown>,
    strategy?: OrderReadStrategy,
  ): string;
  readCursor(
    cursor: string,
    query: NormalizedOrderListQuery,
  ): OrderCursorPosition;
}

export function isOrderReadStrategy(
  value: unknown,
): value is OrderReadStrategy {
  return (
    value === OrderReadStrategy.STATUS_CREATED_AT_INDEX ||
    value === OrderReadStrategy.BOUNDED_SCAN
  );
}

export function hasOrderListFilters(
  query: Pick<OrderListCriteria, 'status' | 'customerId'>,
): boolean {
  return query.status !== undefined || query.customerId !== undefined;
}

export function normalizeOrderListStatus(
  status: string | undefined,
): OrderStatus | undefined {
  if (status === undefined) {
    return undefined;
  }

  const candidate = status.trim().toUpperCase();
  const allowed: readonly string[] = [
    'PENDING',
    'CONFIRMED',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
  ];

  return allowed.includes(candidate) ? (candidate as OrderStatus) : undefined;
}