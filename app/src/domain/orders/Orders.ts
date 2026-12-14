import type {
  CreateOrderInput,
  ListOrdersInput,
  Order,
  OrderPage,
  UpdateOrderInput,
} from './Order';

export interface Orders {
  createOrder(input: CreateOrderInput): Promise<Order>;
  listOrders(query: ListOrdersInput): Promise<OrderPage>;
  getOrder(orderId: string): Promise<Order>;
  updateOrder(orderId: string, input: UpdateOrderInput): Promise<Order>;
  deleteOrder(orderId: string, version?: number): Promise<void>;
}

export type OrdersUseCase = Orders;
export type OrderUseCases = Orders;