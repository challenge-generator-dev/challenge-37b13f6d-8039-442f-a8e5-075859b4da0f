# El proveedor con alias permite ejecutar el mismo módulo contra AWS o contra
# un emulador local sin cambiar el código de la tabla. En AWS se conserva la
# cadena estándar de credenciales: variables de entorno, perfil compartido o rol.

locals {
  use_custom_endpoint = var.dynamodb_endpoint != ""
  service_endpoint    = local.use_custom_endpoint ? var.dynamodb_endpoint : null

  module_tags = merge(
    {
      Project     = var.project_name
      Environment = var.environment
      Component   = "orders-table"
      ManagedBy   = "terraform"
    },
    var.tags
  )
}

provider "aws" {
  alias  = "orders"
  region = var.aws_region

  # Un endpoint vacío deja que el provider resuelva los endpoints regionales
  # normales de AWS. Para un emulador local se usan credenciales ficticias y
  # se omiten las validaciones que requieren servicios globales de AWS.
  endpoints {
    dynamodb = local.service_endpoint
    iam      = local.service_endpoint
  }

  access_key                      = local.use_custom_endpoint ? "test" : null
  secret_key                      = local.use_custom_endpoint ? "test" : null
  skip_credentials_validation     = local.use_custom_endpoint
  skip_metadata_api_check         = local.use_custom_endpoint
  skip_requesting_account_id      = local.use_custom_endpoint
}

module "orders_table" {
  source = "./modules/orders-table"

  providers = {
    aws = aws.orders
  }

  table_name                     = var.table_name
  status_index_name              = var.status_index_name
  enable_point_in_time_recovery  = var.enable_point_in_time_recovery
  enable_server_side_encryption  = var.enable_server_side_encryption
  deletion_protection_enabled    = var.deletion_protection_enabled
  ttl_attribute_name             = var.ttl_attribute_name
  tags                           = local.module_tags
}