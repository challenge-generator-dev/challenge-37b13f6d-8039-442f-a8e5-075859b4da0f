/**
 * Fábricas perezosas de clientes AWS SDK v3 para DynamoDB.
 *
 * Crear un cliente no abre conexiones: el arranque del proceso es seguro
 * aunque DynamoDB no esté disponible. Las credenciales se resuelven siempre
 * mediante la cadena estándar del SDK; este módulo no acepta secretos.
 */

import {
  DynamoDBClient,
  type DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

import { type EnvConfig, getEnv } from '../../config/env';

export interface DynamoDbConnectionSettings {
  readonly region: string;
  readonly endpoint?: string;
}

export interface DocumentClientOptions {
  readonly removeUndefinedValues?: boolean;
  readonly convertEmptyValues?: boolean;
  readonly wrapNumbers?: boolean;
}

export interface DynamoDbClients {
  readonly client: DynamoDBClient;
  readonly documentClient: DynamoDBDocumentClient;
  readonly dynamoDbClient: DynamoDBClient;
  readonly dynamoDbDocumentClient: DynamoDBDocumentClient;
}

/**
 * El marshalling siempre elimina valores undefined: los atributos opcionales
 * ausentes no deben terminar como NULL ni provocar errores de serialización.
 */
export const DOCUMENT_CLIENT_MARSHALL_OPTIONS = {
  removeUndefinedValues: true,
  convertEmptyValues: false,
} as const;

export const DOCUMENT_CLIENT_UNMARSHALL_OPTIONS = {
  wrapNumbers: false,
} as const;

function isEnvConfig(value: unknown): value is EnvConfig {
  return (
    typeof value === 'object' &&
    value !== null &&
    'awsRegion' in value &&
    'ordersTableName' in value
  );
}

/**
 * Traduce la configuración de aplicación a ajustes de conexión. La propiedad
 * endpoint solo aparece cuando DYNAMODB_ENDPOINT está definida, de modo que
 * su ausencia delega la resolución regional al SDK.
 */
export function resolveDynamoDbConnectionSettings(
  config: EnvConfig = getEnv(),
): DynamoDbConnectionSettings {
  if (config.dynamoDbEndpoint !== undefined && config.dynamoDbEndpoint.length > 0) {
    return {
      region: config.awsRegion,
      endpoint: config.dynamoDbEndpoint,
    };
  }
  return { region: config.awsRegion };
}

export function buildDynamoDbClientConfig(
  config: EnvConfig = getEnv(),
  overrides: DynamoDBClientConfig = {},
): DynamoDBClientConfig {
  const settings = resolveDynamoDbConnectionSettings(config);
  const clientConfig: DynamoDBClientConfig = {
    region: settings.region,
    maxAttempts: 3,
    ...overrides,
  };

  if (settings.endpoint !== undefined && clientConfig.endpoint === undefined) {
    clientConfig.endpoint = settings.endpoint;
  }

  return clientConfig;
}

export const resolveDynamoDbClientConfig = buildDynamoDbClientConfig;

/**
 * Acepta tanto una EnvConfig como overrides directos del SDK para que los
 * adaptadores puedan construir clientes sin conocer el formato del entorno.
 */
export function createDynamoDbClient(
  configOrOverrides: EnvConfig | DynamoDBClientConfig = getEnv(),
  overrides: DynamoDBClientConfig = {},
): DynamoDBClient {
  const envConfig = isEnvConfig(configOrOverrides) ? configOrOverrides : getEnv();
  const clientOverrides = isEnvConfig(configOrOverrides)
    ? overrides
    : configOrOverrides;

  return new DynamoDBClient(buildDynamoDbClientConfig(envConfig, clientOverrides));
}

export function createDynamoDbDocumentClient(
  client: DynamoDBClient = createDynamoDbClient(),
  options: DocumentClientOptions = {},
): DynamoDBDocumentClient {
  return DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      removeUndefinedValues:
        options.removeUndefinedValues ??
        DOCUMENT_CLIENT_MARSHALL_OPTIONS.removeUndefinedValues,
      convertEmptyValues:
        options.convertEmptyValues ??
        DOCUMENT_CLIENT_MARSHALL_OPTIONS.convertEmptyValues,
    },
    unmarshallOptions: {
      wrapNumbers: options.wrapNumbers ?? DOCUMENT_CLIENT_UNMARSHALL_OPTIONS.wrapNumbers,
    },
  });
}

export const createDocumentClient = createDynamoDbDocumentClient;

export function createDynamoDbClients(
  config: EnvConfig = getEnv(),
): DynamoDbClients {
  const client = createDynamoDbClient(config);
  const documentClient = createDynamoDbDocumentClient(client);

  return {
    client,
    documentClient,
    dynamoDbClient: client,
    dynamoDbDocumentClient: documentClient,
  };
}

let cachedClients: DynamoDbClients | undefined;

/**
 * Instancias compartidas por el proceso. La primera llamada las construye;
 * no hay await de conexión ni verificación de disponibilidad aquí.
 */
export function getDynamoDbClients(config?: EnvConfig): DynamoDbClients {
  if (cachedClients === undefined) {
    cachedClients = createDynamoDbClients(config ?? getEnv());
  }
  return cachedClients;
}

export function getDynamoDbClient(): DynamoDBClient {
  return getDynamoDbClients().client;
}

export function getDynamoDbDocumentClient(): DynamoDBDocumentClient {
  return getDynamoDbClients().documentClient;
}

/**
 * Libera sockets y limpia la caché. Útil en pruebas y en apagado ordenado.
 */
export function resetDynamoDbClients(): void {
  const current = cachedClients;
  cachedClients = undefined;

  if (current === undefined) {
    return;
  }

  try {
    current.documentClient.destroy();
  } catch {
    // El cliente ya podía estar destruido; el reset debe ser idempotente.
  }

  try {
    current.client.destroy();
  } catch {
    // Ignorado por la misma razón: no propagar errores de limpieza.
  }
}