// TODO(reto): archivo stubbeado; implementa los cuerpos.
// src/config/env.ts
/**
 * Carga de configuración del servicio.
 *
 * La lectura es tolerante: los valores no secretos tienen valores por defecto
 * locales y la ausencia de una variable nunca lanza durante el arranque. La
 * validación estricta de los obligatorios se difiere al primer uso mediante
 * assertEnv/requireEnv, de modo que el proceso puede quedar escuchando aunque
 * el entorno todavía no esté completo.
 */

export const ENV_KEYS = {
  PORT: 'PORT',
  AWS_REGION: 'AWS_REGION',
  DYNAMODB_ENDPOINT: 'DYNAMODB_ENDPOINT',
  ORDERS_TABLE_NAME: 'ORDERS_TABLE_NAME',
  ORDERS_STATUS_CREATED_AT_INDEX: 'ORDERS_STATUS_CREATED_AT_INDEX',
  ORDER_CURSOR_SECRET: 'ORDER_CURSOR_SECRET',
  NODE_ENV: 'NODE_ENV',
} as const;

export type EnvKey = (typeof ENV_KEYS)[keyof typeof ENV_KEYS];

export const ENV_DEFAULTS = {
  port: 3000,
  awsRegion: 'us-east-1',
  ordersTableName: 'orders',
  ordersStatusCreatedAtIndex: 'status-createdAt-index',
  nodeEnv: 'development',
} as const;

/**
 * Variables obligatorias: no tienen valor por defecto seguro.
 * ORDER_CURSOR_SECRET firma los cursores opacos; su ausencia se reporta en
 * validateEnv y solo se convierte en error cuando un consumidor la exige.
 */
export const REQUIRED_ENV_KEYS: readonly EnvKey[] = [ENV_KEYS.ORDER_CURSOR_SECRET];

/**
 * Variables opcionales: todas admiten un comportamiento local por defecto.
 * DYNAMODB_ENDPOINT, si falta, deja que el SDK use el endpoint público de AWS.
 */
export const OPTIONAL_ENV_KEYS: readonly EnvKey[] = [
  ENV_KEYS.PORT,
  ENV_KEYS.AWS_REGION,
  ENV_KEYS.DYNAMODB_ENDPOINT,
  ENV_KEYS.ORDERS_TABLE_NAME,
  ENV_KEYS.ORDERS_STATUS_CREATED_AT_INDEX,
  ENV_KEYS.NODE_ENV,
];

export interface EnvConfig {
  readonly nodeEnv: string;
  readonly isProduction: boolean;
  readonly port: number;
  readonly awsRegion: string;
  readonly dynamoDbEndpoint?: string;
  readonly ordersTableName: string;
  readonly ordersStatusCreatedAtIndex: string;
  readonly orderCursorSecret: string;
}

export interface EnvValidationResult {
  readonly valid: boolean;
  readonly missing: readonly string[];
  readonly config: EnvConfig;
}

export class MissingEnvironmentVariablesError extends Error {
  public readonly missing: readonly string[];

  constructor(missing: readonly string[]) {
    super(
      `Faltan variables de entorno obligatorias: ${missing.join(', ')}. ` +
        'Defínelas en el entorno del proceso antes de usar la funcionalidad que las requiere.',
    );
    this.name = 'MissingEnvironmentVariablesError';
    this.missing = [...missing];
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export { MissingEnvironmentVariablesError as MissingEnvironmentVariableError };

function readText(value: string | undefined): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readInteger(
  value: string | undefined,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  const text = readText(value);
  if (text === undefined) {
    return fallback;
  }
  const parsed = Number(text);
  if (!Number.isInteger(parsed) || parsed < minimum || parsed > maximum) {
    return fallback;
  }
  return parsed;
}

/**
 * Lectura pura: no lanza aunque falten variables obligatorias.
 * Los valores vacíos o con espacios se tratan como ausentes.
 */
export function readEnv(source: NodeJS.ProcessEnv = process.env): EnvConfig {
  const nodeEnv = readText(source[ENV_KEYS.NODE_ENV]) ?? ENV_DEFAULTS.nodeEnv;

  return {
    nodeEnv,
    isProduction: nodeEnv === 'production',
    port: readInteger(source[ENV_KEYS.PORT], ENV_DEFAULTS.port, 1, 65535),
    awsRegion: readText(source[ENV_KEYS.AWS_REGION]) ?? ENV_DEFAULTS.awsRegion,
    dynamoDbEndpoint: readText(source[ENV_KEYS.DYNAMODB_ENDPOINT]),
    ordersTableName:
      readText(source[ENV_KEYS.ORDERS_TABLE_NAME]) ?? ENV_DEFAULTS.ordersTableName,
    ordersStatusCreatedAtIndex:
      readText(source[ENV_KEYS.ORDERS_STATUS_CREATED_AT_INDEX]) ??
      ENV_DEFAULTS.ordersStatusCreatedAtIndex,
    orderCursorSecret: readText(source[ENV_KEYS.ORDER_CURSOR_SECRET]) ?? '',
  };
}

export function findMissingRequiredEnv(
  source: NodeJS.ProcessEnv = process.env,
): string[] {
  return REQUIRED_ENV_KEYS.filter((key) => readText(source[key]) === undefined);
}

/**
 * Validación no destructiva, útil para health checks o diagnósticos.
 */
export function validateEnv(
  source: NodeJS.ProcessEnv = process.env,
): EnvValidationResult {
  const missing = findMissingRequiredEnv(source);
  return {
    valid: missing.length === 0,
    missing,
    config: readEnv(source),
  };
}

/**
 * Punto de validación estricta: se invoca en el primer uso de una capacidad
 * que realmente necesita los obligatorios, no durante el bootstrap.
 */
export function assertEnv(source: NodeJS.ProcessEnv = process.env): EnvConfig {
  const missing = findMissingRequiredEnv(source);
  if (missing.length > 0) {
    throw new MissingEnvironmentVariablesError(missing);
  }
  return readEnv(source);
}

/**
 * Lee una variable obligatoria en el momento de uso. Pensado para secretos
 * que no deben tener valor por defecto en el código fuente.
 */
export function requireEnv(
  key: EnvKey,
  source: NodeJS.ProcessEnv = process.env,
): string {
  const value = readText(source[key]);
  if (value === undefined) {
    throw new MissingEnvironmentVariablesError([key]);
  }
  return value;
}

export function requireOrderCursorSecret(
  source: NodeJS.ProcessEnv = process.env,
): string {
  return requireEnv(ENV_KEYS.ORDER_CURSOR_SECRET, source);
}

let cachedEnv: EnvConfig | undefined;

/**
 * Acceso perezoso y cacheado. No valida obligatorios para no tumbar el
 * arranque; quienes necesiten garantías estrictas usan assertEnv/requireEnv.
 */
export function getEnv(): EnvConfig {
  if (cachedEnv === undefined) {
    cachedEnv = readEnv();
  }
  return cachedEnv;
}

/**
 * Alias de carga segura para el bootstrap. Si se pasa una fuente explícita,
 * la lectura es fresca y no altera la caché del proceso.
 */
export function loadEnv(source?: NodeJS.ProcessEnv): EnvConfig {
  return source === undefined ? getEnv() : readEnv(source);
}

/**
 * Carga la configuración del servicio de forma tolerante al arranque.
 * Es el nombre que consume el bootstrap; delega en loadEnv sin validar
 * obligatorios.
 */
export function loadConfig(source?: NodeJS.ProcessEnv): EnvConfig {
  return loadEnv(source);
}

export function resetEnvCache(): void {
  cachedEnv = undefined;
}

/**
 * Vista perezosa de la configuración. Permite `env.port` sin capturar el
 * entorno en el momento del import, lo que mantiene el arranque tolerante.
 */
export const env: EnvConfig = new Proxy({} as EnvConfig, {
  get(_target, property: string | symbol): unknown {
    throw new Error('TODO(reto): get');
  },
  ownKeys(): (string | symbol)[] {
    return Reflect.ownKeys(getEnv());
  },
  getOwnPropertyDescriptor(): PropertyDescriptor {
    return { enumerable: true, configurable: true };
  },
});

export default env;