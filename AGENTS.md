# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de CRUD de órdenes en DynamoDB**.

| | |
|---|---|
| Tema | CRUD de ordenes sobre DynamoDB |
| Nivel | advanced-l2 |
| Chapter | Backend |
| Especialidad | Node |
| Stack | TypeScript / Express 4.21 |
| Patron arquitectonico | Arquitectura hexagonal ligera con dominio y casos de uso independientes de Express y DynamoDB, puertos de entrada y salida, adaptadores HTTP y DynamoDB, y composición de dependencias en el arranque |
| Tiempo estimado | 12 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`
- `Express como framework (vinculante: no mezcles otro framework del mismo ecosistema)`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @aws-sdk/client-dynamodb 3.1189.0
- @aws-sdk/lib-dynamodb 3.1189.0
- @types/supertest 7.2.1
- express 4.22.3
- tsx 4.23.16
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración inicial y creación de la tabla DynamoDB**: Aprovisionamiento reproducible de la tabla de órdenes, implementado y verificado en el componente app; la infraestructura compartida permanece únicamente como soporte.
- **Fase 2 — Implementación de la API REST para operaciones CRUD**: API REST implementada con rutas y controladores para operaciones CRUD sobre las órdenes en DynamoDB.
- **Fase 3 — Pruebas y optimización de la API REST**: API CRUD endurecida con paginación acotada, selección explícita del índice de consulta, cursores ligados a sus filtros y errores HTTP estables, acompañada de regresión automatizada.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `app/src/infrastructure/dynamodb/DynamoDbTableAdminAdapter.ts` — La pieza p2 (adaptación de comandos DynamoDB y manejo de disponibilidad, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/application/orders/OrderService.ts` — La pieza p3 (reglas de negocio y orquestación de casos de uso, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts` — La pieza p4 (persistencia DynamoDB, expresiones condicionales y mapeo de registros, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/application/orders/OrderListQuery.ts` — La pieza p6 (paginación acotada, cursores seguros y selección de estrategia de consulta, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `app/src/domain/orders/OrderCursor.ts` — absorbida: fuga de la pieza p2
- [ ] `app/src/testing/InMemoryOrderRepository.ts` — absorbida: fuga de la pieza p2
- [ ] `app/src/domain/orders/Order.ts` — absorbida: fuga de la pieza p3
- [ ] `app/src/infrastructure/http/ExpressHttpRouter.ts` — absorbida: fuga de la pieza p3
- [ ] `app/src/config/env.ts` — absorbida: fuga de la pieza p3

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

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Lo que falta y tenes que completar

Referencias no verificadas para: .hcl. El analisis estatico no cubre esos lenguajes: que no se haya listado nada NO garantiza que no haya referencias colgando. Corre el comando de verificacion para encontrarlas.

### 1. Referencias colgando (21)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `app/src/infrastructure/http/OrdersController.ts` — `ResponseLike.status`
      Se invoca `status` sobre `ResponseLike`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/OrdersController.ts` — `ResponseLike.json`
      Se invoca `json` sobre `ResponseLike`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/OrdersController.ts` — `ResponseLike.set`
      Se invoca `set` sobre `ResponseLike`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/OrdersController.ts` — `ResponseLike.header`
      Se invoca `header` sobre `ResponseLike`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/OrdersController.ts` — `ResponseLike.setHeader`
      Se invoca `setHeader` sobre `ResponseLike`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/OrdersController.ts` — `Orders.set`
      Se invoca `set` sobre `Orders`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/OrdersController.ts` — `Orders.get`
      Se invoca `get` sobre `Orders`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/OrdersController.ts` — `Orders.delete`
      Se invoca `delete` sobre `Orders`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.setHeader`
      Se invoca `setHeader` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.removeHeader`
      Se invoca `removeHeader` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.redirect`
      Se invoca `redirect` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/ExpressHttpRouter.ts` — `ExpressMethod.trim`
      Se invoca `trim` sobre `ExpressMethod`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Application.listen`
      Se invoca `listen` sobre `Application`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.end`
      Se invoca `end` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.send`
      Se invoca `send` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.json`
      Se invoca `json` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/testing/InMemoryOrderRepository.ts` — `InMemoryCursor.trim`
      Se invoca `trim` sobre `InMemoryCursor`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/app.ts` — `Response.setHeader`
      Se invoca `setHeader` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/app.ts` — `Response.status`
      Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `app/src/acceptance/f2.test.ts` — `Server.address`
      Se invoca `address` sobre `Server`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (46)

- `app/package.json`
- `app/tsconfig.json`
- `app/src/domain/orders/Order.ts`
- `app/src/domain/orders/errors.ts`
- `app/src/domain/orders/OrderRepository.ts`
- `app/src/domain/orders/Orders.ts`
- `app/src/domain/orders/OrderListQueryPolicy.ts`
- `app/src/domain/orders/OrderCursor.ts`
- `app/src/application/provisioning/OrdersTableProvisioner.ts`
- `app/src/infrastructure/dynamodb/DynamoDbTableAdminAdapter.ts`
- `app/src/application/orders/OrderService.ts`
- `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts`
- `app/src/infrastructure/http/OrdersController.ts`
- `app/src/acceptance/f1.test.ts`
- `app/src/domain/provisioning/OrdersTableSchema.ts`
- `app/src/domain/provisioning/TableDescription.ts`
- `app/src/domain/provisioning/DynamoDbTableAdmin.ts`
- `app/src/application/http/HttpRouter.ts`
- `app/src/application/http/OrderErrorHttpMapper.ts`
- `app/src/infrastructure/http/OrderErrorMapper.ts`
- `app/src/infrastructure/http/ExpressHttpRouter.ts`
- `app/src/config/env.ts`
- `app/src/infrastructure/dynamodb/dynamoDbClients.ts`
- `app/src/testing/InMemoryOrderRepository.ts`
- `app/src/application/orders/OrderListQuery.ts`
- `app/src/app.ts`
- `app/src/server.ts`
- `app/src/main.ts`
- `app/src/acceptance/f2.test.ts`
- `app/src/acceptance/f3.test.ts`
- `infra/versions.tf`
- `infra/providers.tf`
- `infra/variables.tf`
- `infra/modules/orders-table/main.tf`
- `infra/modules/orders-table/variables.tf`
- `infra/modules/orders-table/outputs.tf`
- `infra/modules/orders-table/iam.tf`
- `infra/environments/dev/terraform.tfvars`
- `infra/terraform.tfvars.example`
- `infra/README.md`
- `infra/main.tf`
- `infra/outputs.tf`
- `infra/modules/orders-table/tests/orders_table.tftest.hcl`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/dynamodb/create-tables.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `app` (presente)
- `app/src` (presente)
- `app/src/config` (presente)
- `app/src/domain/orders` (presente)
- `app/src/domain/provisioning` (presente)
- `app/src/application/http` (presente)
- `app/src/application/orders` (presente)
- `app/src/application/provisioning` (presente)
- `app/src/infrastructure/dynamodb` (presente)
- `app/src/infrastructure/http` (presente)
- `app/src/scripts` (ausente)
- `app/src/testing` (presente)
- `app/src/__tests__` (ausente)
- `infra` (presente)
- `infra/modules` (presente)
- `infra/modules/orders-table` (presente)

## Verificacion

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **Arquitectura hexagonal ligera con dominio y casos de uso independientes de Express y DynamoDB, puertos de entrada y salida, adaptadores HTTP y DynamoDB, y composición de dependencias en el arranque**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2
- Brecha que el reto ataca: CRUD de ordenes en DynamoDB expuesto por una API REST (corrida e2e c1-3)
- Mision: Persistir y consultar ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
