// src/application/http/OrderErrorHttpMapper.ts
import { ErrorResponse } from '../../domain/orders/errors';

/**
 * Modelo de error seguro que puede salir hacia el cliente.
 *
 * Nunca contiene mensajes del SDK, nombres de tablas, trazas ni claves: solo la
 * forma pública acordada para error.code, error.message, error.details y
 * error.retryable.
 */
export type SafeErrorResponse = ErrorResponse;

/**
 * Respuesta HTTP de error ya traducida, lista para que el adaptador la escriba.
 *
 * Se admiten los nombres de estado más habituales del ecosistema para que el
 * adaptador concreto pueda devolver la forma que le resulte natural; el
 * controlador normaliza el resultado antes de escribir la respuesta.
 */
export interface HttpErrorResponse {
  body: SafeErrorResponse;
  status?: number;
  statusCode?: number;
  httpStatus?: number;
  payload?: SafeErrorResponse;
  error?: SafeErrorResponse;
  headers?: Record<string, string>;
}

/**
 * Resultado de traducir un fallo de aplicación a una respuesta HTTP.
 * Alias histórico de HttpErrorResponse, conservado para los consumidores
 * que ya importan este nombre.
 */
export type HttpErrorMapping = HttpErrorResponse;

export type MappedHttpError = HttpErrorResponse;

/**
 * Puerto de traducción de errores de aplicación a respuestas HTTP.
 *
 * La implementación concreta vive en infraestructura y decide el código HTTP,
 * la forma del cuerpo y los encabezados adicionales. El puerto recibe
 * `unknown` porque cualquier excepción puede escapar de un caso de uso o de un
 * adaptador, incluidos errores que no son del dominio.
 */
export interface OrderErrorHttpMapper {
  map(error: unknown): HttpErrorResponse;
}