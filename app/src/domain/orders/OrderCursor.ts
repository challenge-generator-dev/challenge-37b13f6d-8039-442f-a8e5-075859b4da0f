// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { InvalidCursorError } from './errors';

/**
 * Cursor opaco y firmado para la paginación de órdenes.
 * El cliente recibe un token que incluye la huella de los filtros de la consulta
 * y una firma HMAC; nunca se expone LastEvaluatedKey directamente.
 */

export const ORDER_CURSOR_VERSION = 1 as const;
export const ORDER_CURSOR_MAX_LENGTH = 2048;

const DEFAULT_TTL_SECONDS = 900;
const MAX_TTL_SECONDS = 86400;
const MAX_LAST_KEY_ENTRIES = 8;
const MAX_LAST_KEY_NAME_LENGTH = 64;
const MAX_LAST_KEY_VALUE_LENGTH = 512;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;
const FINGERPRINT_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const STRATEGY_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

export type OrderCursorKeyValue = string | number;

export interface OrderCursorLastKey {
  [key: string]: OrderCursorKeyValue;
}

export interface OrderCursorFilters {
  status?: string;
  customerId?: string;
}

export interface OrderCursorPayload {
  version: typeof ORDER_CURSOR_VERSION;
  strategy: string;
  filterFingerprint: string;
  lastEvaluatedKey: OrderCursorLastKey;
  expiresAt: number;
}

export interface CreateOrderCursorInput {
  strategy: string;
  filters?: OrderCursorFilters;
  lastEvaluatedKey: Record<string, unknown>;
  expiresAt?: number;
  ttlSeconds?: number;
}

export interface OrderCursorCodecOptions {
  secret: string;
  ttlSeconds?: number;
  now?: () => number;
}

/** Serialización determinista: las claves se ordenan para que la firma sea estable. */
function canonicalize(value: unknown, depth = 0): string {
  if (depth > 8) {
    throw new TypeError('La estructura del cursor excede la profundidad permitida.');
  }

  if (value === null) {
    return 'null';
  }

  if (typeof value === 'string' || typeof value === 'boolean') {
    return JSON.stringify(value);
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new TypeError('El cursor contiene un número no finito.');
    }
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return '[' + value.map((entry) => canonicalize(entry, depth + 1)).join(',') + ']';
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort();

    return (
      '{' +
      keys
        .map((key) => JSON.stringify(key) + ':' + canonicalize(record[key], depth + 1))
        .join(',') +
      '}'
    );
  }

  throw new TypeError('El cursor contiene un valor no serializable.');
}

function constantTimeEquals(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left, 'utf8');
  const rightBuffer = Buffer.from(right, 'utf8');

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

function invalidCursor(message?: string): InvalidCursorError {
  return new InvalidCursorError(message);
}

export function normalizeOrderCursorLastKey(
  lastEvaluatedKey: Record<string, unknown> | null | undefined,
): OrderCursorLastKey {
  if (
    lastEvaluatedKey === null ||
    lastEvaluatedKey === undefined ||
    typeof lastEvaluatedKey !== 'object' ||
    Array.isArray(lastEvaluatedKey)
  ) {
    throw new TypeError('La clave de continuación del cursor no es válida.');
  }

  const entries = Object.entries(lastEvaluatedKey);

  if (entries.length > MAX_LAST_KEY_ENTRIES) {
    throw new TypeError('La clave de continuación contiene demasiados atributos.');
  }

  const normalized: OrderCursorLastKey = {};

  for (const [key, value] of entries) {
    if (key.length === 0 || key.length > MAX_LAST_KEY_NAME_LENGTH || FORBIDDEN_KEYS.has(key)) {
      throw new TypeError('La clave de continuación contiene un atributo inválido.');
    }

    if (typeof value === 'string') {
      if (value.length > MAX_LAST_KEY_VALUE_LENGTH) {
        throw new TypeError('La clave de continuación contiene un valor demasiado largo.');
      }
      normalized[key] = value;
      continue;
    }

    if (typeof value === 'number' && Number.isSafeInteger(value)) {
      normalized[key] = value;
      continue;
    }

    throw new TypeError('La clave de continuación solo admite textos y enteros.');
  }

  return normalized;
}

/** Huella SHA-256 de los filtros normalizados: un cursor solo sirve para la misma consulta. */
export function fingerprintOrderFilters(filters: OrderCursorFilters = {}): string {
  const normalized: Record<string, string> = {};
  const status = filters.status?.trim().toUpperCase();
  const customerId = filters.customerId?.trim();

  if (status) {
    normalized.status = status;
  }

  if (customerId) {
    normalized.customerId = customerId;
  }

  return createHash('sha256').update(canonicalize(normalized), 'utf8').digest('base64url');
}

export class OrderCursorCodec {
  private readonly secret: string;
  private readonly ttlSeconds: number;
  private readonly now: () => number;

  constructor(
    secretOrOptions: string | OrderCursorCodecOptions,
    options: number | Omit<OrderCursorCodecOptions, 'secret'> = {},
  ) {
    const resolved: OrderCursorCodecOptions =
      typeof secretOrOptions === 'string'
        ? {
            secret: secretOrOptions,
            ...(typeof options === 'number' ? { ttlSeconds: options } : options),
          }
        : secretOrOptions;

    if (
      typeof resolved.secret !== 'string' ||
      resolved.secret.length === 0 ||
      resolved.secret.length > 512
    ) {
      throw new TypeError('El secreto de firma del cursor no es válido.');
    }

    const ttlSeconds = resolved.ttlSeconds ?? DEFAULT_TTL_SECONDS;

    if (!Number.isInteger(ttlSeconds) || ttlSeconds < 1 || ttlSeconds > MAX_TTL_SECONDS) {
      throw new RangeError('La vigencia del cursor debe estar entre 1 y 86400 segundos.');
    }

    if (resolved.now !== undefined && typeof resolved.now !== 'function') {
      throw new TypeError('El reloj del codec de cursores no es válido.');
    }

    this.secret = resolved.secret;
    this.ttlSeconds = ttlSeconds;
    this.now = resolved.now ?? (() => Date.now());
  }

  create(input: CreateOrderCursorInput): string {
    throw new Error('TODO(reto): create');
  }

  encode(input: CreateOrderCursorInput): string {
    return this.create(input);
  }

  decode(token: string, expectedFilters?: OrderCursorFilters): OrderCursorPayload {
    try {
      const envelope = this.parseEnvelope(token);
      const signature = this.readSignature(envelope.signature);
      const expectedSignature = this.sign(envelope.payload);

      if (!constantTimeEquals(signature, expectedSignature)) {
        throw invalidCursor('La firma del cursor de paginación no es válida.');
      }

      const payload = this.readPayload(envelope.payload);

      if (expectedFilters !== undefined) {
        const expectedFingerprint = fingerprintOrderFilters(expectedFilters);

        if (!constantTimeEquals(payload.filterFingerprint, expectedFingerprint)) {
          throw invalidCursor('El cursor no corresponde a los filtros de la consulta.');
        }
      }

      if (payload.expiresAt <= Math.floor(this.now() / 1000)) {
        throw invalidCursor('El cursor de paginación ha expirado.');
      }

      return payload;
    } catch (error) {
      if (error instanceof InvalidCursorError) {
        throw error;
      }

      throw invalidCursor();
    }
  }

  read(token: string, expectedFilters?: OrderCursorFilters): OrderCursorPayload {
    return this.decode(token, expectedFilters);
  }

  private sign(payload: unknown): string {
    return createHmac('sha256', this.secret).update(canonicalize(payload), 'utf8').digest('base64url');
  }

  private parseEnvelope(token: string): { payload: unknown; signature: unknown } {
    if (typeof token !== 'string') {
      throw invalidCursor();
    }

    const normalizedToken = token.trim();

    if (
      normalizedToken.length === 0 ||
      normalizedToken.length > ORDER_CURSOR_MAX_LENGTH ||
      !BASE64URL_PATTERN.test(normalizedToken)
    ) {
      throw invalidCursor();
    }

    const decodedBytes = Buffer.from(normalizedToken, 'base64url');

    if (decodedBytes.length === 0 || decodedBytes.toString('base64url') !== normalizedToken) {
      throw invalidCursor();
    }

    const envelope: unknown = JSON.parse(decodedBytes.toString('utf8'));

    if (envelope === null || typeof envelope !== 'object' || Array.isArray(envelope)) {
      throw invalidCursor();
    }

    const record = envelope as Record<string, unknown>;

    if (!('payload' in record) || !('signature' in record)) {
      throw invalidCursor();
    }

    return { payload: record.payload, signature: record.signature };
  }

  private readSignature(signature: unknown): string {
    if (typeof signature !== 'string' || !BASE64URL_PATTERN.test(signature)) {
      throw invalidCursor();
    }

    const decoded = Buffer.from(signature, 'base64url');

    if (decoded.length !== 32 || decoded.toString('base64url') !== signature) {
      throw invalidCursor();
    }

    return signature;
  }

  private readPayload(payload: unknown): OrderCursorPayload {
    if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
      throw invalidCursor();
    }

    const record = payload as Record<string, unknown>;

    if (record.version !== ORDER_CURSOR_VERSION) {
      throw invalidCursor('La versión del cursor no es compatible.');
    }

    if (typeof record.strategy !== 'string' || !STRATEGY_PATTERN.test(record.strategy)) {
      throw invalidCursor();
    }

    if (
      typeof record.filterFingerprint !== 'string' ||
      !FINGERPRINT_PATTERN.test(record.filterFingerprint)
    ) {
      throw invalidCursor();
    }

    if (
      typeof record.expiresAt !== 'number' ||
      !Number.isSafeInteger(record.expiresAt) ||
      record.expiresAt <= 0
    ) {
      throw invalidCursor();
    }

    const lastEvaluatedKey = normalizeOrderCursorLastKey(
      record.lastEvaluatedKey as Record<string, unknown>,
    );

    if (Object.keys(lastEvaluatedKey).length === 0) {
      throw invalidCursor();
    }

    return {
      version: ORDER_CURSOR_VERSION,
      strategy: record.strategy,
      filterFingerprint: record.filterFingerprint,
      lastEvaluatedKey,
      expiresAt: record.expiresAt,
    };
  }
}

export {
  OrderCursorCodec as OrderCursor,
  fingerprintOrderFilters as fingerprintOrderCursorFilters,
};