/**
 * Descripción neutral de una tabla DynamoDB.
 *
 * El adaptador de infraestructura traduce la respuesta de DescribeTable a
 * este modelo para que la capa de aplicación pueda decidir si una tabla es
 * compatible sin importar tipos, enumeraciones ni estructuras del SDK.
 *
 * Las colecciones son opcionales porque una tabla inexistente no tiene
 * atributos, claves ni índices que describir.
 */

/** Atributo observado en una tabla existente. */
export interface TableAttributeDescription {
  readonly name: string;
  readonly type: string;
}

/** Entrada de clave observada en una tabla o índice existente. */
export interface TableKeyDescription {
  readonly attributeName: string;
  readonly keyType: string;
}

/** Índice secundario observado en una tabla existente. */
export interface TableIndexDescription {
  readonly name: string;
  readonly keys: readonly TableKeyDescription[];
  readonly projectionType?: string;
  readonly nonKeyAttributes?: readonly string[];
}

/**
 * Fotografía mínima y neutral del estado de la tabla.
 *
 * exists distingue una tabla ausente de una tabla sin metadatos. status
 * conserva el estado reportado por el proveedor (CREATING, ACTIVE, etc.)
 * para que la política de espera pueda decidir sin conocer el SDK.
 */
export interface TableDescription {
  readonly exists: boolean;
  readonly tableName?: string;
  readonly status?: string;
  readonly attributes?: readonly TableAttributeDescription[];
  readonly keys?: readonly TableKeyDescription[];
  readonly indexes?: readonly TableIndexDescription[];
  readonly billingMode?: string;
  readonly itemCount?: number;
  readonly tableArn?: string;
}

/** Estado ACTIVE que DynamoDB reporta cuando la tabla acepta operaciones. */
export const ACTIVE_TABLE_STATUS = 'ACTIVE';

/** Descripción reusable para representar una tabla que todavía no existe. */
export const MISSING_TABLE_DESCRIPTION: TableDescription = Object.freeze({
  exists: false,
});

/**
 * Indica si la tabla existe y está lista para recibir lecturas y escrituras.
 * La comparación es insensible a mayúsculas para tolerar representaciones
 * equivalentes del estado.
 */
export function isTableActive(description: TableDescription): boolean {
  return (
    description.exists &&
    typeof description.status === 'string' &&
    description.status.trim().toUpperCase() === ACTIVE_TABLE_STATUS
  );
}

/** Busca un atributo declarado en la descripción neutral. */
export function findTableAttribute(
  description: TableDescription,
  attributeName: string,
): TableAttributeDescription | undefined {
  return description.attributes?.find((attribute) => attribute.name === attributeName);
}

/** Busca una entrada de clave principal por nombre de atributo. */
export function findTableKey(
  description: TableDescription,
  attributeName: string,
): TableKeyDescription | undefined {
  return description.keys?.find((key) => key.attributeName === attributeName);
}

/** Busca un índice secundario por su nombre lógico. */
export function findTableIndex(
  description: TableDescription,
  indexName: string,
): TableIndexDescription | undefined {
  return description.indexes?.find((index) => index.name === indexName);
}

/**
 * Devuelve una representación segura para logs, sin metadatos opcionales
 * que puedan variar entre proveedores.
 */
export function describeTableForLog(description: TableDescription): string {
  if (!description.exists) {
    return 'tabla inexistente';
  }

  const name = description.tableName ?? 'sin-nombre';
  const status = description.status ?? 'sin-estado';
  const attributeCount = description.attributes?.length ?? 0;
  const indexCount = description.indexes?.length ?? 0;

  return `tabla=${name} estado=${status} atributos=${attributeCount} indices=${indexCount}`;
}