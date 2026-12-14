import { OrderDomainError, ProvisioningError } from '../../domain/orders/errors';
import type { DynamoDbTableAdmin } from '../../domain/provisioning/DynamoDbTableAdmin';
import type { OrdersTableSchema } from '../../domain/provisioning/OrdersTableSchema';
import type { TableDescription } from '../../domain/provisioning/TableDescription';

export class IncompatibleOrdersTableError extends OrderDomainError {
  public readonly differences: readonly string[];

  constructor(differences: readonly string[] = [], cause?: unknown) {
    const detail =
      differences.length > 0 ? ` Diferencias: ${differences.join('; ')}.` : '';
    super(
      'INCOMPATIBLE_ORDERS_TABLE',
      `La tabla de órdenes existente no es compatible con el esquema requerido.${detail}`,
      500,
      false,
      [],
      cause,
    );
    this.name = 'IncompatibleOrdersTableError';
    this.differences = [...differences];
    (this as { cause?: unknown }).cause = cause;
  }
}

export class OrdersTableProvisioningError extends ProvisioningError {
  public readonly operation: string;

  constructor(operation: string, cause?: unknown) {
    const reason =
      cause instanceof Error && cause.message ? ` Detalle: ${cause.message}` : '';
    super(
      `No fue posible aprovisionar la tabla de órdenes durante ${operation}.${reason}`,
      cause,
    );
    this.name = 'OrdersTableProvisioningError';
    this.operation = operation;
    (this as { cause?: unknown }).cause = cause;
  }
}

interface NormalizedAttribute {
  name: string;
  type: string;
}

interface NormalizedKey {
  attributeName: string;
  keyType: 'HASH' | 'RANGE';
}

interface NormalizedIndex {
  name: string;
  keys: NormalizedKey[];
  projectionType?: string;
  nonKeyAttributes: string[];
}

interface NormalizedTableShape {
  tableName?: string;
  attributes: NormalizedAttribute[];
  keys: NormalizedKey[];
  indexes: NormalizedIndex[];
}

interface NormalizedTableDescription extends NormalizedTableShape {
  exists: boolean;
  status?: string;
}

type UnknownRecord = Record<string, unknown>;

export class OrdersTableProvisioner {
  constructor(
    private readonly admin: DynamoDbTableAdmin,
    private readonly schema: OrdersTableSchema,
  ) {}

  public async ensureTable(): Promise<TableDescription> {
    let description: TableDescription | null | undefined;

    try {
      description = await this.admin.describe();
    } catch (error) {
      if (!isMissingTableError(error)) {
        throw new OrdersTableProvisioningError('describe', error);
      }
      description = null;
    }

    if (isMissingTable(description)) {
      try {
        await this.admin.create(this.schema);
      } catch (error) {
        throw new OrdersTableProvisioningError('create', error);
      }

      try {
        return await this.admin.waitUntilActive();
      } catch (error) {
        throw new OrdersTableProvisioningError('waitUntilActive', error);
      }
    }

    let current = description as TableDescription;
    const status = readStatus(current);

    if (status !== undefined && status.trim().toUpperCase() !== 'ACTIVE') {
      try {
        current = await this.admin.waitUntilActive();
      } catch (error) {
        throw new OrdersTableProvisioningError('waitUntilActive', error);
      }
    }

    this.assertCompatible(current);
    return current;
  }

  public assertCompatible(actual: TableDescription): void {
    const required = normalizeTableShape(this.schema);
    const current = normalizeTableDescription(actual);
    const differences: string[] = [];

    if (!current.exists) {
      differences.push('la tabla no existe');
    }

    if (
      required.tableName !== undefined &&
      current.tableName !== undefined &&
      required.tableName !== current.tableName
    ) {
      differences.push(
        `el nombre es ${current.tableName} y se requiere ${required.tableName}`,
      );
    }

    if (required.keys.length === 0) {
      differences.push('el esquema requerido no declara una clave primaria');
    } else if (!sameKeySet(required.keys, current.keys)) {
      differences.push(
        `la clave es ${formatKeySet(current.keys)} y se requiere ${formatKeySet(required.keys)}`,
      );
    }

    for (const requiredAttribute of required.attributes) {
      const actualAttribute = current.attributes.find(
        (attribute) => attribute.name === requiredAttribute.name,
      );

      if (actualAttribute === undefined) {
        differences.push(
          `falta el atributo ${requiredAttribute.name} de tipo ${requiredAttribute.type}`,
        );
        continue;
      }

      const requiredType =
        normalizeAttributeType(requiredAttribute.type) ?? requiredAttribute.type;
      const actualType =
        normalizeAttributeType(actualAttribute.type) ?? actualAttribute.type;

      if (requiredType !== actualType) {
        differences.push(
          `el atributo ${requiredAttribute.name} tiene tipo ${actualType} y se requiere ${requiredType}`,
        );
      }
    }

    for (const requiredIndex of required.indexes) {
      const actualIndex = current.indexes.find(
        (index) => index.name === requiredIndex.name,
      );

      if (actualIndex === undefined) {
        differences.push(`falta el índice ${requiredIndex.name}`);
        continue;
      }

      if (!sameKeySet(requiredIndex.keys, actualIndex.keys)) {
        differences.push(
          `el índice ${requiredIndex.name} tiene clave ${formatKeySet(actualIndex.keys)} y se requiere ${formatKeySet(requiredIndex.keys)}`,
        );
      }

      if (
        requiredIndex.projectionType !== undefined &&
        actualIndex.projectionType !== undefined &&
        requiredIndex.projectionType.toUpperCase() !==
          actualIndex.projectionType.toUpperCase()
      ) {
        differences.push(
          `el índice ${requiredIndex.name} tiene proyección ${actualIndex.projectionType} y se requiere ${requiredIndex.projectionType}`,
        );
      }

      if (
        requiredIndex.nonKeyAttributes.length > 0 &&
        !sameStringSet(
          requiredIndex.nonKeyAttributes,
          actualIndex.nonKeyAttributes,
        )
      ) {
        differences.push(
          `el índice ${requiredIndex.name} no proyecta los atributos requeridos`,
        );
      }
    }

    if (differences.length > 0) {
      throw new IncompatibleOrdersTableError(differences);
    }
  }
}

function asRecord(value: unknown): UnknownRecord | undefined {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return value as UnknownRecord;
  }
  return undefined;
}

function readValue(
  record: UnknownRecord | undefined,
  ...keys: readonly string[]
): unknown {
  if (record === undefined) {
    return undefined;
  }

  for (const key of keys) {
    if (key in record) {
      return record[key];
    }
  }

  return undefined;
}

function readText(
  record: UnknownRecord | undefined,
  ...keys: readonly string[]
): string | undefined {
  const value = readValue(record, ...keys);

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return undefined;
}

function expandCollection(raw: unknown): unknown[] {
  if (Array.isArray(raw)) {
    return raw;
  }

  if (raw === null || raw === undefined) {
    return [];
  }

  const record = asRecord(raw);

  if (
    record !== undefined &&
    !('attributeName' in record) &&
    !('AttributeName' in record) &&
    !('name' in record) &&
    !('indexName' in record) &&
    !('IndexName' in record)
  ) {
    return Object.entries(record).map(([name, value]) => {
      const child = asRecord(value);

      if (child !== undefined) {
        return {
          ...child,
          name:
            readText(child, 'name', 'attributeName', 'indexName') ?? name,
        };
      }

      return { name, type: value };
    });
  }

  return [raw];
}

function normalizeAttributeType(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const normalized = value.trim().toUpperCase();

    if (normalized === 'STRING') {
      return 'S';
    }
    if (normalized === 'NUMBER') {
      return 'N';
    }
    if (normalized === 'BINARY') {
      return 'B';
    }

    return normalized.length > 0 ? normalized : undefined;
  }

  const record = asRecord(value);

  if (record !== undefined) {
    const nested = readText(record, 'attributeType', 'type', 'name', 'value');

    if (nested !== undefined) {
      return normalizeAttributeType(nested);
    }

    const keys = Object.keys(record);

    if (keys.length === 1) {
      return normalizeAttributeType(keys[0]);
    }
  }

  return undefined;
}

function normalizeAttributes(source: UnknownRecord): NormalizedAttribute[] {
  const raw = readValue(
    source,
    'attributeDefinitions',
    'attributes',
    'attributeSchema',
    'AttributeDefinitions',
  );
  const attributes: NormalizedAttribute[] = [];

  for (const item of expandCollection(raw)) {
    if (typeof item === 'string') {
      attributes.push({ name: item, type: 'S' });
      continue;
    }

    const record = asRecord(item);
    const name = readText(
      record,
      'attributeName',
      'name',
      'AttributeName',
      'attribute',
      'field',
    );

    if (name === undefined) {
      continue;
    }

    const type =
      normalizeAttributeType(
        readValue(record, 'attributeType', 'type', 'AttributeType', 'scalarType'),
      ) ?? 'S';

    const existing = attributes.find((attribute) => attribute.name === name);

    if (existing !== undefined) {
      existing.type = type;
    } else {
      attributes.push({ name, type });
    }
  }

  return attributes;
}

function normalizeKeyType(
  value: string | undefined,
): 'HASH' | 'RANGE' | undefined {
  if (value === undefined) {
    return undefined;
  }

  const normalized = value.replace(/[\s_-]/g, '').toUpperCase();

  if (
    normalized === 'HASH' ||
    normalized === 'PARTITION' ||
    normalized === 'PARTITIONKEY'
  ) {
    return 'HASH';
  }

  if (
    normalized === 'RANGE' ||
    normalized === 'SORT' ||
    normalized === 'SORTKEY'
  ) {
    return 'RANGE';
  }

  return undefined;
}

function keyFromNamedValue(
  value: unknown,
  keyType: 'HASH' | 'RANGE',
): NormalizedKey | undefined {
  if (typeof value === 'string') {
    return { attributeName: value, keyType };
  }

  const record = asRecord(value);
  const name = readText(
    record,
    'attributeName',
    'name',
    'AttributeName',
    'attribute',
    'key',
    'field',
  );

  if (name === undefined) {
    return undefined;
  }

  const explicitType =
    normalizeKeyType(
      readText(record, 'keyType', 'keyRole', 'KeyType', 'role'),
    ) ?? normalizeKeyType(readText(record, 'type'));

  return { attributeName: name, keyType: explicitType ?? keyType };
}

function keysFromNamedFields(source: UnknownRecord): NormalizedKey[] {
  const keys: NormalizedKey[] = [];
  const partitionKey = readValue(
    source,
    'partitionKey',
    'hashKey',
    'partitionKeyName',
    'partitionKeyAttribute',
    'partitionKeyField',
  );
  const sortKey = readValue(
    source,
    'sortKey',
    'rangeKey',
    'sortKeyName',
    'sortKeyAttribute',
    'sortKeyField',
  );

  if (partitionKey !== undefined) {
    const key = keyFromNamedValue(partitionKey, 'HASH');
    if (key !== undefined) {
      keys.push(key);
    }
  }

  if (sortKey !== undefined) {
    const key = keyFromNamedValue(sortKey, 'RANGE');
    if (key !== undefined) {
      keys.push(key);
    }
  }

  return keys;
}

function normalizeKeyItem(
  item: unknown,
  fallbackType?: 'HASH' | 'RANGE',
): NormalizedKey | undefined {
  if (typeof item === 'string') {
    return fallbackType === undefined
      ? undefined
      : { attributeName: item, keyType: fallbackType };
  }

  const record = asRecord(item);
  const name = readText(
    record,
    'attributeName',
    'name',
    'AttributeName',
    'attribute',
    'key',
  );

  if (name === undefined) {
    return undefined;
  }

  const keyType =
    normalizeKeyType(
      readText(record, 'keyType', 'keyRole', 'KeyType', 'role'),
    ) ??
    normalizeKeyType(readText(record, 'type')) ??
    fallbackType;

  if (keyType === undefined) {
    return undefined;
  }

  return { attributeName: name, keyType };
}

function normalizeKeys(source: UnknownRecord): NormalizedKey[] {
  const raw = readValue(
    source,
    'keySchema',
    'keys',
    'KeySchema',
    'primaryKey',
    'key',
  );
  let keys: NormalizedKey[] = [];

  if (Array.isArray(raw)) {
    keys = raw
      .map((item, index) =>
        normalizeKeyItem(
          item,
          index === 0 ? 'HASH' : index === 1 ? 'RANGE' : undefined,
        ),
      )
      .filter((key): key is NormalizedKey => key !== undefined);
  } else if (raw !== null && raw !== undefined) {
    const direct = normalizeKeyItem(raw);

    if (direct !== undefined) {
      keys = [direct];
    } else {
      const record = asRecord(raw);
      keys = keysFromNamedFields(record ?? {});

      if (keys.length === 0 && record !== undefined) {
        for (const [name, value] of Object.entries(record)) {
          const keyType = normalizeKeyType(
            typeof value === 'string'
              ? value
              : readText(asRecord(value), 'keyType', 'type'),
          );

          if (keyType !== undefined) {
            keys.push({ attributeName: name, keyType });
          }
        }
      }
    }
  }

  if (keys.length === 0) {
    keys = keysFromNamedFields(source);
  }

  const seen = new Set<string>();

  return keys.filter((key) => {
    const identity = `${key.attributeName}:${key.keyType}`;

    if (seen.has(identity)) {
      return false;
    }

    seen.add(identity);
    return true;
  });
}

function normalizeIndexes(source: UnknownRecord): NormalizedIndex[] {
  const raw = readValue(
    source,
    'globalSecondaryIndexes',
    'indexes',
    'globalSecondaryIndex',
    'secondaryIndexes',
    'GlobalSecondaryIndexes',
  );
  const indexes: NormalizedIndex[] = [];

  for (const item of expandCollection(raw)) {
    const record = asRecord(item);
    const name = readText(record, 'indexName', 'name', 'IndexName', 'index');

    if (name === undefined) {
      continue;
    }

    const keys = normalizeKeys(record ?? {});

    if (keys.length === 0) {
      continue;
    }

    const projection = asRecord(readValue(record, 'projection', 'Projection'));
    const projectionType =
      readText(record, 'projectionType', 'ProjectionType') ??
      readText(projection, 'projectionType', 'ProjectionType', 'type');
    const nonKeyRaw =
      readValue(record, 'nonKeyAttributes', 'NonKeyAttributes') ??
      readValue(projection, 'nonKeyAttributes', 'NonKeyAttributes');
    const nonKeyAttributes = Array.isArray(nonKeyRaw)
      ? nonKeyRaw.filter(
          (attribute): attribute is string => typeof attribute === 'string',
        )
      : [];

    indexes.push({ name, keys, projectionType, nonKeyAttributes });
  }

  return indexes;
}

function normalizeTableShape(value: unknown): NormalizedTableShape {
  const record = asRecord(value);

  if (record === undefined) {
    return { attributes: [], keys: [], indexes: [] };
  }

  const nested = asRecord(
    readValue(record, 'schema', 'definition', 'tableDefinition', 'TableDefinition'),
  );
  const source = nested !== undefined ? { ...record, ...nested } : record;
  const tableName = readText(source, 'tableName', 'TableName', 'name', 'table');
  const attributes = normalizeAttributes(source);
  const keys = normalizeKeys(source);
  const indexes = normalizeIndexes(source);

  for (const key of [
    ...keys,
    ...indexes.flatMap((index) => index.keys),
  ]) {
    if (
      !attributes.some(
        (attribute) => attribute.name === key.attributeName,
      )
    ) {
      attributes.push({ name: key.attributeName, type: 'S' });
    }
  }

  return { tableName, attributes, keys, indexes };
}

function normalizeTableDescription(value: unknown): NormalizedTableDescription {
  const record = asRecord(value);

  if (record === undefined) {
    return { exists: false, attributes: [], keys: [], indexes: [] };
  }

  const nested = asRecord(
    readValue(record, 'table', 'Table', 'description', 'Description'),
  );
  const source = nested !== undefined ? { ...record, ...nested } : record;
  const shape = normalizeTableShape(source);
  const existsValue = readValue(source, 'exists', 'tableExists', 'Exists');
  const exists =
    existsValue === false || existsValue === 'false' ? false : true;
  const status = readStatus(source);

  return { ...shape, exists, status };
}

function readStatus(value: unknown): string | undefined {
  const record = asRecord(value);

  return readText(
    record,
    'status',
    'tableStatus',
    'TableStatus',
    'Status',
    'state',
    'tableState',
  );
}

function isMissingTable(value: unknown): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  const record = asRecord(value);

  if (record === undefined) {
    return false;
  }

  const exists = readValue(record, 'exists', 'tableExists', 'Exists');

  if (exists === false || exists === 'false') {
    return true;
  }

  const status = readStatus(value);

  if (status === undefined) {
    return false;
  }

  const normalized = status.replace(/[\s_-]/g, '').toUpperCase();

  return (
    normalized === 'NOTFOUND' ||
    normalized === 'MISSING' ||
    normalized === 'DOESNOTEXIST'
  );
}

function isMissingTableError(error: unknown): boolean {
  let current: unknown = error;

  for (let depth = 0; depth < 5 && current !== undefined; depth += 1) {
    const record = asRecord(current);
    const name =
      current instanceof Error
        ? current.name
        : readText(record, 'name') ?? '';
    const code =
      readText(record, 'code', 'Code', '__type', 'type') ?? '';
    const message =
      current instanceof Error
        ? current.message
        : readText(record, 'message', 'Message') ?? '';

    if (
      /ResourceNotFound|TableNotFound|TABLE_NOT_FOUND/i.test(
        `${name} ${code}`,
      )
    ) {
      return true;
    }

    if (
      /table[^.]*(not found|does not exist)|requested resource not found|resource not found|no existe/i.test(
        message,
      )
    ) {
      return true;
    }

    current =
      readValue(record, 'cause') ??
      (current instanceof Error
        ? (current as Error & { cause?: unknown }).cause
        : undefined);
  }

  return false;
}

function sameKeySet(
  left: readonly NormalizedKey[],
  right: readonly NormalizedKey[],
): boolean {
  const normalize = (keys: readonly NormalizedKey[]): string[] =>
    keys
      .map((key) => `${key.attributeName}:${key.keyType}`)
      .sort();

  const leftKeys = normalize(left);
  const rightKeys = normalize(right);

  return (
    leftKeys.length === rightKeys.length &&
    leftKeys.every((key, index) => key === rightKeys[index])
  );
}

function formatKeySet(keys: readonly NormalizedKey[]): string {
  if (keys.length === 0) {
    return '(sin clave)';
  }

  return keys
    .map((key) => `${key.attributeName}:${key.keyType}`)
    .join(', ');
}

function sameStringSet(
  left: readonly string[],
  right: readonly string[],
): boolean {
  const leftValues = [...left].sort();
  const rightValues = [...right].sort();

  return (
    leftValues.length === rightValues.length &&
    leftValues.every((value, index) => value === rightValues[index])
  );
}