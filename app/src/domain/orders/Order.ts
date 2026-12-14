// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { ValidationError, ValidationErrorDetail } from './errors';

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_TRANSITIONS: Readonly<
  Record<OrderStatus, readonly OrderStatus[]>
> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPriceInCents: number;
}

export type OrderItemRequest = OrderItem;
export type OrderItemInput = OrderItem;

export interface Order {
  orderId: string;
  customerId: string;
  status: OrderStatus;
  items: OrderItem[];
  totalInCents: number;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface CreateOrderRequest {
  orderId?: string;
  customerId: string;
  items: OrderItemRequest[];
}

export interface UpdateOrderRequest {
  version: number;
  status?: string;
  customerId?: string;
  items?: OrderItemRequest[];
}

export interface ListOrdersRequest {
  status?: string;
  customerId?: string;
  limit?: number;
  cursor?: string;
}

export type CreateOrderInput = CreateOrderRequest;
export type UpdateOrderInput = UpdateOrderRequest;
export type ListOrdersInput = ListOrdersRequest;
export type ListOrdersQuery = ListOrdersRequest;

export interface OrderItemResponse {
  productId: string;
  quantity: number;
  unitPriceInCents: number;
  subtotalInCents: number;
}

export interface OrderResponse {
  orderId: string;
  customerId: string;
  status: string;
  items: OrderItemResponse[];
  totalInCents: number;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface OrderListCriteria {
  status?: OrderStatus;
  customerId?: string;
  limit: number;
  cursor?: string;
}

export type NormalizedOrderListQuery = OrderListCriteria;

export interface OrderPage {
  items: Order[];
  nextCursor?: string;
  limit: number;
}

export type PaginatedOrders = OrderPage;

export interface OrderPageResponse {
  items: OrderResponse[];
  nextCursor?: string;
  limit: number;
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  throw new Error('TODO(reto): isOrderStatus');
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return ORDER_STATUS_TRANSITIONS[status].length === 0;
}

export function canTransitionOrderStatus(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): boolean {
  return ORDER_STATUS_TRANSITIONS[currentStatus].includes(nextStatus);
}

export function calculateOrderSubtotal(item: OrderItem): number {
  return item.quantity * item.unitPriceInCents;
}

export function calculateOrderTotal(items: readonly OrderItem[]): number {
  throw new Error('TODO(reto): calculateOrderTotal');
}

export function assertValidOrderItems(
  items: readonly OrderItemRequest[] | null | undefined,
  field = 'items',
): void {
  throw new Error('TODO(reto): assertValidOrderItems');
}

export function normalizeOrderItems(
  items: readonly OrderItemRequest[],
): OrderItem[] {
  assertValidOrderItems(items);

  return items.map((item) => ({
    productId: item.productId.trim(),
    quantity: item.quantity,
    unitPriceInCents: item.unitPriceInCents,
  }));
}

export function assertOrderStatusTransition(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): void {
  if (currentStatus === nextStatus) {
    return;
  }

  if (!canTransitionOrderStatus(currentStatus, nextStatus)) {
    throw new ValidationError(
      'La transición de estado solicitada no está permitida para la orden.',
      [
        {
          field: 'status',
          message:
            'No se puede cambiar una orden de ' +
            currentStatus +
            ' a ' +
            nextStatus +
            '.',
        },
      ],
    );
  }
}