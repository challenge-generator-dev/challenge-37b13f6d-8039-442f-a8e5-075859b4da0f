/**
 * Puerto de salida para administrar la tabla de órdenes.
 *
 * La capa de aplicación depende de esta abstracción y no del cliente de
 * DynamoDB. El adaptador de infraestructura es responsable de traducir el
 * esquema neutral a comandos del SDK y de convertir los fallos del proveedor
 * en errores de infraestructura con causa.
 */

import type { OrdersTableSchema } from './OrdersTableSchema';
import type { TableDescription } from './TableDescription';

/**
 * Contrato mínimo de aprovisionamiento requerido por el caso de uso:
 * describir la tabla actual, crearla cuando no existe y esperar a que quede
 * disponible antes de dar por terminado el proceso.
 */
export interface DynamoDbTableAdmin {
  /**
   * Obtiene una fotografía neutral de la tabla. Debe devolver exists=false
   * cuando la tabla no existe en lugar de propagar un error de "no encontrada".
   */
  describe(): Promise<TableDescription>;

  /**
   * Crea la tabla a partir del esquema compartido. La implementación debe
   * tolerar la carrera en la que otro proceso la crea concurrentemente.
   */
  create(schema: OrdersTableSchema): Promise<void>;

  /**
   * Espera hasta que la tabla alcance el estado ACTIVE o se agote la política
   * de espera. Devuelve la última descripción observada.
   */
  waitUntilActive(): Promise<TableDescription>;
}

/** Alias que expresan el rol del puerto dentro de la arquitectura hexagonal. */
export type OrdersTableAdmin = DynamoDbTableAdmin;
export type OrdersTableAdminPort = DynamoDbTableAdmin;
export type TableAdminPort = DynamoDbTableAdmin;