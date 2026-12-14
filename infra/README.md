# Infraestructura de la tabla de órdenes

Esta composición de Terraform aprovisiona la tabla DynamoDB utilizada por el CRUD de órdenes y la política IAM de acceso asociada. La implementación se delega en un módulo reutilizable para separar el contrato de entradas, los recursos y las salidas de los valores propios de cada entorno.

La tabla utiliza orderId como clave de partición, capacidad bajo demanda y un índice secundario global llamado, por defecto, status-createdAt-index. El índice permite consultar órdenes por estado y ordenarlas por createdAt. Las fechas se almacenan como cadenas ISO 8601 en UTC para que el orden lexicográfico coincida con el orden cronológico.

## Recursos y responsabilidades

- La raíz resuelve los valores del entorno, las etiquetas comunes y la composición del módulo.
- El módulo modules/orders-table crea la tabla, sus índices, el cifrado, la recuperación a un punto en el tiempo y la política IAM.
- La política limita las acciones al ARN de la tabla y a su índice; no concede permisos administrativos ni acceso a recursos ajenos.
- Las pruebas del módulo se encuentran en modules/orders-table/tests/orders_table.tftest.hcl.
- El archivo environments/dev/terraform.tfvars contiene una configuración de desarrollo lista para usar.
- El archivo terraform.tfvars.example documenta todos los valores aceptados sin incluir secretos.

## Requisitos

Se requiere Terraform 1.11, compatible con la restricción del proyecto, y el provider hashicorp/aws 5.100.0. Antes de ejecutar comandos que accedan a AWS se deben configurar credenciales mediante variables de entorno, AWS_PROFILE, AWS SSO o un rol de IAM. Ningún archivo tfvars debe contener claves privadas ni tokens.

El provider incluido utiliza la región us-east-1. El estado debe tratarse como información sensible: para trabajo en equipo se recomienda un backend remoto cifrado, con bloqueo y separación de estado por entorno.

## Configuración disponible

| Variable | Finalidad |
| --- | --- |
| project_name | Identifica el sistema y participa en el nombrado y etiquetado. |
| environment | Identifica el entorno desplegado, por ejemplo dev o prod. |
| aws_region | Región de referencia para la configuración. |
| table_name | Nombre base de la tabla de órdenes. |
| status_index_name | Nombre del GSI por estado y fecha de creación. |
| dynamodb_endpoint | Endpoint alternativo para un emulador cuando la composición del provider lo habilita; vacío para AWS. |
| enable_point_in_time_recovery | Activa la recuperación a un punto en el tiempo. |
| enable_server_side_encryption | Activa el cifrado en reposo administrado por DynamoDB. |
| deletion_protection_enabled | Impide eliminar la tabla mediante la API mientras esté activa. |
| ttl_attribute_name | Atributo numérico usado por TTL; vacío lo desactiva. |
| tags | Etiquetas adicionales aplicadas a los recursos compatibles. |

Los nombres de tabla e índice admiten letras, dígitos, punto, guion y guion bajo, con una longitud de entre 3 y 100 caracteres. El archivo de desarrollo conserva el nombre base orders y desactiva únicamente la protección contra borrado para facilitar la limpieza del entorno.

## Validación y ejecución

Los comandos se ejecutan desde el directorio que contiene versions.tf y providers.tf. Primero se inicializan los providers y después se comprueban formato, validez y pruebas:

    terraform init
    terraform fmt -recursive -check
    terraform validate
    terraform test -var-file=environments/dev/terraform.tfvars

Para revisar y aplicar los cambios de desarrollo:

    terraform plan -var-file=environments/dev/terraform.tfvars -out=tfplan
    terraform apply tfplan

El plan debe revisarse antes de aplicar. En particular, se deben comprobar el nombre efectivo de la tabla, la región, las acciones IAM y cualquier operación de reemplazo. Para consultar los resultados:

    terraform output

La destrucción de un entorno de desarrollo se solicita con el mismo archivo de variables:

    terraform destroy -var-file=environments/dev/terraform.tfvars

En producción no se debe ejecutar una destrucción sin una revisión operativa y una copia de seguridad verificada.

## Configuración por entorno

Cada entorno debe tener su propio archivo tfvars y su propio estado. Un entorno de producción debe conservar project_name, utilizar environment = "prod", activar point-in-time recovery, cifrado y deletion_protection_enabled, y añadir etiquetas de propietario y centro de costos. También debe evitarse compartir una tabla entre entornos que requieran ciclos de vida o permisos independientes.

La promoción entre entornos no consiste en copiar estado: se ejecuta el mismo código con valores diferentes y se revisa el plan correspondiente. Los secretos de la aplicación no forman parte de esta composición.

## Salidas para consumidores

La composición expone, a través del módulo, las siguientes salidas para API, pipelines y herramientas operativas:

| Salida | Contenido |
| --- | --- |
| table_name | Nombre físico efectivo de la tabla. |
| table_arn | ARN utilizado para permisos y observabilidad. |
| table_id | Identificador reportado por el provider. |
| status_index_name | Nombre efectivo del índice por estado y fecha. |
| access_policy_arn | ARN de la política de mínimo privilegio. |
| access_policy_name | Nombre de la política para adjuntarla a roles de ejecución. |
| access_policy_json | Documento IAM para auditoría y verificaciones automatizadas. |

Los consumidores deben obtener estos valores desde Terraform o desde la configuración desplegada, en lugar de reconstruir nombres o ARN manualmente.

## Criterios de aceptación

La infraestructura está lista cuando el formato no presenta diferencias, la validación termina correctamente y las pruebas de Terraform pasan. Además, el plan debe mostrar una tabla con clave orderId, facturación PAY_PER_REQUEST, el GSI status-createdAt-index y una política limitada a la tabla y su índice. Cualquier cambio que amplíe permisos, desactive cifrado o elimine protección de datos en producción requiere una justificación explícita.