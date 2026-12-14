# Política IAM de mínimo privilegio para el CRUD de órdenes.
# Se limita a acciones de datos sobre la tabla y su índice, sin recursos
# comodín ni acciones administrativas como CreateTable o DeleteTable.

data "aws_iam_policy_document" "orders_access" {
  statement {
    sid = "OrdersTableItemCrud"

    actions = [
      "dynamodb:GetItem",
      "dynamodb:PutItem",
      "dynamodb:UpdateItem",
      "dynamodb:DeleteItem",
      "dynamodb:BatchGetItem",
      "dynamodb:BatchWriteItem",
      "dynamodb:DescribeTable",
    ]

    resources = [
      aws_dynamodb_table.orders.arn,
    ]
  }

  statement {
    sid = "OrdersQueryByPartitionAndStatusIndex"

    actions = [
      "dynamodb:Query",
    ]

    resources = [
      aws_dynamodb_table.orders.arn,
      "${aws_dynamodb_table.orders.arn}/index/${var.status_index_name}",
    ]
  }
}

resource "aws_iam_policy" "orders_access" {
  name        = "${var.table_name}-access"
  description = "Acceso de lectura y escritura a la tabla de órdenes y consulta de su índice por estado."
  policy      = data.aws_iam_policy_document.orders_access.json

  tags = merge(
    {
      ManagedBy = "terraform"
      Component = "orders-table"
    },
    var.tags
  )
}