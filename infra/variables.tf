# Variables de entrada de la raíz de infraestructura.
# Los valores concretos por ambiente viven en environments/dev/terraform.tfvars;
# este archivo solo define el contrato, los valores por defecto y sus validaciones.

variable "project_name" {
  description = "Nombre corto del proyecto, usado para etiquetar los recursos y componer nombres cuando aplica."
  type        = string
  default     = "orders-crud"

  validation {
    condition     = can(regex("^[a-z0-9-]{3,32}$", var.project_name))
    error_message = "project_name debe tener entre 3 y 32 caracteres, solo minúsculas, dígitos y guiones."
  }
}

variable "environment" {
  description = "Ambiente de despliegue. Restringe los valores para evitar nombres de tabla o etiquetas inconsistentes."
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment debe ser uno de: dev, staging, prod."
  }
}

variable "aws_region" {
  description = "Región AWS de referencia para el despliegue. El provider fija actualmente us-east-1 en providers.tf."
  type        = string
  default     = "us-east-1"

  validation {
    condition     = can(regex("^[a-z]{2}(-gov)?-[a-z]+-[0-9]$", var.aws_region))
    error_message = "aws_region debe tener el formato de una región AWS válida, por ejemplo us-east-1."
  }
}

variable "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes. Se inyecta al módulo; nunca se hardcodea."
  type        = string
  default     = "orders"

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,100}$", var.table_name))
    error_message = "table_name debe tener entre 3 y 100 caracteres y solo puede contener letras, dígitos, guion, guion bajo y punto."
  }
}

variable "status_index_name" {
  description = "Nombre del índice secundario global que permite consultar órdenes por estado ordenadas por fecha de creación."
  type        = string
  default     = "status-createdAt-index"

  validation {
    condition     = can(regex("^[a-zA-Z0-9_.-]{3,100}$", var.status_index_name))
    error_message = "status_index_name debe tener entre 3 y 100 caracteres y solo puede contener letras, dígitos, guion, guion bajo y punto."
  }
}

variable "dynamodb_endpoint" {
  description = "Endpoint alternativo para DynamoDB local o un emulador compatible. Vacío usa el endpoint estándar de AWS."
  type        = string
  default     = ""

  validation {
    condition     = var.dynamodb_endpoint == "" || can(regex("^https?://", var.dynamodb_endpoint))
    error_message = "dynamodb_endpoint debe ser una URL que empiece por http:// o https://, o una cadena vacía para AWS real."
  }
}

variable "enable_point_in_time_recovery" {
  description = "Activa la recuperación a un punto en el tiempo de la tabla. Recomendado en ambientes con datos reales."
  type        = bool
  default     = true
}

variable "enable_server_side_encryption" {
  description = "Declara el cifrado en reposo administrado por DynamoDB para la tabla."
  type        = bool
  default     = true
}

variable "deletion_protection_enabled" {
  description = "Impide el borrado accidental de la tabla desde la API de AWS. Se mantiene desactivado en dev para facilitar la limpieza."
  type        = bool
  default     = false
}

variable "ttl_attribute_name" {
  description = "Nombre del atributo numérico de expiración TTL. Cadena vacía desactiva el TTL en la tabla."
  type        = string
  default     = ""

  validation {
    condition     = var.ttl_attribute_name == "" || can(regex("^[a-zA-Z0-9_.-]{1,255}$", var.ttl_attribute_name))
    error_message = "ttl_attribute_name debe estar vacío o ser un nombre de atributo válido de DynamoDB."
  }
}

variable "tags" {
  description = "Etiquetas adicionales que se propagan a la tabla y a la política IAM del módulo."
  type        = map(string)
  default     = {}
}