// Pruebas de aceptación de la fase 3: pruebas y optimización de la API REST de órdenes.
// Se ejercitan únicamente a través de la API pública del servicio de órdenes y del
// repositorio en memoria, sin red, sin DynamoDB real y sin reloj real.
import { OrderService } from '../application/orders/OrderService';
import { InMemoryOrderRepository } from '../testing/InMemoryOrderRepository';
import { OrderNotFoundError, ValidationError } from '../domain/orders/errors';
import type { CreateOrderInput, UpdateOrderInput } from '../domain/orders/Order';

const validOrderInput = (customerId = 'cliente-42'): CreateOrderInput => ({
  orderId: undefined,
  customerId,
  items: [
    { productId: 'producto-1', quantity: 2, unitPriceInCents: 1500 },
    { productId: 'producto-2', quantity: 1, unitPriceInCents: 990 },
  ],
});

const buildService = (): { service: OrderService; repository: InMemoryOrderRepository } => {
  const repository = new InMemoryOrderRepository();
  const service = new OrderService(repository);
  return { service, repository };
};

describe('Fase 3 — pruebas y optimización de la API REST de órdenes', () => {
  it('Crea una orden con total calculado y versión inicial', async () => {
    const { service } = buildService();

    const order = await service.createOrder(validOrderInput());

    expect(order.customerId).toBe('cliente-42');
    expect(order.totalInCents).toBe(2 * 1500 + 990);
    expect(order.version).toBe(1);
    expect(order.status).toBe('PENDING');
  });

  it('Rechaza crear una orden sin ítems con un error de validación', async () => {
    const { service } = buildService();

    await expect(
      service.createOrder({ orderId: undefined, customerId: 'cliente-42', items: [] }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('Devuelve OrderNotFoundError al consultar una orden inexistente', async () => {
    const { service } = buildService();

    await expect(service.getOrder('orden-inexistente')).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it('Incrementa la versión al actualizar el estado de una orden', async () => {
    const { service } = buildService();
    const created = await service.createOrder(validOrderInput());

    const updateInput: UpdateOrderInput = { version: created.version, status: 'CONFIRMED' };
    const updated = await service.updateOrder(created.orderId, updateInput);

    expect(updated.status).toBe('CONFIRMED');
    expect(updated.version).toBe(created.version + 1);
  });

  it('Rechaza una transición de estado no permitida desde un estado terminal', async () => {
    const { service } = buildService();
    const created = await service.createOrder(validOrderInput());
    const confirmed = await service.updateOrder(created.orderId, {
      version: created.version,
      status: 'CONFIRMED',
    });
    const shipped = await service.updateOrder(confirmed.orderId, {
      version: confirmed.version,
      status: 'SHIPPED',
    });
    const delivered = await service.updateOrder(shipped.orderId, {
      version: shipped.version,
      status: 'DELIVERED',
    });

    await expect(
      service.updateOrder(delivered.orderId, { version: delivered.version, status: 'PENDING' }),
    ).rejects.toThrow();
  });

  it('Elimina una orden existente y luego reporta que no existe', async () => {
    const { service } = buildService();
    const created = await service.createOrder(validOrderInput());

    await service.deleteOrder(created.orderId, created.version);

    await expect(service.getOrder(created.orderId)).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it('Pagina el listado respetando el límite y devuelve un cursor cuando hay más resultados', async () => {
    const { service } = buildService();
    await service.createOrder(validOrderInput('cliente-1'));
    await service.createOrder(validOrderInput('cliente-2'));
    await service.createOrder(validOrderInput('cliente-3'));

    const page = await service.listOrders({ limit: 2 });

    expect(page.items).toHaveLength(2);
    expect(page.limit).toBe(2);
    expect(page.nextCursor).toBeDefined();
  });

  it('Aplica el límite predeterminado de 20 cuando no se indica limit', async () => {
    const { service } = buildService();
    await service.createOrder(validOrderInput());

    const page = await service.listOrders({});

    expect(page.limit).toBe(20);
    expect(page.items.length).toBeLessThanOrEqual(20);
  });
});