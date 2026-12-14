import { ValidationError } from '../../domain/orders/errors';
import { ListOrdersRequest, Order, OrderListCriteria } from '../../domain/orders/Order';
import { OrderCursorCodec } from '../../domain/orders/OrderCursor';
import {
  OrderCursorPosition,
  OrderListQueryPolicy,
  OrderReadStrategy,
} from '../../domain/orders/OrderListQueryPolicy';

/**
 * Plan de lectura ya resuelto para una consulta de listado.
 * El repositorio solo debería recibir criterios normalizados y, como máximo,
 * la posición opaca que corresponde a esa misma consulta.
 */
export interface OrderListPlan {
  readonly criteria: OrderListCriteria;
  readonly strategy: OrderReadStrategy;
  readonly cursor?: OrderCursorPosition;
}

/**
 * Página de órdenes tal como la consume la capa de aplicación.
 * El cursor de salida nunca contiene el LastEvaluatedKey en claro.
 */
export interface OrderListPage {
  readonly items: Order[];
  readonly nextCursor?: string;
  readonly limit: number;
}

/**
 * Coordina la normalización de consultas de órdenes y el cursor opaco
 * asociado a cada combinación de filtros.
 *
 * SUPERFICIE DE PRÁCTICA: la normalización de filtros y límites, la selección
 * de estrategia de lectura y la vinculación del cursor con la consulta quedan
 * como ejercicio. El andamiaje solo declara las dependencias y el contrato.
 */
export class OrderListQuery {
  constructor(
    private readonly policy: OrderListQueryPolicy,
    private readonly cursorCodec: OrderCursorCodec,
  ) {}

  /**
   * Convierte la entrada HTTP en criterios seguros para el repositorio:
   * estado válido, cliente sin espacios sobrantes, límite acotado y cursor
   * presente únicamente cuando fue provisto por el cliente.
   */
  normalize(query: ListOrdersRequest): OrderListCriteria {
    // TODO(reto): normalizar status, customerId, limit y cursor delegando en
    // this.policy cuando corresponda. El límite por defecto es 20 y el máximo
    // permitido es 100; una entrada inválida debe producir ValidationError.
    throw new Error('TODO(reto): normalizar filtros y límites de la consulta de órdenes.');
  }

  /**
   * Decide la estrategia de lectura a partir de los criterios ya normalizados.
   */
  selectStrategy(criteria: OrderListCriteria): OrderReadStrategy {
    // TODO(reto): usar this.policy.selectStrategy(criteria). Las consultas con
    // estado deben ir al índice status-createdAt-index; el resto debe quedar
    // como lectura acotada y paginada, nunca como Scan ilimitado.
    throw new Error('TODO(reto): seleccionar la estrategia de lectura de órdenes.');
  }

  /**
   * Construye el cursor opaco de la página siguiente vinculándolo a la
   * estrategia y a los filtros de la consulta que lo originó.
   */
  createCursor(
    criteria: OrderListCriteria,
    lastEvaluatedKey: Record<string, unknown>,
    strategy?: OrderReadStrategy,
  ): string {
    // TODO(reto): usar this.cursorCodec para codificar lastEvaluatedKey junto
    // con strategy, status y customerId. No exponer LastEvaluatedKey en claro
    // ni aceptar cursores reutilizados con filtros diferentes.
    throw new Error('TODO(reto): crear el cursor opaco de la página siguiente.');
  }

  /**
   * Recupera la posición de continuación y verifica que el cursor pertenezca
   * a la misma consulta que se está ejecutando.
   */
  readCursor(cursor: string, criteria: OrderListCriteria): OrderCursorPosition {
    // TODO(reto): decodificar con this.cursorCodec pasando los filtros
    // esperados, validar estrategia y traducir cualquier fallo mediante
    // this.toCursorValidationError(cause).
    throw new Error('TODO(reto): leer y validar el cursor de la consulta de órdenes.');
  }

  /**
   * Resuelve en un solo paso la consulta completa: normalización, lectura del
   * cursor entrante y selección de estrategia.
   */
  plan(query: ListOrdersRequest): OrderListPlan {
    // TODO(reto): componer normalize(query), readCursor(...) cuando exista
    // cursor y selectStrategy(criteria). Un cursor de otra consulta debe
    // rechazarse antes de llegar al repositorio.
    throw new Error('TODO(reto): construir el plan de lectura de la consulta de órdenes.');
  }

  /**
   * Traduce los fallos del codec a un error de validación sin filtrar el
   * token recibido ni detalles internos de firma o expiración.
   */
  private toCursorValidationError(cause: unknown): ValidationError {
    // TODO(reto): mapear el error del codec a ValidationError con código de
    // cursor inválido, conservando una causa segura para diagnóstico interno.
    throw new Error('TODO(reto): traducir los errores del cursor a ValidationError.');
  }
}