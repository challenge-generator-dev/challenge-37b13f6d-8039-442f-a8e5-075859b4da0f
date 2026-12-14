/**
 * Puerto de enrutamiento HTTP del componente de aplicación.
 *
 * Los controladores registran el contrato REST contra esta abstracción y nunca
 * contra Express. El adaptador de infraestructura traduce estos modelos
 * neutrales a los objetos req/res del framework, de modo que las rutas puedan
 * probarse sin levantar un servidor ni conocer detalles del transporte.
 */

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

/**
 * Vista mínima y neutral de una solicitud entrante.
 *
 * Todos los campos son opcionales porque la normalización fina (tipos de query,
 * parámetros repetidos, encabezados) pertenece al adaptador HTTP.
 */
export interface HttpRequest {
  readonly body?: unknown;
  readonly params?: Record<string, string | undefined>;
  readonly query?: Record<string, unknown>;
  readonly headers?: Record<string, string | string[] | undefined>;
  readonly method?: string;
  readonly path?: string;
}

/**
 * Vista mínima y neutral de una respuesta saliente.
 *
 * Los métodos reproducen el estilo del framework pero permanecen opcionales:
 * el controlador puede apoyarse en helpers que verifican su disponibilidad y
 * así funcionar tanto con Express como con dobles de prueba en memoria.
 */
export interface HttpResponse {
  statusCode?: number;
  body?: unknown;
  headers?: Record<string, string>;
  status?(code: number): unknown;
  json?(payload: unknown): unknown;
  send?(payload?: unknown): unknown;
  end?(): unknown;
  set?(field: string, value: string): unknown;
  header?(field: string, value: string): unknown;
  setHeader?(field: string, value: string): unknown;
}

export type HttpRouteHandler = (
  req: HttpRequest,
  res: HttpResponse
) => Promise<void> | void;

export type RouteHandler = HttpRouteHandler;

/**
 * Contrato que el adaptador HTTP debe implementar para exponer las rutas del
 * componente. Cada método registra un handler para un verbo y una ruta.
 */
export interface HttpRouter {
  get(path: string, handler: HttpRouteHandler): void;
  post(path: string, handler: HttpRouteHandler): void;
  put(path: string, handler: HttpRouteHandler): void;
  patch(path: string, handler: HttpRouteHandler): void;
  delete(path: string, handler: HttpRouteHandler): void;
}