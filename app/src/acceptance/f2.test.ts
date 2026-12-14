import { request, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../app';
import { OrderService } from '../application/orders/OrderService';
import { InMemoryOrderRepository } from '../testing/InMemoryOrderRepository';

type App = ReturnType<typeof createApp>;

function listen(app: App): Promise<Server> {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function send(
  server: Server,
  method: string,
  path: string,
  body?: unknown,
): Promise<{ status: number; body: any }> {
  const address = server.address() as AddressInfo;
  const payload = body === undefined ? undefined : JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const req = request(
      {
        host: '127.0.0.1',
        port: address.port,
        path,
        method,
        headers:
          payload === undefined
            ? {}
            : {
                'content-type': 'application/json',
                'content-length': Buffer.byteLength(payload),
              },
      },
      (res) => {
        let raw = '';
        res.setEncoding('utf8');
        res.on('data', (chunk: string) => {
          raw += chunk;
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode ?? 0,
            body: raw.length > 0 ? JSON.parse(raw) : undefined,
          });
        });
      },
    );
    req.on('error', reject);
    if (payload !== undefined) {
      req.write(payload);
    }
    req.end();
  });
}

function validOrder(orderId?: string) {
  return {
    ...(orderId === undefined ? {} : { orderId }),
    customerId: 'customer-1',
    items: [{ productId: 'product-1', quantity: 2, unitPriceInCents: 500 }],
  };
}

describe('API REST de órdenes (fase 2)', () => {
  let server: Server;

  beforeEach(async () => {
    server = await listen(createApp(new OrderService(new InMemoryOrderRepository())));
  });

  afterEach(
    () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  it('Crea una orden y devuelve 201 con el total calculado', async () => {
    const response = await send(server, 'POST', '/orders', validOrder());

    expect(response.status).toBe(201);
    expect(typeof response.body.orderId).toBe('string');
    expect(response.body.totalInCents).toBe(1000);
    expect(response.body.items[0].subtotalInCents).toBe(1000);
  });