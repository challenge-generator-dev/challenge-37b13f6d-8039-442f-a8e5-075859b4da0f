/**
 * Esquema canónico de la tabla de órdenes.
 *
 * Esta definición es la única fuente de verdad compartida por el
 * aprovisionamiento (fase 1) y por la validación de compatibilidad. El
 * dominio no conoce tipos del SDK de AWS: solo describe la forma lógica
 * que la tabla debe tener para que los casos de uso funcionen.
 *
 * La clave primaria usa únicamente orderId como HASH porque el acceso
 * principal es por identificador. Las consultas por estado se resuelven
 * con el índice secundario status-createdAt-index, que combina el estado
 * como HASH y la fecha de creación como RANGE.
 */

/** Nombre por defecto de la tabla cuando no se inyecta configuración. */
export const ORDERS_TABLE_NAME = 'orders';

/** Nombre del índice que soporta las consultas paginadas por estado. */
export const ORDERS_TABLE_STATUS_INDEX_NAME = 'status-createdAt-index';

/** Atributos que forman parte de la clave o de algún índice. */
export const ORDERS_TABLE_PARTITION_KEY = 'orderId';
export const ORDERS_TABLE_STATUS_ATTRIBUTE = 'status';
export const ORDERS_TABLE_CREATED_AT_ATTRIBUTE = 'createdAt';

/** Tipos escalares admitidos por DynamoDB para atributos de clave. */
export type OrdersTableAttributeType = 'S' | 'N' | 'B';

/** Rol de un atributo dentro de una clave o de un índice. */
export type OrdersTableKeyType = 'HASH' | 'RANGE';

/** Tipo de proyección del índice secundario. */
export type OrdersTableProjectionType = 'ALL' | 'KEYS_ONLY' | 'INCLUDE';

/** Modo de facturación soportado por el aprovisionamiento del reto. */
export type OrdersTableBillingMode = 'PAY_PER_REQUEST' | 'PROVISIONED';

/** Definición neutral de un atributo declarado en la tabla. */
export interface OrdersTableAttributeDefinition {
  readonly name: string;
  readonly type: OrdersTableAttributeType;
}

/** Definición neutral de una entrada de KeySchema. */
export interface OrdersTableKeyDefinition {
  readonly attributeName: string;
  readonly keyType: OrdersTableKeyType;
}

/** Definición neutral de un índice secundario global. */
export interface OrdersTableIndexDefinition {
  readonly name: string;
  readonly keys: readonly OrdersTableKeyDefinition[];
  readonly projectionType: OrdersTableProjectionType;
  readonly nonKeyAttributes: readonly string[];
}

/** Capacidad provisionada opcional, solo relevante para tablas PROVISIONED. */
export interface OrdersTableProvisionedThroughput {
  readonly readCapacityUnits: number;
  readonly writeCapacityUnits: number;
}

/**
 * Forma lógica completa que el adaptador de infraestructura traduce a
 * comandos CreateTable. Los nombres de las propiedades son deliberadamente
 * neutrales para que la capa de aplicación no dependa del SDK.
 */
export interface OrdersTableSchema {
  readonly tableName: string;
  readonly attributes: readonly OrdersTableAttributeDefinition[];
  readonly keys: readonly OrdersTableKeyDefinition[];
  readonly indexes: readonly OrdersTableIndexDefinition[];
  readonly billingMode?: OrdersTableBillingMode;
  readonly provisionedThroughput?: OrdersTableProvisionedThroughput;
}

/** Alias semánticos para expresar que el esquema es el contrato del puerto. */
export type OrdersTableDefinition = OrdersTableSchema;
export type OrdersTableContract = OrdersTableSchema;

/**
 * Construye una copia inmutable del esquema para el nombre de tabla indicado.
 * Se devuelve una instancia nueva en cada llamada para que ningún adaptador
 * pueda mutar accidentalmente la definición compartida.
 */
export function createOrdersTableSchema(tableName?: string): OrdersTableSchema {
  const resolvedTableName =
    typeof tableName === 'string' && tableName.trim().length > 0
      ? tableName.trim()
      : ORDERS_TABLE_NAME;

  const attributes: readonly OrdersTableAttributeDefinition[] = [
    { name: ORDERS_TABLE_PARTITION_KEY, type: 'S' },
    { name: ORDERS_TABLE_STATUS_ATTRIBUTE, type: 'S' },
    { name: ORDERS_TABLE_CREATED_AT_ATTRIBUTE, type: 'S' },
  ];

  const keys: readonly OrdersTableKeyDefinition[] = [
    { attributeName: ORDERS_TABLE_PARTITION_KEY, keyType: 'HASH' },
  ];

  const indexes: readonly OrdersTableIndexDefinition[] = [
    {
      name: ORDERS_TABLE_STATUS_INDEX_NAME,
      keys: [
        { attributeName: ORDERS_TABLE_STATUS_ATTRIBUTE, keyType: 'HASH' },
        { attributeName: ORDERS_TABLE_CREATED_AT_ATTRIBUTE, keyType: 'RANGE' },
      ],
      projectionType: 'ALL',
      nonKeyAttributes: [],
    },
  ];

  return {
    tableName: resolvedTableName,
    attributes,
    keys,
    indexes,
    billingMode: 'PAY_PER_REQUEST',
  };
}

/** Esquema por defecto, usado por el comando ensure:orders-table. */
export const ORDERS_TABLE_SCHEMA: OrdersTableSchema = createOrdersTableSchema();

/** Alias del esquema por defecto para consumidores que prefieren un nombre explícito. */
export const DEFAULT_ORDERS_TABLE_SCHEMA: OrdersTableSchema = ORDERS_TABLE_SCHEMA;

/**
 * Devuelve la clave de partición declarada por el esquema.
 * Se usa en validaciones y en mensajes de diagnóstico sin exponer el SDK.
 */
export function getOrdersTablePartitionKey(
  schema: OrdersTableSchema = ORDERS_TABLE_SCHEMA,
): OrdersTableKeyDefinition | undefined {
  return schema.keys.find((key) => key.keyType === 'HASH');
}

/** Devuelve la clave de ordenamiento declarada por el esquema, si existe. */
export function getOrdersTableSortKey(
  schema: OrdersTableSchema = ORDERS_TABLE_SCHEMA,
): OrdersTableKeyDefinition | undefined {
  return schema.keys.find((key) => key.keyType === 'RANGE');
}

/** Busca un índice por nombre dentro del contrato de la tabla. */
export function getOrdersTableIndex(
  indexName: string,
  schema: OrdersTableSchema = ORDERS_TABLE_SCHEMA,
): OrdersTableIndexDefinition | undefined {
  return schema.indexes.find((index) => index.name === indexName);
}

/**
 * Lista los nombres de atributos que DynamoDB exige declarar porque
 * participan en la clave principal o en algún índice secundario.
 */
export function listOrdersTableKeyAttributeNames(
  schema: OrdersTableSchema = ORDERS_TABLE_SCHEMA,
): string[] {
  const names = new Set<string>();

  for (const key of schema.keys) {
    names.add(key.attributeName);
  }

  for (const index of schema.indexes) {
    for (const key of index.keys) {
      names.add(key.attributeName);
    }
  }

  return Array.from(names);
}