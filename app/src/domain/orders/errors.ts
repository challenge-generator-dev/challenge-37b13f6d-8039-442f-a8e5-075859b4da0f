export interface ValidationErrorDetail {
  field: string;
  message: string;
}

export interface ErrorDetail {
  code: string;
  message: string;
  details?: ValidationErrorDetail[];
  retryable: boolean;
}

export interface ErrorResponse {
  error: ErrorDetail;
}

export const ORDER_ERROR_CODES = {
  VALIDATION: 'VALIDATION_ERROR',
  ORDER_NOT_FOUND: 'ORDER_NOT_FOUND',
  ORDER_ALREADY_EXISTS: 'ORDER_ALREADY_EXISTS',
  ORDER_VERSION_CONFLICT: 'ORDER_VERSION_CONFLICT',
  INVALID_ORDER_TRANSITION: 'INVALID_ORDER_TRANSITION',
  INVALID_CURSOR: 'INVALID_CURSOR',
  INFRASTRUCTURE: 'INFRASTRUCTURE_ERROR',
  ORDER_REPOSITORY: 'ORDER_REPOSITORY_ERROR',
  PROVISIONING: 'PROVISIONING_ERROR',
} as const;

export class OrderDomainError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly httpStatus: number;
  public readonly retryable: boolean;
  public readonly details?: ValidationErrorDetail[];

  constructor(
    code: string,
    message: string,
    statusCode = 500,
    retryable = false,
    details: readonly ValidationErrorDetail[] = [],
    cause?: unknown,
  ) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
    this.httpStatus = statusCode;
    this.retryable = retryable;
    this.details =
      details.length > 0
        ? details.map((detail) => ({
            field: detail.field,
            message: detail.message,
          }))
        : undefined;
  }

  toErrorDetail(): ErrorDetail {
    const error: ErrorDetail = {
      code: this.code,
      message: this.message,
      retryable: this.retryable,
    };

    if (this.details && this.details.length > 0) {
      error.details = this.details.map((detail) => ({ ...detail }));
    }

    return error;
  }

  toJSON(): ErrorResponse {
    return { error: this.toErrorDetail() };
  }
}

export class ValidationError extends OrderDomainError {
  constructor(
    message = 'La solicitud contiene datos inválidos.',
    details: readonly ValidationErrorDetail[] = [],
    code: string = ORDER_ERROR_CODES.VALIDATION,
  ) {
    super(code, message, 400, false, details);
  }
}

export class InvalidCursorError extends ValidationError {
  constructor(message = 'El cursor de paginación no es válido.') {
    super(message, [], ORDER_ERROR_CODES.INVALID_CURSOR);
  }
}

export class OrderNotFoundError extends OrderDomainError {
  constructor(orderId?: string) {
    super(
      ORDER_ERROR_CODES.ORDER_NOT_FOUND,
      orderId
        ? 'No existe una orden con el identificador ' + orderId + '.'
        : 'La orden solicitada no existe.',
      404,
      false,
    );
  }
}

export class OrderConflictError extends OrderDomainError {
  constructor(
    code: string = ORDER_ERROR_CODES.ORDER_ALREADY_EXISTS,
    message = 'La operación entra en conflicto con el estado actual de la orden.',
    details: readonly ValidationErrorDetail[] = [],
  ) {
    super(code, message, 409, false, details);
  }
}

export class DuplicateOrderError extends OrderConflictError {
  constructor(orderId?: string) {
    super(
      ORDER_ERROR_CODES.ORDER_ALREADY_EXISTS,
      orderId
        ? 'Ya existe una orden con el identificador ' + orderId + '.'
        : 'Ya existe una orden con el identificador suministrado.',
    );
  }
}

export class OrderVersionConflictError extends OrderConflictError {
  constructor(orderId?: string, expectedVersion?: number) {
    const versionMessage =
      expectedVersion === undefined
        ? ''
        : ' La versión esperada era ' + expectedVersion + '.';

    super(
      ORDER_ERROR_CODES.ORDER_VERSION_CONFLICT,
      (orderId
        ? 'La orden ' + orderId + ' fue modificada por otra operación.'
        : 'La orden fue modificada por otra operación.') + versionMessage,
    );
  }
}

export class InvalidOrderStateTransitionError extends OrderConflictError {
  constructor(currentStatus: string, nextStatus: string) {
    super(
      ORDER_ERROR_CODES.INVALID_ORDER_TRANSITION,
      'No se puede cambiar la orden de ' +
        currentStatus +
        ' a ' +
        nextStatus +
        '.',
      [
        {
          field: 'status',
          message:
            'La transición de ' +
            currentStatus +
            ' a ' +
            nextStatus +
            ' no está permitida.',
        },
      ],
    );
  }
}

export class InfrastructureError extends OrderDomainError {
  constructor(
    message = 'El servicio no está disponible temporalmente.',
    code: string = ORDER_ERROR_CODES.INFRASTRUCTURE,
    retryable = true,
    cause?: unknown,
  ) {
    super(code, message, 503, retryable, [], cause);
  }
}

export class OrderRepositoryError extends InfrastructureError {
  constructor(
    message = 'No fue posible acceder al almacenamiento de órdenes.',
    cause?: unknown,
  ) {
    super(message, ORDER_ERROR_CODES.ORDER_REPOSITORY, true, cause);
  }
}

export class ProvisioningError extends InfrastructureError {
  constructor(
    message = 'No fue posible aprovisionar el almacenamiento de órdenes.',
    cause?: unknown,
  ) {
    super(message, ORDER_ERROR_CODES.PROVISIONING, true, cause);
  }
}

export function isOrderDomainError(error: unknown): error is OrderDomainError {
  return error instanceof OrderDomainError;
}

export {
  OrderDomainError as OrderError,
  DuplicateOrderError as OrderAlreadyExistsError,
  OrderVersionConflictError as ConcurrencyConflictError,
  InfrastructureError as OrderInfrastructureError,
  ProvisioningError as OrdersTableProvisioningError,
};