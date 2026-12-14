# Implementación de CRUD de órdenes en DynamoDB

El sistema de gestión de órdenes requiere la implementación de operaciones CRUD sobre una tabla DynamoDB. Las órdenes son gestionadas por un API REST que debe ser capaz de crear, leer, actualizar y eliminar órdenes. Cada orden tiene un identificador único, un estado, una fecha de creación y una fecha de modificación. El sistema debe manejar correctamente los casos borde, como órdenes duplicadas o inexistentes, y proporcionar respuestas claras y consistentes en estos escenarios.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | CRUD de ordenes sobre DynamoDB |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 12 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y ejecutar el comando de verificación antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm · Terraform 1.5+.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y ejecuta `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` en la raíz del repositorio.
- Si el comando falla, revisa el mensaje: puede deberse a bloques de práctica (`TODO(reto)`) todavía vacíos; el resto del repositorio no debería romperlo.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** Ejecuta `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q`; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar código.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración inicial y creación de la tabla DynamoDB

**Objetivo:** Configurar el entorno de desarrollo y crear la tabla DynamoDB para almacenar las órdenes.

**Tiempo estimado:** 2 horas

**Instrucciones:**

- Implementa OrdersTableProvisioner y DynamoDbTableAdminAdapter en app; la fase se aprueba con pruebas aisladas y no con un apply contra AWS.
- Usa orderId como clave de partición, facturación bajo demanda y el índice status-createdAt-index; verifica creación, reutilización, incompatibilidad y fallos del servicio.
- Mantén Terraform como herramienta del repositorio, sin convertir los recursos del componente infra en piezas de práctica.

**Entregable:** Aprovisionamiento reproducible de la tabla de órdenes, implementado y verificado en el componente app; la infraestructura compartida permanece únicamente como soporte.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza Terraform para gestionar la infraestructura como código.

</details>

### Fase 2: Implementación de la API REST para operaciones CRUD

**Objetivo:** Implementar las rutas y controladores necesarios para realizar operaciones CRUD sobre las órdenes en DynamoDB.

**Tiempo estimado:** 6 horas

**Instrucciones:**

- Implementa las rutas y controladores para crear, leer, actualizar y eliminar órdenes.
- Asegúrate de que la API maneje correctamente los casos borde, como órdenes duplicadas o inexistentes.

**Entregable:** API REST implementada con rutas y controladores para operaciones CRUD sobre las órdenes en DynamoDB.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza Express para crear las rutas y controladores de la API REST.

</details>

### Fase 3: Pruebas y optimización de la API REST

**Objetivo:** Realizar pruebas unitarias y de integración para asegurar la funcionalidad correcta de la API REST y optimizar su rendimiento.

**Tiempo estimado:** 4 horas

**Instrucciones:**

- Reancle la fase a la implementación de OrderListQuery y OrderErrorMapper y a sus pruebas de aceptación, además de la regresión de las piezas CRUD.
- Ejecuta las pruebas de handlers, servicios y repositorio con dobles de sus puertos; no se requiere DynamoDB ni un servidor Express real.
- Comprueba cada optimización de forma observable: límite acotado, uso de status-createdAt-index, ausencia de Scan y cursores válidos únicamente para el mismo filtro.
- Verifica que los errores conserven su semántica HTTP sin exponer trazas, nombres internos de recursos ni detalles del proveedor.

**Entregable:** API CRUD endurecida con paginación acotada, selección explícita del índice de consulta, cursores ligados a sus filtros y errores HTTP estables, acompañada de regresión automatizada.

<details>
<summary>Pistas de conocimiento</summary>

- Utiliza herramientas de testing para escribir y ejecutar las pruebas.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es una operación CRUD y cómo se implementa en una API REST?
- **paraQueSirve**: ¿Para qué sirve una tabla DynamoDB en el contexto de una API REST?
- **comoSeUsa**: ¿Cómo se usan las rutas y controladores en Express para implementar una API REST?
- **erroresComunes**: ¿Cuáles son los errores comunes al implementar una API REST y cómo se manejan?
- **queDecisionesImplica**: ¿Qué decisiones implica la optimización de una API REST?

## Criterios de Evaluacion

- Configuración correcta del entorno de desarrollo y creación de la tabla DynamoDB.
- Implementación correcta de las rutas y controladores para operaciones CRUD.
- Manejo correcto de los casos borde en la API REST.
- Realización de pruebas unitarias y de integración.
- Optimización del rendimiento de la API REST.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración inicial y creación de la tabla DynamoDB | aprovisionamiento idempotente y validación de compatibilidad | — | Una tabla ausente se crea con orderId como clave de partición, facturación bajo demanda y el índice status-createdAt-index.; Una tabla activa compatible se reutiliza sin modificaciones y una tabla incompatible se rechaza sin mutarla.; Los fallos de creación, las carreras de aprovisionamiento y el throttling se reportan sin ocultar su causa.; La creación y la convergencia al estado ACTIVE se verifican con un doble del puerto de administración, sin credenciales ni red. | `app/src/acceptance/f1.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f1 — Configuración inicial y creación de la tabla DynamoDB | adaptación de comandos DynamoDB y manejo de disponibilidad | `app/src/infrastructure/dynamodb/DynamoDbTableAdminAdapter.ts:DynamoDbTableAdminAdapter` | Una tabla ausente se crea con orderId como clave de partición, facturación bajo demanda y el índice status-createdAt-index.; Una tabla activa compatible se reutiliza sin modificaciones y una tabla incompatible se rechaza sin mutarla.; Los fallos de creación, las carreras de aprovisionamiento y el throttling se reportan sin ocultar su causa.; La creación y la convergencia al estado ACTIVE se verifican con un doble del puerto de administración, sin credenciales ni red. | `app/src/acceptance/f1.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Implementación de la API REST para operaciones CRUD | reglas de negocio y orquestación de casos de uso | `app/src/application/orders/OrderService.ts:OrderService` | La API registra POST /orders, GET /orders, GET /orders/:orderId, PATCH /orders/:orderId y DELETE /orders/:orderId.; La creación calcula el total, asigna estado PENDING y responde 201 con la ubicación de la orden; la eliminación exitosa responde 204.; Las entradas inválidas y las transiciones de estado no permitidas se rechazan sin escribir en el repositorio.; Las escrituras usan condiciones de DynamoDB y los fallos del cliente se aíslan detrás de errores de repositorio comprobables. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la API REST para operaciones CRUD | persistencia DynamoDB, expresiones condicionales y mapeo de registros | `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts:DynamoOrderRepository` | La API registra POST /orders, GET /orders, GET /orders/:orderId, PATCH /orders/:orderId y DELETE /orders/:orderId.; La creación calcula el total, asigna estado PENDING y responde 201 con la ubicación de la orden; la eliminación exitosa responde 204.; Las entradas inválidas y las transiciones de estado no permitidas se rechazan sin escribir en el repositorio.; Las escrituras usan condiciones de DynamoDB y los fallos del cliente se aíslan detrás de errores de repositorio comprobables. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la API REST para operaciones CRUD | adaptación HTTP y contrato REST con Express | — | La API registra POST /orders, GET /orders, GET /orders/:orderId, PATCH /orders/:orderId y DELETE /orders/:orderId.; La creación calcula el total, asigna estado PENDING y responde 201 con la ubicación de la orden; la eliminación exitosa responde 204.; Las entradas inválidas y las transiciones de estado no permitidas se rechazan sin escribir en el repositorio.; Las escrituras usan condiciones de DynamoDB y los fallos del cliente se aíslan detrás de errores de repositorio comprobables. | `app/src/acceptance/f2.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f3 — Pruebas y optimización de la API REST | paginación acotada, cursores seguros y selección de estrategia de consulta | — | GET /orders aplica un límite predeterminado de 20 y rechaza límites fuera de 1..100 o cursores incompatibles con el filtro.; Las consultas filtradas por estado producen criterios para status-createdAt-index y el repositorio nunca utiliza Scan.; Los errores de validación, ausencia, conflicto e indisponibilidad se traducen a respuestas HTTP seguras y estables.; La regresión de las fases f1 y f2 se ejecuta junto con los casos nuevos usando exclusivamente dobles de infraestructura. | `app/src/acceptance/f3.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |
| f3 — Pruebas y optimización de la API REST | mapeo seguro y consistente de errores a HTTP | — | GET /orders aplica un límite predeterminado de 20 y rechaza límites fuera de 1..100 o cursores incompatibles con el filtro.; Las consultas filtradas por estado producen criterios para status-createdAt-index y el repositorio nunca utiliza Scan.; Los errores de validación, ausencia, conflicto e indisponibilidad se traducen a respuestas HTTP seguras y estables.; La regresión de las fases f1 y f2 se ejecuta junto con los casos nuevos usando exclusivamente dobles de infraestructura. | `app/src/acceptance/f3.test.ts` | `cd app && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `app` | `app/` | practice, chapter | server | Node | Express, DynamoDB |
| `infra` | `infra/` | support | infra | Terraform (AWS) | Terraform |
| `infra-local` | (raiz) | support | infra | Compose local | DynamoDB |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate` — componente `infra` (support).
3. `cd app && npm install --no-audit --no-fund && npm run build` — componente `app` (practice, chapter).

### Contratos entre componentes

- `app` expone http (api: http://localhost:3000):
  - `POST /orders`
  - `GET /orders`
  - `GET /orders/{orderId}`
  - `PUT /orders/{orderId}`
  - `DELETE /orders/{orderId}`
  - `GET /health`

## Verificacion

Ejecuta este comando; debe terminar sin errores. Si falla, revisa el mensaje antes de tocar codigo:

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
