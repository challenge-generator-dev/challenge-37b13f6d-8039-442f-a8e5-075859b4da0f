# Salidas del módulo: identifican la tabla creada y la política IAM de acceso.
# La raíz las reexpone para que otros componentes (API, tareas o pipelines)
# consuman nombres y ARN sin recalcularlos.

output "table_name" {
  description = "Nombre físico de la tabla de órdenes."
  value       = aws_dynamodb_table.orders.name
}

output "table_arn" {
  description = "ARN de la tabla de órdenes, útil para políticas y permisos de otros componentes."
  value       = aws_dynamodb_table.orders.arn
}

output "table_id" {
  description = "Identificador de la tabla según el provider; normalmente coincide con el nombre físico."
  value       = aws_dynamodb_table.orders.id
}

output "status_index_name" {
  description = "Nombre efectivo del GSI por estado y fecha de creación."
  value       = var.status_index_name
}

output "access_policy_arn" {
  description = "ARN de la política IAM de mínimo privilegio para el CRUD y las consultas de la tabla."
  value       = aws_iam_policy.orders_access.arn
}

output "access_policy_name" {
  description = "Nombre de la política IAM creada, para adjuntarla a roles de ejecución."
  value       = aws_iam_policy.orders_access.name
}

output "access_policy_json" {
  description = "Documento JSON de la política, expuesto para verificación y auditoría."
  value       = data.aws_iam_policy_document.orders_access.json
}