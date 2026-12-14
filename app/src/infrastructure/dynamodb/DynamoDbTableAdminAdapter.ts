// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  CreateTableCommand,
  DescribeTableCommand,
} from '@aws-sdk/client-dynamodb';
import type {
  AttributeDefinition,
  CreateTableCommandInput,
  DescribeTableCommandOutput,
  DynamoDBClient,
  KeySchemaElement,
} from '@aws-sdk/client-dynamodb';
import { InfrastructureError } from '../../domain/orders/errors';
import type { DynamoDbTableAdmin } from '../../domain/provisioning/DynamoDbTableAdmin';
import type { OrdersTableSchema } from '../../domain/provisioning/OrdersTableSchema';
import type { TableDescription } from '../../domain/provisioning/TableDescription';

type DynamoTable = NonNullable<DescribeTableCommandOutput['Table']>;
type UnknownRecord = Record<string, unknown>;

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

interface NormalizedCreateTableSchema {
  tableName?: string;
  attributes: NormalizedAttribute[];
  keys: NormalizedKey[];
  indexes: NormalizedIndex[];
}

export class DynamoDbInfrastructureError extends InfrastructureError {
  public readonly operation: string;

  constructor(operation: string, retryable: boolean, cause?: unknown) {
    const reason =
      cause instanceof Error
        ? cause.message
        : String(cause ?? 'error desconocido del SDK');
    super(
      `No fue posible ejecutar la operación ${operation} en DynamoDB: ${reason}`,
      'DYNAMODB_INFRASTRUCTURE_ERROR',
      retryable,
      cause,
    );
    this.name = 'DynamoDbInfrastructureError';
    this.operation = operation;
    (this as { cause?: unknown }).cause = cause;
  }
}

export class DynamoDbTableAdminAdapter implements DynamoDbTableAdmin {
  private static readonly POLL_INTERVAL_MS = 50;
  private static readonly MAX_WAIT_ATTEMPTS = 600;

  constructor(
    private readonly client: DynamoDBClient,
    private readonly tableName: string,
  ) {}

  public async describe(): Promise<TableDescription> {
    throw new Error('TODO(reto): describe');
  }

  public async create(schema: OrdersTableSchema): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  public async waitUntilActive(): Promise<TableDescription> {
    throw new Error('TODO(reto): waitUntilActive');
  }

  private buildCreateTableInput(
    schema: OrdersTableSchema,
  ): CreateTableCommandInput {
    throw new Error('TODO(reto): buildCreateTableInput');
  }

  private toTableDescription(table: DynamoTable): TableDescription {
    throw new Error('TODO(reto): toTableDescription');
  }

  private translate(
    operation: string,
    error: unknown,
  ): DynamoDbInfrastructureError {
    throw new Error('TODO(reto): translate');
  }
}

function toAttributeDefinition(
  attribute: NormalizedAttribute,
): AttributeDefinition {
  return {
    AttributeName: attribute.name,
    AttributeType:
      attribute.type as NonNullable<AttributeDefinition['AttributeType']>,
  };
}

function toKeySchemaElement(key: NormalizedKey): KeySchemaElement {
  return {
    AttributeName: key.attributeName,
    KeyType: key.keyType as NonNullable<KeySchemaElement['KeyType']>,
  };
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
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

function normalizeCreateTableSchema(
  value: unknown,
): NormalizedCreateTableSchema {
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

function errorFingerprint(error: unknown): string {
  const record = asRecord(error);
  const name =
    error instanceof Error ? error.name : readText(record, 'name') ?? '';
  const code = readText(record, 'code', 'Code', '__type', 'type') ?? '';

  return `${name} ${code}`;
}

function readStatusCode(error: unknown): number | undefined {
  const record = asRecord(error);
  const metadata = asRecord(readValue(record, '$metadata'));
  const status = readValue(metadata, 'httpStatusCode', 'statusCode');

  return typeof status === 'number' ? status : undefined;
}

function isResourceNotFoundError(error: unknown): boolean {
  if (
    /ResourceNotFound|TableNotFound|TABLE_NOT_FOUND/i.test(
      errorFingerprint(error),
    )
  ) {
    return true;
  }

  return readStatusCode(error) === 404;
}

function isResourceInUseError(error: unknown): boolean {
  return /ResourceInUse|TableAlreadyExists|TABLE_ALREADY_EXISTS/i.test(
    errorFingerprint(error),
  );
}

function isRetryableSdkError(error: unknown): boolean {
  const fingerprint = errorFingerprint(error);

  if (
    /Throttling|ProvisionedThroughputExceeded|RequestLimitExceeded|TooManyRequests|InternalServerError|ServiceUnavailable|TransactionInProgress|Timeout|ECONNRESET|ETIMEDOUT/i.test(
      fingerprint,
    )
  ) {
    return true;
  }

  const statusCode = readStatusCode(error);

  return (
    statusCode === 429 ||
    statusCode === 500 ||
    statusCode === 502 ||
    statusCode === 503 ||
    statusCode === 504
  );
}