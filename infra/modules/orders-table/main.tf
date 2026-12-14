# Tabla DynamoDB de órdenes.
# Modelo de claves:
#   - orderId: clave de partición, identifica de forma única cada orden.
#   - status + createdAt en el GSI: permite listar órdenes por estado en orden cronológico.
# createdAt se persiste como cadena ISO 8601 UTC, por lo que el orden lexicográfico
# del rango coincide con el orden temporal.

resource "aws_dynamodb_table" "orders" {
  name         = var.table_name
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "orderId"

  attribute {
    name = "orderId"
    type = "S"
  }

  attribute {
    name = "status"
    type = "S"
  }

  attribute {
    name = "createdAt"
    type = "S"
  }

  global_secondary_index {
    name            = var.status_index_name
    hash_key        = "status"
    range_key       = "createdAt"
    projection_type = "ALL"
  }

  point_in_time_recovery {
    enabled = var.enable_point_in_time_recovery
  }

  server_side_encryption {
    enabled = var.enable_server_side_encryption
  }

  deletion_protection_enabled = var.deletion_protection_enabled

  dynamic "ttl" {
    for_each = var.ttl_attribute_name == "" ? [] : [var.ttl_attribute_name]

    content {
      attribute_name = ttl.value
      enabled        = true
    }
  }

  tags = merge(
    {
      Name      = var.table_name
      ManagedBy = "terraform"
      Component = "orders-table"
    },
    var.tags
  )
}