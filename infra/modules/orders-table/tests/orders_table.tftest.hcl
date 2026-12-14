# Ejecutar desde modules/orders-table con: terraform test
# El provider se simula para validar configuración y salidas sin credenciales,
# sin red y sin crear recursos facturables en AWS.

mock_provider "aws" {
  mock_resource "aws_dynamodb_table" {
    defaults = {
      id  = "orders-test"
      arn = "arn:aws:dynamodb:us-east-1:123456789012:table/orders-test"
    }
  }

  mock_resource "aws_iam_policy" {
    defaults = {
      id   = "orders-test-access"
      name = "orders-test-access"
      arn  = "arn:aws:iam::123456789012:policy/orders-test-access"
    }
  }

  mock_data "aws_iam_policy_document" {
    defaults = {
      json = "{\"Version\":\"2012-10-17\",\"Statement\":[]}"
    }
  }
}

variables {
  table_name                     = "orders-test"
  status_index_name              = "status-createdAt-index"
  enable_point_in_time_recovery  = true
  enable_server_side_encryption  = true
  deletion_protection_enabled    = false
  ttl_attribute_name             = "expiresAt"

  tags = {
    Environment = "test"
    Owner       = "orders-team"
  }
}

run "table_matches_orders_contract" {
  command = apply

  assert {
    condition     = output.table_name == "orders-test"
    error_message = "El módulo debe conservar el nombre de tabla recibido por variable."
  }

  assert {
    condition     = output.table_id == "orders-test"
    error_message = "La salida table_id debe exponer el identificador de la tabla."
  }

  assert {
    condition     = output.table_arn == "arn:aws:dynamodb:us-east-1:123456789012:table/orders-test"
    error_message = "La salida table_arn debe provenir de la tabla administrada por el módulo."
  }

  assert {
    condition     = output.status_index_name == "status-createdAt-index"
    error_message = "El módulo debe exponer el nombre configurado para el índice de estado."
  }

  assert {
    condition     = aws_dynamodb_table.orders.hash_key == "orderId"
    error_message = "La clave de partición de las órdenes debe ser orderId."
  }

  assert {
    condition     = aws_dynamodb_table.orders.billing_mode == "PAY_PER_REQUEST"
    error_message = "La tabla debe usar facturación bajo demanda."
  }

  assert {
    condition = alltrue([
      for expected in [
        { name = "orderId", type = "S" },
        { name = "status", type = "S" },
        { name = "createdAt", type = "S" }
      ] :
      length([
        for attribute in aws_dynamodb_table.orders.attribute :
        attribute if attribute.name == expected.name && attribute.type == expected.type
      ]) == 1
    ])
    error_message = "La tabla debe declarar orderId, status y createdAt como atributos de tipo String."
  }

  assert {
    condition = anytrue([
      for index in aws_dynamodb_table.orders.global_secondary_index :
      index.name == "status-createdAt-index" &&
      index.hash_key == "status" &&
      index.range_key == "createdAt" &&
      index.projection_type == "ALL"
    ])
    error_message = "El GSI debe consultar por status y createdAt, con proyección completa."
  }

  assert {
    condition     = one(aws_dynamodb_table.orders.point_in_time_recovery).enabled
    error_message = "La recuperación a un punto en el tiempo debe quedar habilitada."
  }

  assert {
    condition     = one(aws_dynamodb_table.orders.server_side_encryption).enabled
    error_message = "El cifrado del lado del servidor debe quedar habilitado."
  }

  assert {
    condition = (
      one(aws_dynamodb_table.orders.ttl).enabled &&
      one(aws_dynamodb_table.orders.ttl).attribute_name == "expiresAt"
    )
    error_message = "El TTL debe usar el atributo expiresAt cuando se configura."
  }

  assert {
    condition     = aws_dynamodb_table.orders.tags["Environment"] == "test"
    error_message = "Las etiquetas recibidas deben propagarse a la tabla."
  }

  assert {
    condition     = output.access_policy_arn == "arn:aws:iam::123456789012:policy/orders-test-access"
    error_message = "La salida access_policy_arn debe identificar la política IAM creada."
  }

  assert {
    condition     = output.access_policy_name == "orders-test-access"
    error_message = "La salida access_policy_name debe identificar la política IAM creada."
  }

  assert {
    condition     = output.access_policy_json != ""
    error_message = "El documento de la política debe estar disponible para auditoría."
  }
}

run "names_and_protection_are_variable_driven" {
  command = apply

  variables {
    table_name                    = "orders-qa"
    status_index_name             = "orders-by-status"
    deletion_protection_enabled   = true
    enable_point_in_time_recovery = false
    enable_server_side_encryption = false
    ttl_attribute_name            = ""
  }

  assert {
    condition     = output.table_name == "orders-qa"
    error_message = "El nombre físico no debe estar hardcodeado en el módulo."
  }

  assert {
    condition     = output.status_index_name == "orders-by-status"
    error_message = "El nombre del índice no debe estar hardcodeado en el módulo."
  }

  assert {
    condition     = aws_dynamodb_table.orders.deletion_protection_enabled
    error_message = "La protección contra borrado debe respetar la variable de entrada."
  }
}

run "invalid_table_name_is_rejected" {
  command = plan

  variables {
    table_name = "x"
  }

  expect_failures = [
    var.table_name
  ]
}

run "invalid_status_index_name_is_rejected" {
  command = plan

  variables {
    status_index_name = "indice con espacios"
  }

  expect_failures = [
    var.status_index_name
  ]
}