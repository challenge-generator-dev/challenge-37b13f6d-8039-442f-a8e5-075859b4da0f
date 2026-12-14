import type {
  Order,
  OrderListCriteria,
  OrderPage,
} from './Order';

export interface OrderRepositoryPage extends OrderPage {
  lastEvaluatedKey?: Record<string, unknown>;
}

export interface OrderRepository {
  create(order: Order): Promise<void>;
  findById(orderId: string): Promise<Order | null>;
  list(criteria: OrderListCriteria): Promise<OrderRepositoryPage>;
  update(order: Order, expectedVersion: number): Promise<void>;
  delete(orderId: string, expectedVersion: number): Promise<void>;
}

export type OrdersRepository = OrderRepository;