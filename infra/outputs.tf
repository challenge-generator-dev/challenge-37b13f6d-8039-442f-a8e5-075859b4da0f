# Estas salidas forman el contrato de infraestructura para los componentes que
# necesiten conectar la API o sus roles de ejecución con la tabla de órdenes.

output "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes."
  value       = module.orders_table.table_name
}

output "table_arn" {
  description = "ARN de la tabla, útil para permisos, observabilidad e integraciones."
  value       = module.orders_table.table_arn
}

output "table_id" {
  description = "Identificador asignado por AWS a la tabla de órdenes."
  value       = module.orders_table.table_id
}

output "status_index_name" {
  description = "Nombre del índice que permite consultar órdenes por estado y fecha."
  value       = module.orders_table.status_index_name
}

output "access_policy_arn" {
  description = "ARN de la política IAM de acceso acotado a la tabla y su índice."
  value       = module.orders_table.access_policy_arn
}

output "access_policy_name" {
  description = "Nombre de la política IAM que puede adjuntarse a un rol de ejecución."
  value       = module.orders_table.access_policy_name
}