import type {
  HttpErrorMapping,
  OrderErrorHttpMapper,
} from '../../application/http/OrderErrorHttpMapper';
import {
  InfrastructureError,
  OrderConflictError,
  OrderDomainError,
  OrderNotFoundError,
  ValidationError,
} from '../../domain/orders/errors';
import type {
  ErrorDetail,
  ErrorResponse,
  ValidationErrorDetail,
} from '../../domain/orders/errors';

const INTERNAL_ERROR_MESSAGE = 'Ocurrió un error interno al procesar la solicitud.';
const UNAVAILABLE_ERROR_MESSAGE =
  'El servicio no está disponible temporalmente. Intenta nuevamente más tarde.';

/**
 * Adaptador HTTP de errores de aplicación y dominio.
 *
 * Mantiene estable el contrato { error: { code, message, details?, retryable } }
 * y evita filtrar mensajes internos de infraestructura hacia los consumidores.
 */
export class OrderErrorMapper implements OrderErrorHttpMapper {
  public map(error: unknown): HttpErrorMapping {
    const resolved = this.resolve(error);
    return this.buildResponse(resolved.status, resolved.detail);
  }

  public mapError(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public toHttp(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public toHttpError(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public toHttpResponse(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public toResponse(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public handle(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public translate(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public fromError(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public asHttp(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public createResponse(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  private resolve(error: unknown): { status: number; detail: ErrorDetail } {
    if (error instanceof OrderDomainError) {
      const status =
        this.readStatus(error.statusCode) ??
        this.readStatus(error.httpStatus) ??
        this.statusForDomainError(error);

      return {
        status,
        detail: this.sanitize(status, {
          code: this.readCode(error.code) ?? this.defaultCode(status),
          message: error.message,
          retryable: error.retryable === true,
          details: this.normalizeDetails(error.details),
        }),
      };
    }

    if (this.isJsonSyntaxError(error)) {
      return {
        status: 400,
        detail: {
          code: 'INVALID_JSON',
          message: 'El cuerpo de la solicitud no contiene JSON válido.',
          retryable: false,
        },
      };
    }

    const structural = this.resolveStructural(error);
    if (structural !== undefined) {
      return structural;
    }

    return {
      status: 500,
      detail: {
        code: 'INTERNAL_ERROR',
        message: INTERNAL_ERROR_MESSAGE,
        retryable: false,
      },
    };
  }

  private resolveStructural(
    error: unknown,
  ): { status: number; detail: ErrorDetail } | undefined {
    if (!this.isRecord(error)) {
      return undefined;
    }

    const name = typeof error.name === 'string' ? error.name : '';
    const code = this.readCode(error.code);
    const message =
      typeof error.message === 'string' && error.message.length > 0
        ? error.message
        : undefined;
    const retryable = error.retryable === true;
    const details = this.normalizeDetails(error.details);
    const explicitStatus =
      this.readStatus(error.statusCode) ??
      this.readStatus(error.httpStatus) ??
      this.readStatus(error.status);

    const status = explicitStatus ?? this.statusForName(name, code);
    if (status === undefined) {
      return undefined;
    }

    return {
      status,
      detail: this.sanitize(status, {
        code: code ?? this.defaultCode(status),
        message: message ?? this.defaultMessage(status),
        retryable,
        ...(details !== undefined ? { details } : {}),
      }),
    };
  }

  private statusForDomainError(error: OrderDomainError): number {
    if (error instanceof ValidationError) {
      return 400;
    }
    if (error instanceof OrderNotFoundError) {
      return 404;
    }
    if (error instanceof OrderConflictError) {
      return 409;
    }
    if (error instanceof InfrastructureError) {
      return 503;
    }
    return 500;
  }

  private statusForName(name: string, code?: string): number | undefined {
    const normalizedCode = (code ?? '').toUpperCase();

    if (name.includes('NotFound') || normalizedCode.includes('NOT_FOUND')) {
      return 404;
    }
    if (
      name.includes('Validation') ||
      name.includes('InvalidCursor') ||
      normalizedCode.includes('VALIDATION') ||
      normalizedCode === 'INVALID_JSON'
    ) {
      return 400;
    }
    if (
      name.includes('Conflict') ||
      name.includes('Duplicate') ||
      name.includes('Transition') ||
      name.includes('Already') ||
      normalizedCode.includes('CONFLICT') ||
      normalizedCode.includes('DUPLICATE')
    ) {
      return 409;
    }
    if (
      name.includes('Infrastructure') ||
      name.includes('Provisioning') ||
      name.includes('Unavailable') ||
      name.includes('Retryable') ||
      normalizedCode.includes('INFRASTRUCTURE') ||
      normalizedCode.includes('UNAVAILABLE')
    ) {
      return 503;
    }
    return undefined;
  }

  private sanitize(status: number, detail: ErrorDetail): ErrorDetail {
    const code = this.readCode(detail.code) ?? this.defaultCode(status);
    const retryable = detail.retryable === true || status === 503;

    if (status >= 500) {
      return {
        code,
        message:
          status === 503 ? UNAVAILABLE_ERROR_MESSAGE : INTERNAL_ERROR_MESSAGE,
        retryable,
      };
    }

    const details = this.normalizeDetails(detail.details);
    return {
      code,
      message:
        typeof detail.message === 'string' && detail.message.length > 0
          ? detail.message
          : this.defaultMessage(status),
      retryable,
      ...(details !== undefined ? { details } : {}),
    };
  }

  private buildResponse(status: number, detail: ErrorDetail): HttpErrorMapping {
    const body: ErrorResponse = { error: detail };

    return {
      status,
      statusCode: status,
      httpStatus: status,
      body,
      payload: body,
      error: body,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
    };
  }

  private isJsonSyntaxError(error: unknown): boolean {
    if (!(error instanceof SyntaxError) && !this.isRecord(error)) {
      return false;
    }

    const record = error as unknown as Record<string, unknown>;
    const status =
      this.readStatus(record.status) ?? this.readStatus(record.statusCode);

    return error instanceof SyntaxError && (status === 400 || 'body' in record);
  }

  private normalizeDetails(value: unknown): ValidationErrorDetail[] | undefined {
    if (!Array.isArray(value)) {
      return undefined;
    }

    const details: ValidationErrorDetail[] = [];
    for (const entry of value) {
      if (!this.isRecord(entry)) {
        continue;
      }

      const field = typeof entry.field === 'string' ? entry.field : undefined;
      const message =
        typeof entry.message === 'string' ? entry.message : undefined;

      if (field !== undefined && message !== undefined) {
        details.push({ field, message });
      }
    }

    return details.length > 0 ? details : undefined;
  }

  private defaultCode(status: number): string {
    switch (status) {
      case 400:
        return 'VALIDATION_ERROR';
      case 401:
        return 'UNAUTHORIZED';
      case 403:
        return 'FORBIDDEN';
      case 404:
        return 'ORDER_NOT_FOUND';
      case 409:
        return 'ORDER_CONFLICT';
      case 413:
        return 'PAYLOAD_TOO_LARGE';
      case 429:
        return 'TOO_MANY_REQUESTS';
      case 503:
        return 'SERVICE_UNAVAILABLE';
      default:
        return 'INTERNAL_ERROR';
    }
  }

  private defaultMessage(status: number): string {
    switch (status) {
      case 400:
        return 'La solicitud contiene datos inválidos.';
      case 404:
        return 'La orden solicitada no existe.';
      case 409:
        return 'La operación entra en conflicto con el estado actual de la orden.';
      case 503:
        return UNAVAILABLE_ERROR_MESSAGE;
      default:
        return INTERNAL_ERROR_MESSAGE;
    }
  }

  private readCode(value: unknown): string | undefined {
    return typeof value === 'string' && value.trim().length > 0
      ? value.trim()
      : undefined;
  }

  private readStatus(value: unknown): number | undefined {
    return typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= 100 &&
      value <= 599
      ? value
      : undefined;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }
}

export const mapOrderErrorToHttp = (error: unknown): HttpErrorMapping =>
  new OrderErrorMapper().map(error);

export default OrderErrorMapper;