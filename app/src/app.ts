import express, {
  type Application,
  type ErrorRequestHandler,
  type Response,
} from 'express';
import type { Orders } from './domain/orders/Orders';
import type {
  HttpErrorMapping,
  OrderErrorHttpMapper,
} from './application/http/OrderErrorHttpMapper';
import { ExpressHttpRouter } from './infrastructure/http/ExpressHttpRouter';
import { OrderErrorMapper } from './infrastructure/http/OrderErrorMapper';
import { OrdersController } from './infrastructure/http/OrdersController';

export interface AppDependencies {
  readonly orders?: Orders;
  readonly orderService?: Orders;
  readonly service?: Orders;
  readonly errorMapper?: OrderErrorHttpMapper;
}

export type CreateAppOptions = AppDependencies;

interface ResolvedDependencies {
  readonly orders?: Orders;
  readonly errorMapper?: OrderErrorHttpMapper;
}

const SERVICE_NAME = 'orders-api';
const JSON_BODY_LIMIT = '1mb';

function isOrders(value: AppDependencies | Orders): value is Orders {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Orders;
  return (
    typeof candidate.createOrder === 'function' &&
    typeof candidate.listOrders === 'function' &&
    typeof candidate.getOrder === 'function' &&
    typeof candidate.updateOrder === 'function' &&
    typeof candidate.deleteOrder === 'function'
  );
}

function resolveDependencies(
  dependencies: AppDependencies | Orders,
  errorMapper?: OrderErrorHttpMapper,
): ResolvedDependencies {
  if (isOrders(dependencies)) {
    return { orders: dependencies, errorMapper };
  }

  return {
    orders: dependencies.orders ?? dependencies.orderService ?? dependencies.service,
    errorMapper: errorMapper ?? dependencies.errorMapper,
  };
}

function internalErrorBody(): unknown {
  return {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Ocurrió un error interno inesperado.',
      retryable: false,
    },
  };
}

function notFoundBody(): unknown {
  return {
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: 'La ruta solicitada no existe.',
      retryable: false,
    },
  };
}

function resolveMappedStatus(mapped: HttpErrorMapping): number {
  const candidate = mapped.statusCode ?? mapped.status ?? mapped.httpStatus;
  return typeof candidate === 'number' &&
    Number.isInteger(candidate) &&
    candidate >= 400 &&
    candidate <= 599
    ? candidate
    : 500;
}

function resolveMappedBody(mapped: HttpErrorMapping): unknown {
  return mapped.body ?? mapped.payload ?? mapped.error ?? internalErrorBody();
}

function applyMappedHeaders(
  response: Response,
  headers?: Record<string, string>,
): void {
  if (headers === undefined) {
    return;
  }

  for (const [name, value] of Object.entries(headers)) {
    response.setHeader(name, value);
  }
}

function createErrorHandler(errorMapper: OrderErrorHttpMapper): ErrorRequestHandler {
  return (error, _request, response, next) => {
    if (response.headersSent) {
      next(error);
      return;
    }

    try {
      const mapped = errorMapper.map(error);
      applyMappedHeaders(response, mapped.headers);
      response.status(resolveMappedStatus(mapped)).json(resolveMappedBody(mapped));
    } catch {
      response.status(500).json(internalErrorBody());
    }
  };
}

/**
 * Construye la aplicación sin abrir un puerto. Las pruebas pueden usar el
 * valor devuelto directamente con un servidor efímero y un repositorio en memoria.
 */
export function createApp(
  dependencies: AppDependencies | Orders = {},
  errorMapperOverride?: OrderErrorHttpMapper,
): Application {
  const resolved = resolveDependencies(dependencies, errorMapperOverride);
  const errorMapper = resolved.errorMapper ?? new OrderErrorMapper();
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: JSON_BODY_LIMIT, strict: true }));

  app.get('/health', (_request, response) => {
    response.status(200).json({
      status: 'ok',
      service: SERVICE_NAME,
    });
  });

  const router = new ExpressHttpRouter(app, {
    errorMapper,
    jsonBodyLimit: JSON_BODY_LIMIT,
  });

  if (resolved.orders !== undefined) {
    const controller = new OrdersController(resolved.orders, errorMapper);
    controller.register(router);
  }

  app.use((_request, response) => {
    response.status(404).json(notFoundBody());
  });
  app.use(createErrorHandler(errorMapper));

  return app;
}

export const buildApp = createApp;
export const createApplication = createApp;

export default createApp;