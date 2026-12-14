# Contrato de entradas del módulo orders-table.
# El módulo no conoce el ambiente ni el proyecto: recibe nombres ya resueltos
# y una bolsa de etiquetas, de modo que pueda reutilizarse sin cambios.

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes."
  type        = string

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,100}$", var.table_name))
    error_message = "table_name debe tener entre 3 y 100 caracteres y solo letras, dígitos, guion, guion bajo y punto."
  }
}

variable "status_index_name" {
  description = "Nombre del GSI que proyecta todas las órdenes por estado y fecha de creación."
  type        = string

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,100}$", var.status_index_name))
    error_message = "status_index_name debe tener entre 3 y 100 caracteres y solo letras, dígitos, guion, guion bajo y punto."
  }
}

variable "enable_point_in_time_recovery" {
  description = "Activa PITR para restaurar la tabla a cualquier segundo dentro de la ventana de retención."
  type        = bool
  default     = true
}

variable "enable_server_side_encryption" {
  description = "Declara el cifrado en reposo de la tabla con claves administradas por DynamoDB."
  type        = bool
  default     = true
}

variable "deletion_protection_enabled" {
  description = "Protege la tabla contra operaciones de borrado a nivel de API. Desactivar solo en ambientes efímeros."
  type        = bool
  default     = false
}

variable "ttl_attribute_name" {
  description = "Atributo numérico que DynamoDB usa para expirar ítems automáticamente. Vacío desactiva TTL."
  type        = string
  default     = ""

  validation {
    condition     = var.ttl_attribute_name == "" || can(regex("^[a-zA-Z0-9_.-]{1,255}$", var.ttl_attribute_name))
    error_message = "ttl_attribute_name debe estar vacío o ser un nombre de atributo válido de DynamoDB."
  }
}

variable "tags" {
  description = "Etiquetas aplicadas a la tabla y a la política IAM asociada."
  type        = map(string)
  default     = {}
}