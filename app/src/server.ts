import { randomBytes } from 'crypto';
import {
  createServer as createNodeHttpServer,
  type Server as HttpServer,
} from 'http';
import type { Application } from 'express';
import { createApp } from './app';
import { loadConfig, type EnvConfig } from './config/env';
import {
  type ListOrdersRequest,
  type OrderListCriteria,
  type OrderStatus,
} from './domain/orders/Order';
import { OrderCursorCodec } from './domain/orders/OrderCursor';
import {
  OrderReadStrategy,
  type OrderCursorPosition,
  type OrderListQueryPolicy,
} from './domain/orders/OrderListQueryPolicy';
import type { OrderRepository } from './domain/orders/OrderRepository';
import type { Orders } from './domain/orders/Orders';
import {
  InvalidCursorError,
  ValidationError,
} from './domain/orders/errors';
import { OrderListQuery } from './application/orders/OrderListQuery';
import { OrderService } from './application/orders/OrderService';
import type { OrderErrorHttpMapper } from './application/http/OrderErrorHttpMapper';
import { createDynamoDbClients } from './infrastructure/dynamodb/dynamoDbClients';
import { DynamoOrderRepository } from './infrastructure/dynamodb/DynamoOrderRepository';
import { OrderErrorMapper } from './infrastructure/http/OrderErrorMapper';

export interface OrdersApplicationContext {
  readonly app: Application;
  readonly config: EnvConfig;
  readonly repository: OrderRepository;
  readonly orders: Orders;
  readonly queryPolicy: OrderListQueryPolicy;
  readonly orderListQuery: OrderListQuery;
  readonly errorMapper: OrderErrorHttpMapper;
}

export interface RunningOrdersServer extends OrdersApplicationContext {
  readonly server: HttpServer;
  readonly port: number;
  close(): Promise<void>;
}

const DEFAULT_PORT = 3000;
const DEFAULT_REGION = 'us-east-1';
const DEFAULT_TABLE_NAME = 'orders';
const DEFAULT_STATUS_INDEX = 'status-createdAt-index';
const ORDER_STATUS_VALUES: readonly OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

function readText(value: string | undefined): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readPort(value: string | undefined): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 65535
    ? parsed
    : DEFAULT_PORT;
}

function fallbackConfig(): EnvConfig {
  const nodeEnv = readText(process.env.NODE_ENV) ?? 'development';
  const orderCursorSecret =
    readText(process.env.ORDER_CURSOR_SECRET) ??
    randomBytes(32).toString('base64url');

  return {
    nodeEnv,
    isProduction: nodeEnv === 'production',
    port: readPort(process.env.PORT),
    awsRegion:
      readText(process.env.AWS_REGION) ??
      readText(process.env.AWS_DEFAULT_REGION) ??
      DEFAULT_REGION,
    dynamoDbEndpoint: readText(process.env.DYNAMODB_ENDPOINT),
    ordersTableName:
      readText(process.env.ORDERS_TABLE_NAME) ?? DEFAULT_TABLE_NAME,
    ordersStatusCreatedAtIndex:
      readText(process.env.ORDERS_STATUS_CREATED_AT_INDEX) ??
      DEFAULT_STATUS_INDEX,
    orderCursorSecret,
  };
}

/**
 * El arranque HTTP no debe depender de servicios externos ni de un archivo de
 * entorno completo. Si falta el secreto se usa uno efímero del proceso; nunca
 * se escribe una credencial fija en el código.
 */
function loadRuntimeConfig(): EnvConfig {
  if (readText(process.env.ORDER_CURSOR_SECRET) === undefined) {
    process.env.ORDER_CURSOR_SECRET = randomBytes(32).toString('base64url');
    console.warn(
      '[orders-api] ORDER_CURSOR_SECRET no está definido; se generó un secreto efímero para este proceso.',
    );
  }

  try {
    return loadConfig();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(
      `[orders-api] No fue posible cargar la configuración validada (${message}); se usarán valores locales.`,
    );
    return fallbackConfig();
  }
}

function parseOrderStatus(value: string | undefined): OrderStatus | undefined {
  const normalized = readText(value)?.toUpperCase();
  if (normalized === undefined) {
    return undefined;
  }

  const status = ORDER_STATUS_VALUES.find((candidate) => candidate === normalized);
  if (status === undefined) {
    throw new ValidationError('El estado de la orden no es válido.', [
      {
        field: 'status',
        message: `El estado debe ser uno de: ${ORDER_STATUS_VALUES.join(', ')}.`,
      },
    ]);
  }

  return status;
}

function normalizeLimit(value: number | undefined): number {
  if (value === undefined) {
    return 20;
  }

  if (!Number.isSafeInteger(value) || value < 1) {
    throw new ValidationError('El límite de paginación no es válido.', [
      {
        field: 'limit',
        message: 'El límite debe ser un entero positivo.',
      },
    ]);
  }

  return Math.min(value, 100);
}

function normalizeOrderListQuery(query: ListOrdersRequest): OrderListCriteria {
  return {
    status: parseOrderStatus(query.status),
    customerId: readText(query.customerId),
    limit: normalizeLimit(query.limit),
    cursor: readText(query.cursor),
  };
}

function selectOrderReadStrategy(
  criteria: OrderListCriteria,
): OrderReadStrategy {
  return criteria.status !== undefined
    ? OrderReadStrategy.STATUS_CREATED_AT_INDEX
    : OrderReadStrategy.BOUNDED_SCAN;
}

function parseOrderReadStrategy(value: string): OrderReadStrategy {
  if (
    value === OrderReadStrategy.STATUS_CREATED_AT_INDEX ||
    value === OrderReadStrategy.BOUNDED_SCAN
  ) {
    return value;
  }

  throw new InvalidCursorError('El cursor contiene una estrategia desconocida.');
}

function buildCursorFilters(criteria: OrderListCriteria): {
  status?: string;
  customerId?: string;
} {
  const filters: { status?: string; customerId?: string } = {};

  if (criteria.status !== undefined) {
    filters.status = criteria.status;
  }
  if (criteria.customerId !== undefined) {
    filters.customerId = criteria.customerId;
  }

  return filters;
}

/**
 * Adaptador de composición para la política de consulta. Mantiene la política
 * fuera de los casos de uso y permite que OrderService reciba únicamente el
 * puerto que necesita.
 */
function createOrderListQueryPolicy(
  cursorCodec: OrderCursorCodec,
): OrderListQueryPolicy {
  return {
    normalize: normalizeOrderListQuery,
    selectStrategy: selectOrderReadStrategy,
    createCursor(
      criteria: OrderListCriteria,
      lastEvaluatedKey: Record<string, unknown>,
      strategy?: OrderReadStrategy,
    ): string {
      return cursorCodec.create({
        strategy: strategy ?? selectOrderReadStrategy(criteria),
        filters: buildCursorFilters(criteria),
        lastEvaluatedKey,
      });
    },
    readCursor(
      cursor: string,
      criteria: OrderListCriteria,
    ): OrderCursorPosition {
      const payload = cursorCodec.decode(
        cursor,
        buildCursorFilters(criteria),
      );
      const strategy = parseOrderReadStrategy(payload.strategy);

      if (strategy !== selectOrderReadStrategy(criteria)) {
        throw new InvalidCursorError(
          'El cursor no corresponde a la estrategia de la consulta actual.',
        );
      }

      return {
        strategy,
        lastEvaluatedKey: payload.lastEvaluatedKey,
      };
    },
  };
}

export function createApplicationContext(): OrdersApplicationContext {
  const config = loadRuntimeConfig();
  const clients = createDynamoDbClients(config);
  const repository = new DynamoOrderRepository(
    clients.documentClient,
    config.ordersTableName,
  );
  const cursorCodec = new OrderCursorCodec({
    secret: config.orderCursorSecret,
  });
  const queryPolicy = createOrderListQueryPolicy(cursorCodec);
  const orderListQuery = new OrderListQuery(queryPolicy, cursorCodec);
  const orders: Orders = new OrderService(repository, orderListQuery);
  const errorMapper: OrderErrorHttpMapper = new OrderErrorMapper();
  const app = createApp({ orders, errorMapper });

  return {
    app,
    config,
    repository,
    orders,
    queryPolicy,
    orderListQuery,
    errorMapper,
  };
}

export const createServer = createApplicationContext;
export const buildApplication = createApplicationContext;

function normalizeListenPort(value: number, fallback: number): number {
  return Number.isInteger(value) && value >= 0 && value <= 65535
    ? value
    : fallback;
}

function readListeningPort(server: HttpServer, fallback: number): number {
  const address = server.address();
  return address !== null && typeof address === 'object'
    ? address.port
    : fallback;
}

function createCloseHandler(server: HttpServer): () => Promise<void> {
  let closePromise: Promise<void> | undefined;

  return () => {
    if (closePromise !== undefined) {
      return closePromise;
    }

    closePromise = new Promise<void>((resolve, reject) => {
      if (!server.listening) {
        resolve();
        return;
      }

      server.close((error?: Error) => {
        if (error !== undefined) {
          reject(error);
          return;
        }
        resolve();
      });
    });

    return closePromise;
  };
}

export async function startServer(
  portOverride?: number,
): Promise<RunningOrdersServer> {
  const context = createApplicationContext();
  const requestedPort = normalizeListenPort(
    portOverride ?? context.config.port,
    context.config.port,
  );
  const host = readText(process.env.HOST) ?? '0.0.0.0';
  const server = createNodeHttpServer(context.app);

  server.listen(requestedPort, host);

  await new Promise<void>((resolve, reject) => {
    function onError(error: Error): void {
      server.removeListener('listening', onListening);
      reject(error);
    }

    function onListening(): void {
      server.removeListener('error', onError);
      resolve();
    }

    server.once('error', onError);
    server.once('listening', onListening);
  });

  const port = readListeningPort(server, requestedPort);
  const close = createCloseHandler(server);

  server.on('error', (error: Error) => {
    console.error(`[orders-api] Error del servidor HTTP: ${error.message}`);
  });
  console.info(
    `[orders-api] API de órdenes escuchando en http://${host}:${port}`,
  );

  return {
    ...context,
    server,
    port,
    close,
  };
}

function reportFatalStartupError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[orders-api] No fue posible iniciar el servidor: ${message}`);
  process.exitCode = 1;
}

export async function runCli(): Promise<void> {
  const running = await startServer();
  let stopping = false;

  const shutdown = (signal: string): void => {
    if (stopping) {
      return;
    }

    stopping = true;
    console.info(`[orders-api] ${signal} recibido; cerrando el servidor HTTP.`);

    void running
      .close()
      .then(() => {
        process.exitCode = 0;
      })
      .catch((error: unknown) => {
        reportFatalStartupError(error);
      });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

if (require.main === module) {
  void runCli().catch(reportFatalStartupError);
}

export default startServer;