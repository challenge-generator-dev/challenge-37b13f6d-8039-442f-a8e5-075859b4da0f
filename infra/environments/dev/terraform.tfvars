# Valores del entorno de desarrollo para la composición raíz.
# Uso:
#   terraform plan  -var-file=environments/dev/terraform.tfvars
#   terraform apply -var-file=environments/dev/terraform.tfvars
#
# Las credenciales no se declaran aquí: se resuelven mediante variables de
# entorno, AWS_PROFILE, SSO o el rol asignado al proceso de ejecución.

project_name = "orders-crud"
environment  = "dev"
aws_region   = "us-east-1"

# Nombre base de la tabla. La composición raíz puede añadir el prefijo del
# proyecto y del entorno; el nombre efectivo se consulta con:
#   terraform output table_name
table_name        = "orders"
status_index_name = "status-createdAt-index"

# Cadena vacía utiliza los endpoints estándar de AWS. Un emulador local solo
# debe configurarse cuando el provider de la composición tenga ese override.
dynamodb_endpoint = ""

# Se mantiene la protección de datos también en desarrollo. El borrado de la
# tabla queda permitido únicamente para facilitar la limpieza del entorno.
enable_point_in_time_recovery = true
enable_server_side_encryption = true
deletion_protection_enabled   = false

# Sin TTL: las órdenes de desarrollo no expiran automáticamente.
ttl_attribute_name = ""

tags = {
  Project     = "orders-crud"
  Environment = "dev"
  ManagedBy   = "Terraform"
  Owner       = "platform-team"
  CostCenter  = "engineering"
}