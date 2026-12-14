import {
  CreateTableCommand,
  DescribeTableCommand,
} from '@aws-sdk/client-dynamodb';
import type { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  IncompatibleOrdersTableError,
  OrdersTableProvisioner,
  OrdersTableProvisioningError,
} from '../application/provisioning/OrdersTableProvisioner';
import type { DynamoDbTableAdmin } from '../domain/provisioning/DynamoDbTableAdmin';
import type { OrdersTableSchema } from '../domain/provisioning/OrdersTableSchema';
import type { TableDescription } from '../domain/provisioning/TableDescription';
import {
  DynamoDbInfrastructureError,
  DynamoDbTableAdminAdapter,
} from '../infrastructure/dynamodb/DynamoDbTableAdminAdapter';

const schemaDefinition = {
  tableName: 'orders',
  billingMode: 'PAY_PER_REQUEST',
  attributeDefinitions: [
    { attributeName: 'orderId', attributeType: 'S' },
    { attributeName: 'status', attributeType: 'S' },
    { attributeName: 'createdAt', attributeType: 'S' },
  ],
  keySchema: [{ attributeName: 'orderId', keyType: 'HASH' }],
  globalSecondaryIndexes: [
    {
      indexName: 'status-createdAt-index',
      keySchema: [
        { attributeName: 'status', keyType: 'HASH' },
        { attributeName: 'createdAt', keyType: 'RANGE' },
      ],
      projection: { projectionType: 'ALL' },
    },
  ],
};

const schema = schemaDefinition as unknown as OrdersTableSchema;

function activeTable(
  overrides: Record<string, unknown> = {},
): TableDescription {
  return {
    ...schemaDefinition,
    exists: true,
    status: 'ACTIVE',
    tableStatus: 'ACTIVE',
    ...overrides,
  } as unknown as TableDescription;
}

function adminWith(
  describe: jest.Mock,
  create: jest.Mock,
  waitUntilActive: jest.Mock,
): DynamoDbTableAdmin {
  return {
    describe,
    create,
    waitUntilActive,
  } as unknown as DynamoDbTableAdmin;
}

describe('OrdersTableProvisioner', () => {
  it('Crea la tabla ausente con el esquema acordado', async () => {
    const active = activeTable();
    const describe = jest.fn().mockResolvedValue(null);
    const create = jest.fn().mockResolvedValue(undefined);
    const waitUntilActive = jest.fn().mockResolvedValue(active);
    const provisioner = new OrdersTableProvisioner(
      adminWith(describe, create, waitUntilActive),
      schema,
    );

    await expect(provisioner.ensureTable()).resolves.toBe(active);
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith(schema);
    expect(waitUntilActive).toHaveBeenCalledTimes(1);
  });

  it('Reutiliza una tabla compatible', async () => {
    const existing = activeTable();
    const describe = jest.fn().mockResolvedValue(existing);
    const create = jest.fn().mockResolvedValue(undefined);
    const waitUntilActive = jest.fn();
    const provisioner = new OrdersTableProvisioner(
      adminWith(describe, create, waitUntilActive),
      schema,
    );

    await expect(provisioner.ensureTable()).resolves.toBe(existing);
    expect(create).not.toHaveBeenCalled();
    expect(waitUntilActive).not.toHaveBeenCalled();
  });

  it('Rechaza una tabla incompatible', async () => {
    const incompatible = activeTable({
      keySchema: [{ attributeName: 'legacyId', keyType: 'HASH' }],
    });
    const describe = jest.fn().mockResolvedValue(incompatible);
    const create = jest.fn().mockResolvedValue(undefined);
    const waitUntilActive = jest.fn();
    const provisioner = new OrdersTableProvisioner(
      adminWith(describe, create, waitUntilActive),
      schema,
    );

    const error = await provisioner.ensureTable().then(
      () => null,
      (reason: unknown) => reason,
    );

    expect(error).toBeInstanceOf(IncompatibleOrdersTableError);
    expect((error as Error).name).toBe('IncompatibleOrdersTableError');
    expect(create).not.toHaveBeenCalled();
    expect(waitUntilActive).not.toHaveBeenCalled();
  });

  it('Propaga un fallo de aprovisionamiento', async () => {
    const cause = new Error('AccessDenied');
    const describe = jest.fn().mockResolvedValue(null);
    const create = jest.fn().mockRejectedValue(cause);
    const waitUntilActive = jest.fn();
    const provisioner = new OrdersTableProvisioner(
      adminWith(describe, create, waitUntilActive),
      schema,
    );

    const error = await provisioner.ensureTable().then(
      () => null,
      (reason: unknown) => reason,
    );

    expect(error).toBeInstanceOf(OrdersTableProvisioningError);
    expect((error as Error).name).toBe('OrdersTableProvisioningError');
    expect((error as { cause?: unknown }).cause).toBe(cause);
    expect(waitUntilActive).not.toHaveBeenCalled();
  });
});

describe('DynamoDbTableAdminAdapter', () => {
  it('Traduce el esquema a CreateTable', async () => {
    const send = jest.fn().mockResolvedValue({});
    const client = { send } as unknown as DynamoDBClient;
    const adapter = new DynamoDbTableAdminAdapter(client, 'orders');

    await adapter.create(schema);

    expect(send).toHaveBeenCalledTimes(1);
    const command = send.mock.calls[0][0] as CreateTableCommand;
    expect(command).toBeInstanceOf(CreateTableCommand);
    expect(command.input).toEqual({
      TableName: 'orders',
      AttributeDefinitions: [
        { AttributeName: 'orderId', AttributeType: 'S' },
        { AttributeName: 'status', AttributeType: 'S' },
        { AttributeName: 'createdAt', AttributeType: 'S' },
      ],
      KeySchema: [{ AttributeName: 'orderId', KeyType: 'HASH' }],
      BillingMode: 'PAY_PER_REQUEST',
      GlobalSecondaryIndexes: [
        {
          IndexName: 'status-createdAt-index',
          KeySchema: [
            { AttributeName: 'status', KeyType: 'HASH' },
            { AttributeName: 'createdAt', KeyType: 'RANGE' },
          ],
          Projection: { ProjectionType: 'ALL' },
        },
      ],
    });
  });

  it('Espera hasta que la tabla esté activa', async () => {
    const send = jest
      .fn()
      .mockResolvedValueOnce({
        Table: { TableName: 'orders', TableStatus: 'CREATING' },
      })
      .mockResolvedValueOnce({
        Table: {
          TableName: 'orders',
          TableStatus: 'ACTIVE',
          AttributeDefinitions: schemaDefinition.attributeDefinitions,
          KeySchema: schemaDefinition.keySchema,
          GlobalSecondaryIndexes:
            schemaDefinition.globalSecondaryIndexes,
        },
      });
    const client = { send } as unknown as DynamoDBClient;
    const adapter = new DynamoDbTableAdminAdapter(client, 'orders');

    const description = await adapter.waitUntilActive();

    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[0][0]).toBeInstanceOf(DescribeTableCommand);
    expect(send.mock.calls[1][0]).toBeInstanceOf(DescribeTableCommand);
    expect(description).toMatchObject({
      status: 'ACTIVE',
      tableStatus: 'ACTIVE',
    });
  });

  it('Resuelve una creación concurrente', async () => {
    const inUse = Object.assign(new Error('Table already exists'), {
      name: 'ResourceInUseException',
    });
    const send = jest
      .fn()
      .mockRejectedValueOnce(inUse)
      .mockResolvedValueOnce({
        Table: {
          TableName: 'orders',
          TableStatus: 'ACTIVE',
          AttributeDefinitions: schemaDefinition.attributeDefinitions,
          KeySchema: schemaDefinition.keySchema,
          GlobalSecondaryIndexes:
            schemaDefinition.globalSecondaryIndexes,
        },
      });
    const client = { send } as unknown as DynamoDBClient;
    const adapter = new DynamoDbTableAdminAdapter(client, 'orders');

    await expect(adapter.create(schema)).resolves.toBeUndefined();

    const commands = send.mock.calls.map(([command]) => command);
    const createCommands = commands.filter(
      (command) => command instanceof CreateTableCommand,
    );

    expect(createCommands).toHaveLength(1);
    expect(
      commands.some((command) => command instanceof DescribeTableCommand),
    ).toBe(true);
  });

  it('Marca throttling como reintentable', async () => {
    const throttling = Object.assign(new Error('Rate exceeded'), {
      name: 'ThrottlingException',
    });
    const send = jest.fn().mockRejectedValue(throttling);
    const client = { send } as unknown as DynamoDBClient;
    const adapter = new DynamoDbTableAdminAdapter(client, 'orders');

    const error = await adapter.describe().then(
      () => null,
      (reason: unknown) => reason,
    );

    expect(error).toBeInstanceOf(DynamoDbInfrastructureError);
    expect(error).toMatchObject({
      name: 'DynamoDbInfrastructureError',
      retryable: true,
      operation: 'describe',
    });
    expect((error as { cause?: unknown }).cause).toBe(throttling);
  });
});