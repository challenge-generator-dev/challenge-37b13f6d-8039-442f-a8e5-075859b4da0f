# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `app/src/infrastructure/dynamodb/DynamoDbTableAdminAdapter.ts` — La pieza p2 (adaptación de comandos DynamoDB y manejo de disponibilidad, fase f1) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/application/orders/OrderService.ts` — La pieza p3 (reglas de negocio y orquestación de casos de uso, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/infrastructure/dynamodb/DynamoOrderRepository.ts` — La pieza p4 (persistencia DynamoDB, expresiones condicionales y mapeo de registros, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/application/orders/OrderListQuery.ts` — La pieza p6 (paginación acotada, cursores seguros y selección de estrategia de consulta, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `app/src/domain/orders/OrderCursor.ts` — absorbida: fuga de la pieza p2
- `app/src/testing/InMemoryOrderRepository.ts` — absorbida: fuga de la pieza p2
- `app/src/domain/orders/Order.ts` — absorbida: fuga de la pieza p3
- `app/src/infrastructure/http/ExpressHttpRouter.ts` — absorbida: fuga de la pieza p3
- `app/src/config/env.ts` — absorbida: fuga de la pieza p3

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

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `app/src/infrastructure/http/OrdersController.ts` — `ResponseLike.status`: Se invoca `status` sobre `ResponseLike`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/OrdersController.ts` — `ResponseLike.json`: Se invoca `json` sobre `ResponseLike`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/OrdersController.ts` — `ResponseLike.set`: Se invoca `set` sobre `ResponseLike`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/OrdersController.ts` — `ResponseLike.header`: Se invoca `header` sobre `ResponseLike`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/OrdersController.ts` — `ResponseLike.setHeader`: Se invoca `setHeader` sobre `ResponseLike`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/OrdersController.ts` — `Orders.set`: Se invoca `set` sobre `Orders`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/OrdersController.ts` — `Orders.get`: Se invoca `get` sobre `Orders`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/OrdersController.ts` — `Orders.delete`: Se invoca `delete` sobre `Orders`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.setHeader`: Se invoca `setHeader` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.removeHeader`: Se invoca `removeHeader` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.redirect`: Se invoca `redirect` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/ExpressHttpRouter.ts` — `ExpressMethod.trim`: Se invoca `trim` sobre `ExpressMethod`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Application.listen`: Se invoca `listen` sobre `Application`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.end`: Se invoca `end` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.send`: Se invoca `send` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/infrastructure/http/ExpressHttpRouter.ts` — `Response.json`: Se invoca `json` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/testing/InMemoryOrderRepository.ts` — `InMemoryCursor.trim`: Se invoca `trim` sobre `InMemoryCursor`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/app.ts` — `Response.setHeader`: Se invoca `setHeader` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/app.ts` — `Response.status`: Se invoca `status` sobre `Response`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `app/src/acceptance/f2.test.ts` — `Server.address`: Se invoca `address` sobre `Server`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Referencias no verificadas

Referencias no verificadas para: .hcl. El analisis estatico no cubre esos lenguajes: que no se haya listado nada NO garantiza que no haya referencias colgando.

## Como saber que terminaste

```bash
(cd app && npm install --no-audit --no-fund && npm run build) && (cd infra && terraform init -backend=false && terraform -chdir=modules/orders-table init -backend=false && terraform validate && terraform -chdir=modules/orders-table validate) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Backend, Especialidad Desarrollador, Tecnología Node, Advanced L2

### Brecha de conocimiento
CRUD de ordenes en DynamoDB expuesto por una API REST (corrida e2e c1-3)

### Misión / candidato
Persistir y consultar ordenes

### Reto
- Tema: CRUD de ordenes sobre DynamoDB
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de CRUD de órdenes en DynamoDB
- Tiempo estimado: 12 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración inicial y creación de la tabla DynamoDB — objetivo: Configurar el entorno de desarrollo y crear la tabla DynamoDB para almacenar las órdenes. — entregable (NO resolver): Aprovisionamiento reproducible de la tabla de órdenes, implementado y verificado en el componente app; la infraestructura compartida permanece únicamente como soporte.
- Fase 2: Implementación de la API REST para operaciones CRUD — objetivo: Implementar las rutas y controladores necesarios para realizar operaciones CRUD sobre las órdenes en DynamoDB. — entregable (NO resolver): API REST implementada con rutas y controladores para operaciones CRUD sobre las órdenes en DynamoDB.
- Fase 3: Pruebas y optimización de la API REST — objetivo: Realizar pruebas unitarias y de integración para asegurar la funcionalidad correcta de la API REST y optimizar su rendimiento. — entregable (NO resolver): API CRUD endurecida con paginación acotada, selección explícita del índice de consulta, cursores ligados a sus filtros y errores HTTP estables, acompañada de regresión automatizada.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: app/package.json ===
{
  "name": "reto-express",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@aws-sdk/client-dynamodb": "3.1189.0",
    "@aws-sdk/lib-dynamodb": "3.1189.0",
    "@types/supertest": "7.2.1",
    "express": "4.22.3",
    "tsx": "4.23.16"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: app/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.test.ts",
    "src/**/*.spec.ts"
  ]
}

// === ARCHIVO: app/src/domain/orders/Order.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { ValidationError, ValidationErrorDetail } from './errors';

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_TRANSITIONS: Readonly<
  Record<OrderStatus, readonly OrderStatus[]>
> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export interface OrderItem {
  productId: string;
  quantity: number;
  unitPriceInCents: number;
}

export type OrderItemRequest = OrderItem;
export type OrderItemInput = OrderItem;

export interface Order {
  orderId: string;
  customerId: string;
  status: OrderStatus;
  items: OrderItem[];
  totalInCents: number;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface CreateOrderRequest {
  orderId?: string;
  customerId: string;
  items: OrderItemRequest[];
}

export interface UpdateOrderRequest {
  version: number;
  status?: string;
  customerId?: string;
  items?: OrderItemRequest[];
}

export interface ListOrdersRequest {
  status?: string;
  customerId?: string;
  limit?: number;
  cursor?: string;
}

export type CreateOrderInput = CreateOrderRequest;
export type UpdateOrderInput = UpdateOrderRequest;
export type ListOrdersInput = ListOrdersRequest;
export type ListOrdersQuery = ListOrdersRequest;

export interface OrderItemResponse {
  productId: string;
  quantity: number;
  unitPriceInCents: number;
  subtotalInCents: number;
}

export interface OrderResponse {
  orderId: string;
  customerId: string;
  status: string;
  items: OrderItemResponse[];
  totalInCents: number;
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface OrderListCriteria {
  status?: OrderStatus;
  customerId?: string;
  limit: number;
  cursor?: string;
}

export type NormalizedOrderListQuery = OrderListCriteria;

export interface OrderPage {
  items: Order[];
  nextCursor?: string;
  limit: number;
}

export type PaginatedOrders = OrderPage;

export interface OrderPageResponse {
  items: OrderResponse[];
  nextCursor?: string;
  limit: number;
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  throw new Error('TODO(reto): isOrderStatus');
}

export function isTerminalOrderStatus(status: OrderStatus): boolean {
  return ORDER_STATUS_TRANSITIONS[status].length === 0;
}

export function canTransitionOrderStatus(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): boolean {
  return ORDER_STATUS_TRANSITIONS[currentStatus].includes(nextStatus);
}

export function calculateOrderSubtotal(item: OrderItem): number {
  return item.quantity * item.unitPriceInCents;
}

export function calculateOrderTotal(items: readonly OrderItem[]): number {
  throw new Error('TODO(reto): calculateOrderTotal');
}

export function assertValidOrderItems(
  items: readonly OrderItemRequest[] | null | undefined,
  field = 'items',
): void {
  throw new Error('TODO(reto): assertValidOrderItems');
}

export function normalizeOrderItems(
  items: readonly OrderItemRequest[],
): OrderItem[] {
  assertValidOrderItems(items);

  return items.map((item) => ({
    productId: item.productId.trim(),
    quantity: item.quantity,
    unitPriceInCents: item.unitPriceInCents,
  }));
}

export function assertOrderStatusTransition(
  currentStatus: OrderStatus,
  nextStatus: OrderStatus,
): void {
  if (currentStatus === nextStatus) {
    return;
  }

  if (!canTransitionOrderStatus(currentStatus, nextStatus)) {
    throw new ValidationError(
      'La transición de estado solicitada no está permitida para la orden.',
      [
        {
          field: 'status',
          message:
            'No se puede cambiar una orden de ' +
            currentStatus +
            ' a ' +
            nextStatus +
            '.',
        },
      ],
    );
  }
}

// === ARCHIVO: app/src/domain/orders/errors.ts ===
export interface ValidationErrorDetail {
  field: string;
  message: string;
}

export interface ErrorDetail {
  code: string;
  message: string;
  details?: ValidationErrorDetail[];
  retryable: boolean;
}

export interface ErrorResponse {
  error: ErrorDetail;
}

export const ORDER_ERROR_CODES = {
  VALIDATION: 'VALIDATION_ERROR',
  ORDER_NOT_FOUND: 'ORDER_NOT_FOUND',
  ORDER_ALREADY_EXISTS: 'ORDER_ALREADY_EXISTS',
  ORDER_VERSION_CONFLICT: 'ORDER_VERSION_CONFLICT',
  INVALID_ORDER_TRANSITION: 'INVALID_ORDER_TRANSITION',
  INVALID_CURSOR: 'INVALID_CURSOR',
  INFRASTRUCTURE: 'INFRASTRUCTURE_ERROR',
  ORDER_REPOSITORY: 'ORDER_REPOSITORY_ERROR',
  PROVISIONING: 'PROVISIONING_ERROR',
} as const;

export class OrderDomainError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly httpStatus: number;
  public readonly retryable: boolean;
  public readonly details?: ValidationErrorDetail[];

  constructor(
    code: string,
    message: string,
    statusCode = 500,
    retryable = false,
    details: readonly ValidationErrorDetail[] = [],
    cause?: unknown,
  ) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = new.target.name;
    this.code = code;
    this.statusCode = statusCode;
    this.httpStatus = statusCode;
    this.retryable = retryable;
    this.details =
      details.length > 0
        ? details.map((detail) => ({
            field: detail.field,
            message: detail.message,
          }))
        : undefined;
  }

  toErrorDetail(): ErrorDetail {
    const error: ErrorDetail = {
      code: this.code,
      message: this.message,
      retryable: this.retryable,
    };

    if (this.details && this.details.length > 0) {
      error.details = this.details.map((detail) => ({ ...detail }));
    }

    return error;
  }

  toJSON(): ErrorResponse {
    return { error: this.toErrorDetail() };
  }
}

export class ValidationError extends OrderDomainError {
  constructor(
    message = 'La solicitud contiene datos inválidos.',
    details: readonly ValidationErrorDetail[] = [],
    code: string = ORDER_ERROR_CODES.VALIDATION,
  ) {
    super(code, message, 400, false, details);
  }
}

export class InvalidCursorError extends ValidationError {
  constructor(message = 'El cursor de paginación no es válido.') {
    super(message, [], ORDER_ERROR_CODES.INVALID_CURSOR);
  }
}

export class OrderNotFoundError extends OrderDomainError {
  constructor(orderId?: string) {
    super(
      ORDER_ERROR_CODES.ORDER_NOT_FOUND,
      orderId
        ? 'No existe una orden con el identificador ' + orderId + '.'
        : 'La orden solicitada no existe.',
      404,
      false,
    );
  }
}

export class OrderConflictError extends OrderDomainError {
  constructor(
    code: string = ORDER_ERROR_CODES.ORDER_ALREADY_EXISTS,
    message = 'La operación entra en conflicto con el estado actual de la orden.',
    details: readonly ValidationErrorDetail[] = [],
  ) {
    super(code, message, 409, false, details);
  }
}

export class DuplicateOrderError extends OrderConflictError {
  constructor(orderId?: string) {
    super(
      ORDER_ERROR_CODES.ORDER_ALREADY_EXISTS,
      orderId
        ? 'Ya existe una orden con el identificador ' + orderId + '.'
        : 'Ya existe una orden con el identificador suministrado.',
    );
  }
}

export class OrderVersionConflictError extends OrderConflictError {
  constructor(orderId?: string, expectedVersion?: number) {
    const versionMessage =
      expectedVersion === undefined
        ? ''
        : ' La versión esperada era ' + expectedVersion + '.';

    super(
      ORDER_ERROR_CODES.ORDER_VERSION_CONFLICT,
      (orderId
        ? 'La orden ' + orderId + ' fue modificada por otra operación.'
        : 'La orden fue modificada por otra operación.') + versionMessage,
    );
  }
}

export class InvalidOrderStateTransitionError extends OrderConflictError {
  constructor(currentStatus: string, nextStatus: string) {
    super(
      ORDER_ERROR_CODES.INVALID_ORDER_TRANSITION,
      'No se puede cambiar la orden de ' +
        currentStatus +
        ' a ' +
        nextStatus +
        '.',
      [
        {
          field: 'status',
          message:
            'La transición de ' +
            currentStatus +
            ' a ' +
            nextStatus +
            ' no está permitida.',
        },
      ],
    );
  }
}

export class InfrastructureError extends OrderDomainError {
  constructor(
    message = 'El servicio no está disponible temporalmente.',
    code: string = ORDER_ERROR_CODES.INFRASTRUCTURE,
    retryable = true,
    cause?: unknown,
  ) {
    super(code, message, 503, retryable, [], cause);
  }
}

export class OrderRepositoryError extends InfrastructureError {
  constructor(
    message = 'No fue posible acceder al almacenamiento de órdenes.',
    cause?: unknown,
  ) {
    super(message, ORDER_ERROR_CODES.ORDER_REPOSITORY, true, cause);
  }
}

export class ProvisioningError extends InfrastructureError {
  constructor(
    message = 'No fue posible aprovisionar el almacenamiento de órdenes.',
    cause?: unknown,
  ) {
    super(message, ORDER_ERROR_CODES.PROVISIONING, true, cause);
  }
}

export function isOrderDomainError(error: unknown): error is OrderDomainError {
  return error instanceof OrderDomainError;
}

export {
  OrderDomainError as OrderError,
  DuplicateOrderError as OrderAlreadyExistsError,
  OrderVersionConflictError as ConcurrencyConflictError,
  InfrastructureError as OrderInfrastructureError,
  ProvisioningError as OrdersTableProvisioningError,
};

// === ARCHIVO: app/src/domain/orders/OrderRepository.ts ===
import type {
  Order,
  OrderListCriteria,
  OrderPage,
} from './Order';

export interface OrderRepositoryPage extends OrderPage {
  lastEvaluatedKey?: Record<string, unknown>;
}

export interface OrderRepository {
  create(order: Order): Promise<void>;
  findById(orderId: string): Promise<Order | null>;
  list(criteria: OrderListCriteria): Promise<OrderRepositoryPage>;
  update(order: Order, expectedVersion: number): Promise<void>;
  delete(orderId: string, expectedVersion: number): Promise<void>;
}

export type OrdersRepository = OrderRepository;

// === ARCHIVO: app/src/domain/orders/Orders.ts ===
import type {
  CreateOrderInput,
  ListOrdersInput,
  Order,
  OrderPage,
  UpdateOrderInput,
} from './Order';

export interface Orders {
  createOrder(input: CreateOrderInput): Promise<Order>;
  listOrders(query: ListOrdersInput): Promise<OrderPage>;
  getOrder(orderId: string): Promise<Order>;
  updateOrder(orderId: string, input: UpdateOrderInput): Promise<Order>;
  deleteOrder(orderId: string, version?: number): Promise<void>;
}

export type OrdersUseCase = Orders;
export type OrderUseCases = Orders;

// === ARCHIVO: app/src/domain/orders/OrderListQueryPolicy.ts ===
import type {
  ListOrdersInput,
  NormalizedOrderListQuery,
  OrderListCriteria,
  OrderStatus,
} from './Order';
import type { OrderCursorLastKey } from './OrderCursor';

export const ORDER_LIST_DEFAULT_LIMIT = 20;
export const ORDER_LIST_MAX_LIMIT = 100;

export const OrderReadStrategy = {
  STATUS_CREATED_AT_INDEX: 'STATUS_CREATED_AT_INDEX',
  BOUNDED_SCAN: 'BOUNDED_SCAN',
} as const;

export type OrderReadStrategy =
  (typeof OrderReadStrategy)[keyof typeof OrderReadStrategy];

export interface OrderCursorPosition {
  strategy: OrderReadStrategy;
  lastEvaluatedKey: OrderCursorLastKey;
}

export interface OrderListQueryPolicy {
  normalize(query: ListOrdersInput): NormalizedOrderListQuery;
  selectStrategy(query: NormalizedOrderListQuery): OrderReadStrategy;
  createCursor(
    query: NormalizedOrderListQuery,
    lastEvaluatedKey: Record<string, unknown>,
    strategy?: OrderReadStrategy,
  ): string;
  readCursor(
    cursor: string,
    query: NormalizedOrderListQuery,
  ): OrderCursorPosition;
}

export function isOrderReadStrategy(
  value: unknown,
): value is OrderReadStrategy {
  return (
    value === OrderReadStrategy.STATUS_CREATED_AT_INDEX ||
    value === OrderReadStrategy.BOUNDED_SCAN
  );
}

export function hasOrderListFilters(
  query: Pick<OrderListCriteria, 'status' | 'customerId'>,
): boolean {
  return query.status !== undefined || query.customerId !== undefined;
}

export function normalizeOrderListStatus(
  status: string | undefined,
): OrderStatus | undefined {
  if (status === undefined) {
    return undefined;
  }

  const candidate = status.trim().toUpperCase();
  const allowed: readonly string[] = [
    'PENDING',
    'CONFIRMED',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
  ];

  return allowed.includes(candidate) ? (candidate as OrderStatus) : undefined;
}

// === ARCHIVO: app/src/domain/orders/OrderCursor.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { InvalidCursorError } from './errors';

/**
 * Cursor opaco y firmado para la paginación de órdenes.
 * El cliente recibe un token que incluye la huella de los filtros de la consulta
 * y una firma HMAC; nunca se expone LastEvaluatedKey directamente.
 */

export const ORDER_CURSOR_VERSION = 1 as const;
export const ORDER_CURSOR_MAX_LENGTH = 2048;

const DEFAULT_TTL_SECONDS = 900;
const MAX_TTL_SECONDS = 86400;
const MAX_LAST_KEY_ENTRIES = 8;
const MAX_LAST_KEY_NAME_LENGTH = 64;
const MAX_LAST_KEY_VALUE_LENGTH = 512;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;
const FINGERPRINT_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const STRATEGY_PATTERN = /^[A-Za-z0-9._-]{1,64}$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'prototype', 'constructor']);

export type OrderCursorKeyValue = string | number;

export interface OrderCursorLastKey {
  [key: string]: OrderCursorKeyValue;
}

export interface OrderCursorFilters {
  status?: string;
  customerId?: string;
}

export interface OrderCursorPayload {
  version: typeof ORDER_CURSOR_VERSION;
  strategy: string;
  filterFingerprint: string;
  lastEvaluatedKey: OrderCursorLastKey;
  expiresAt: number;
}

export interface CreateOrderCursorInput {
  strategy: string;
  filters?: OrderCursorFilters;
  lastEvaluatedKey: Record<string, unknown>;
  expiresAt?: number;
  ttlSeconds?: number;
}

export interface OrderCursorCodecOptions {
  secret: string;
  ttlSeconds?: number;
  now?: () => number;
}

/** Serialización determinista: las claves se ordenan para que la firma sea estable. */
function canonicalize(value: unknown, depth = 0): string {
  if (depth > 8) {
    throw new TypeError('La estructura del cursor excede la profundidad permitida.');
  }

  if (value === null) {
    return 'null';
  }

  if (typeof value === 'string' || typeof value === 'boolean') {
    return JSON.stringify(value);
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new TypeError('El cursor contiene un número no finito.');
    }
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return '[' + value.map((entry) => canonicalize(entry, depth + 1)).join(',') + ']';
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort();

    return (
      '{' +
      keys
        .map((key) => JSON.stringify(key) + ':' + canonicalize(record[key], depth + 1))
        .join(',') +
      '}'
    );
  }

  throw new TypeError('El cursor contiene un valor no serializable.');
}

function constantTimeEquals(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left, 'utf8');
  const rightBuffer = Buffer.from(right, 'utf8');

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

function invalidCursor(message?: string): InvalidCursorError {
  return new InvalidCursorError(message);
}

export function normalizeOrderCursorLastKey(
  lastEvaluatedKey: Record<string, unknown> | null | undefined,
): OrderCursorLastKey {
  if (
    lastEvaluatedKey === null ||
    lastEvaluatedKey === undefined ||
    typeof lastEvaluatedKey !== 'object' ||
    Array.isArray(lastEvaluatedKey)
  ) {
    throw new TypeError('La clave de continuación del cursor no es válida.');
  }

  const entries = Object.entries(lastEvaluatedKey);

  if (entries.length > MAX_LAST_KEY_ENTRIES) {
    throw new TypeError('La clave de continuación contiene demasiados atributos.');
  }

  const normalized: OrderCursorLastKey = {};

  for (const [key, value] of entries) {
    if (key.length === 0 || key.length > MAX_LAST_KEY_NAME_LENGTH || FORBIDDEN_KEYS.has(key)) {
      throw new TypeError('La clave de continuación contiene un atributo inválido.');
    }

    if (typeof value === 'string') {
      if (value.length > MAX_LAST_KEY_VALUE_LENGTH) {
        throw new TypeError('La clave de continuación contiene un valor demasiado largo.');
      }
      normalized[key] = value;
      continue;
    }

    if (typeof value === 'number' && Number.isSafeInteger(value)) {
      normalized[key] = value;
      continue;
    }

    throw new TypeError('La clave de continuación solo admite textos y enteros.');
  }

  return normalized;
}

/** Huella SHA-256 de los filtros normalizados: un cursor solo sirve para la misma consulta. */
export function fingerprintOrderFilters(filters: OrderCursorFilters = {}): string {
  const normalized: Record<string, string> = {};
  const status = filters.status?.trim().toUpperCase();
  const customerId = filters.customerId?.trim();

  if (status) {
    normalized.status = status;
  }

  if (customerId) {
    normalized.customerId = customerId;
  }

  return createHash('sha256').update(canonicalize(normalized), 'utf8').digest('base64url');
}

export class OrderCursorCodec {
  private readonly secret: string;
  private readonly ttlSeconds: number;
  private readonly now: () => number;

  constructor(
    secretOrOptions: string | OrderCursorCodecOptions,
    options: number | Omit<OrderCursorCodecOptions, 'secret'> = {},
  ) {
    const resolved: OrderCursorCodecOptions =
      typeof secretOrOptions === 'string'
        ? {
            secret: secretOrOptions,
            ...(typeof options === 'number' ? { ttlSeconds: options } : options),
          }
        : secretOrOptions;

    if (
      typeof resolved.secret !== 'string' ||
      resolved.secret.length === 0 ||
      resolved.secret.length > 512
    ) {
      throw new TypeError('El secreto de firma del cursor no es válido.');
    }

    const ttlSeconds = resolved.ttlSeconds ?? DEFAULT_TTL_SECONDS;

    if (!Number.isInteger(ttlSeconds) || ttlSeconds < 1 || ttlSeconds > MAX_TTL_SECONDS) {
      throw new RangeError('La vigencia del cursor debe estar entre 1 y 86400 segundos.');
    }

    if (resolved.now !== undefined && typeof resolved.now !== 'function') {
      throw new TypeError('El reloj del codec de cursores no es válido.');
    }

    this.secret = resolved.secret;
    this.ttlSeconds = ttlSeconds;
    this.now = resolved.now ?? (() => Date.now());
  }

  create(input: CreateOrderCursorInput): string {
    throw new Error('TODO(reto): create');
  }

  encode(input: CreateOrderCursorInput): string {
    return this.create(input);
  }

  decode(token: string, expectedFilters?: OrderCursorFilters): OrderCursorPayload {
    try {
      const envelope = this.parseEnvelope(token);
      const signature = this.readSignature(envelope.signature);
      const expectedSignature = this.sign(envelope.payload);

      if (!constantTimeEquals(signature, expectedSignature)) {
        throw invalidCursor('La firma del cursor de paginación no es válida.');
      }

      const payload = this.readPayload(envelope.payload);

      if (expectedFilters !== undefined) {
        const expectedFingerprint = fingerprintOrderFilters(expectedFilters);

        if (!constantTimeEquals(payload.filterFingerprint, expectedFingerprint)) {
          throw invalidCursor('El cursor no corresponde a los filtros de la consulta.');
        }
      }

      if (payload.expiresAt <= Math.floor(this.now() / 1000)) {
        throw invalidCursor('El cursor de paginación ha expirado.');
      }

      return payload;
    } catch (error) {
      if (error instanceof InvalidCursorError) {
        throw error;
      }

      throw invalidCursor();
    }
  }

  read(token: string, expectedFilters?: OrderCursorFilters): OrderCursorPayload {
    return this.decode(token, expectedFilters);
  }

  private sign(payload: unknown): string {
    return createHmac('sha256', this.secret).update(canonicalize(payload), 'utf8').digest('base64url');
  }

  private parseEnvelope(token: string): { payload: unknown; signature: unknown } {
    if (typeof token !== 'string') {
      throw invalidCursor();
    }

    const normalizedToken = token.trim();

    if (
      normalizedToken.length === 0 ||
      normalizedToken.length > ORDER_CURSOR_MAX_LENGTH ||
      !BASE64URL_PATTERN.test(normalizedToken)
    ) {
      throw invalidCursor();
    }

    const decodedBytes = Buffer.from(normalizedToken, 'base64url');

    if (decodedBytes.length === 0 || decodedBytes.toString('base64url') !== normalizedToken) {
      throw invalidCursor();
    }

    const envelope: unknown = JSON.parse(decodedBytes.toString('utf8'));

    if (envelope === null || typeof envelope !== 'object' || Array.isArray(envelope)) {
      throw invalidCursor();
    }

    const record = envelope as Record<string, unknown>;

    if (!('payload' in record) || !('signature' in record)) {
      throw invalidCursor();
    }

    return { payload: record.payload, signature: record.signature };
  }

  private readSignature(signature: unknown): string {
    if (typeof signature !== 'string' || !BASE64URL_PATTERN.test(signature)) {
      throw invalidCursor();
    }

    const decoded = Buffer.from(signature, 'base64url');

    if (decoded.length !== 32 || decoded.toString('base64url') !== signature) {
      throw invalidCursor();
    }

    return signature;
  }

  private readPayload(payload: unknown): OrderCursorPayload {
    if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
      throw invalidCursor();
    }

    const record = payload as Record<string, unknown>;

    if (record.version !== ORDER_CURSOR_VERSION) {
      throw invalidCursor('La versión del cursor no es compatible.');
    }

    if (typeof record.strategy !== 'string' || !STRATEGY_PATTERN.test(record.strategy)) {
      throw invalidCursor();
    }

    if (
      typeof record.filterFingerprint !== 'string' ||
      !FINGERPRINT_PATTERN.test(record.filterFingerprint)
    ) {
      throw invalidCursor();
    }

    if (
      typeof record.expiresAt !== 'number' ||
      !Number.isSafeInteger(record.expiresAt) ||
      record.expiresAt <= 0
    ) {
      throw invalidCursor();
    }

    const lastEvaluatedKey = normalizeOrderCursorLastKey(
      record.lastEvaluatedKey as Record<string, unknown>,
    );

    if (Object.keys(lastEvaluatedKey).length === 0) {
      throw invalidCursor();
    }

    return {
      version: ORDER_CURSOR_VERSION,
      strategy: record.strategy,
      filterFingerprint: record.filterFingerprint,
      lastEvaluatedKey,
      expiresAt: record.expiresAt,
    };
  }
}

export {
  OrderCursorCodec as OrderCursor,
  fingerprintOrderFilters as fingerprintOrderCursorFilters,
};

// === ARCHIVO: app/src/application/provisioning/OrdersTableProvisioner.ts ===
import { OrderDomainError, ProvisioningError } from '../../domain/orders/errors';
import type { DynamoDbTableAdmin } from '../../domain/provisioning/DynamoDbTableAdmin';
import type { OrdersTableSchema } from '../../domain/provisioning/OrdersTableSchema';
import type { TableDescription } from '../../domain/provisioning/TableDescription';

export class IncompatibleOrdersTableError extends OrderDomainError {
  public readonly differences: readonly string[];

  constructor(differences: readonly string[] = [], cause?: unknown) {
    const detail =
      differences.length > 0 ? ` Diferencias: ${differences.join('; ')}.` : '';
    super(
      'INCOMPATIBLE_ORDERS_TABLE',
      `La tabla de órdenes existente no es compatible con el esquema requerido.${detail}`,
      500,
      false,
      [],
      cause,
    );
    this.name = 'IncompatibleOrdersTableError';
    this.differences = [...differences];
    (this as { cause?: unknown }).cause = cause;
  }
}

export class OrdersTableProvisioningError extends ProvisioningError {
  public readonly operation: string;

  constructor(operation: string, cause?: unknown) {
    const reason =
      cause instanceof Error && cause.message ? ` Detalle: ${cause.message}` : '';
    super(
      `No fue posible aprovisionar la tabla de órdenes durante ${operation}.${reason}`,
      cause,
    );
    this.name = 'OrdersTableProvisioningError';
    this.operation = operation;
    (this as { cause?: unknown }).cause = cause;
  }
}

interface NormalizedAttribute {
  name: string;
  type: string;
}

interface NormalizedKey {
  attributeName: string;
  keyType: 'HASH' | 'RANGE';
}

interface NormalizedIndex {
  name: string;
  keys: NormalizedKey[];
  projectionType?: string;
  nonKeyAttributes: string[];
}

interface NormalizedTableShape {
  tableName?: string;
  attributes: NormalizedAttribute[];
  keys: NormalizedKey[];
  indexes: NormalizedIndex[];
}

interface NormalizedTableDescription extends NormalizedTableShape {
  exists: boolean;
  status?: string;
}

type UnknownRecord = Record<string, unknown>;

export class OrdersTableProvisioner {
  constructor(
    private readonly admin: DynamoDbTableAdmin,
    private readonly schema: OrdersTableSchema,
  ) {}

  public async ensureTable(): Promise<TableDescription> {
    let description: TableDescription | null | undefined;

    try {
      description = await this.admin.describe();
    } catch (error) {
      if (!isMissingTableError(error)) {
        throw new OrdersTableProvisioningError('describe', error);
      }
      description = null;
    }

    if (isMissingTable(description)) {
      try {
        await this.admin.create(this.schema);
      } catch (error) {
        throw new OrdersTableProvisioningError('create', error);
      }

      try {
        return await this.admin.waitUntilActive();
      } catch (error) {
        throw new OrdersTableProvisioningError('waitUntilActive', error);
      }
    }

    let current = description as TableDescription;
    const status = readStatus(current);

    if (status !== undefined && status.trim().toUpperCase() !== 'ACTIVE') {
      try {
        current = await this.admin.waitUntilActive();
      } catch (error) {
        throw new OrdersTableProvisioningError('waitUntilActive', error);
      }
    }

    this.assertCompatible(current);
    return current;
  }

  public assertCompatible(actual: TableDescription): void {
    const required = normalizeTableShape(this.schema);
    const current = normalizeTableDescription(actual);
    const differences: string[] = [];

    if (!current.exists) {
      differences.push('la tabla no existe');
    }

    if (
      required.tableName !== undefined &&
      current.tableName !== undefined &&
      required.tableName !== current.tableName
    ) {
      differences.push(
        `el nombre es ${current.tableName} y se requiere ${required.tableName}`,
      );
    }

    if (required.keys.length === 0) {
      differences.push('el esquema requerido no declara una clave primaria');
    } else if (!sameKeySet(required.keys, current.keys)) {
      differences.push(
        `la clave es ${formatKeySet(current.keys)} y se requiere ${formatKeySet(required.keys)}`,
      );
    }

    for (const requiredAttribute of required.attributes) {
      const actualAttribute = current.attributes.find(
        (attribute) => attribute.name === requiredAttribute.name,
      );

      if (actualAttribute === undefined) {
        differences.push(
          `falta el atributo ${requiredAttribute.name} de tipo ${requiredAttribute.type}`,
        );
        continue;
      }

      const requiredType =
        normalizeAttributeType(requiredAttribute.type) ?? requiredAttribute.type;
      const actualType =
        normalizeAttributeType(actualAttribute.type) ?? actualAttribute.type;

      if (requiredType !== actualType) {
        differences.push(
          `el atributo ${requiredAttribute.name} tiene tipo ${actualType} y se requiere ${requiredType}`,
        );
      }
    }

    for (const requiredIndex of required.indexes) {
      const actualIndex = current.indexes.find(
        (index) => index.name === requiredIndex.name,
      );

      if (actualIndex === undefined) {
        differences.push(`falta el índice ${requiredIndex.name}`);
        continue;
      }

      if (!sameKeySet(requiredIndex.keys, actualIndex.keys)) {
        differences.push(
          `el índice ${requiredIndex.name} tiene clave ${formatKeySet(actualIndex.keys)} y se requiere ${formatKeySet(requiredIndex.keys)}`,
        );
      }

      if (
        requiredIndex.projectionType !== undefined &&
        actualIndex.projectionType !== undefined &&
        requiredIndex.projectionType.toUpperCase() !==
          actualIndex.projectionType.toUpperCase()
      ) {
        differences.push(
          `el índice ${requiredIndex.name} tiene proyección ${actualIndex.projectionType} y se requiere ${requiredIndex.projectionType}`,
        );
      }

      if (
        requiredIndex.nonKeyAttributes.length > 0 &&
        !sameStringSet(
          requiredIndex.nonKeyAttributes,
          actualIndex.nonKeyAttributes,
        )
      ) {
        differences.push(
          `el índice ${requiredIndex.name} no proyecta los atributos requeridos`,
        );
      }
    }

    if (differences.length > 0) {
      throw new IncompatibleOrdersTableError(differences);
    }
  }
}

function asRecord(value: unknown): UnknownRecord | undefined {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return value as UnknownRecord;
  }
  return undefined;
}

function readValue(
  record: UnknownRecord | undefined,
  ...keys: readonly string[]
): unknown {
  if (record === undefined) {
    return undefined;
  }

  for (const key of keys) {
    if (key in record) {
      return record[key];
    }
  }

  return undefined;
}

function readText(
  record: UnknownRecord | undefined,
  ...keys: readonly string[]
): string | undefined {
  const value = readValue(record, ...keys);

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return undefined;
}

function expandCollection(raw: unknown): unknown[] {
  if (Array.isArray(raw)) {
    return raw;
  }

  if (raw === null || raw === undefined) {
    return [];
  }

  const record = asRecord(raw);

  if (
    record !== undefined &&
    !('attributeName' in record) &&
    !('AttributeName' in record) &&
    !('name' in record) &&
    !('indexName' in record) &&
    !('IndexName' in record)
  ) {
    return Object.entries(record).map(([name, value]) => {
      const child = asRecord(value);

      if (child !== undefined) {
        return {
          ...child,
          name:
            readText(child, 'name', 'attributeName', 'indexName') ?? name,
        };
      }

      return { name, type: value };
    });
  }

  return [raw];
}

function normalizeAttributeType(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const normalized = value.trim().toUpperCase();

    if (normalized === 'STRING') {
      return 'S';
    }
    if (normalized === 'NUMBER') {
      return 'N';
    }
    if (normalized === 'BINARY') {
      return 'B';
    }

    return normalized.length > 0 ? normalized : undefined;
  }

  const record = asRecord(value);

  if (record !== undefined) {
    const nested = readText(record, 'attributeType', 'type', 'name', 'value');

    if (nested !== undefined) {
      return normalizeAttributeType(nested);
    }

    const keys = Object.keys(record);

    if (keys.length === 1) {
      return normalizeAttributeType(keys[0]);
    }
  }

  return undefined;
}

function normalizeAttributes(source: UnknownRecord): NormalizedAttribute[] {
  const raw = readValue(
    source,
    'attributeDefinitions',
    'attributes',
    'attributeSchema',
    'AttributeDefinitions',
  );
  const attributes: NormalizedAttribute[] = [];

  for (const item of expandCollection(raw)) {
    if (typeof item === 'string') {
      attributes.push({ name: item, type: 'S' });
      continue;
    }

    const record = asRecord(item);
    const name = readText(
      record,
      'attributeName',
      'name',
      'AttributeName',
      'attribute',
      'field',
    );

    if (name === undefined) {
      continue;
    }

    const type =
      normalizeAttributeType(
        readValue(record, 'attributeType', 'type', 'AttributeType', 'scalarType'),
      ) ?? 'S';

    const existing = attributes.find((attribute) => attribute.name === name);

    if (existing !== undefined) {
      existing.type = type;
    } else {
      attributes.push({ name, type });
    }
  }

  return attributes;
}

function normalizeKeyType(
  value: string | undefined,
): 'HASH' | 'RANGE' | undefined {
  if (value === undefined) {
    return undefined;
  }

  const normalized = value.replace(/[\s_-]/g, '').toUpperCase();

  if (
    normalized === 'HASH' ||
    normalized === 'PARTITION' ||
    normalized === 'PARTITIONKEY'
  ) {
    return 'HASH';
  }

  if (
    normalized === 'RANGE' ||
    normalized === 'SORT' ||
    normalized === 'SORTKEY'
  ) {
    return 'RANGE';
  }

  return undefined;
}

function keyFromNamedValue(
  value: unknown,
  keyType: 'HASH' | 'RANGE',
): NormalizedKey | undefined {
  if (typeof value === 'string') {
    return { attributeName: value, keyType };
  }

  const record = asRecord(value);
  const name = readText(
    record,
    'attributeName',
    'name',
    'AttributeName',
    'attribute',
    'key',
    'field',
  );

  if (name === undefined) {
    return undefined;
  }

  const explicitType =
    normalizeKeyType(
      readText(record, 'keyType', 'keyRole', 'KeyType', 'role'),
    ) ?? normalizeKeyType(readText(record, 'type'));

  return { attributeName: name, keyType: explicitType ?? keyType };
}

function keysFromNamedFields(source: UnknownRecord): NormalizedKey[] {
  const keys: NormalizedKey[] = [];
  const partitionKey = readValue(
    source,
    'partitionKey',
    'hashKey',
    'partitionKeyName',
    'partitionKeyAttribute',
    'partitionKeyField',
  );
  const sortKey = readValue(
    source,
    'sortKey',
    'rangeKey',
    'sortKeyName',
    'sortKeyAttribute',
    'sortKeyField',
  );

  if (partitionKey !== undefined) {
    const key = keyFromNamedValue(partitionKey, 'HASH');
    if (key !== undefined) {
      keys.push(key);
    }
  }

  if (sortKey !== undefined) {
    const key = keyFromNamedValue(sortKey, 'RANGE');
    if (key !== undefined) {
      keys.push(key);
    }
  }

  return keys;
}

function normalizeKeyItem(
  item: unknown,
  fallbackType?: 'HASH' | 'RANGE',
): NormalizedKey | undefined {
  if (typeof item === 'string') {
    return fallbackType === undefined
      ? undefined
      : { attributeName: item, keyType: fallbackType };
  }

  const record = asRecord(item);
  const name = readText(
    record,
    'attributeName',
    'name',
    'AttributeName',
    'attribute',
    'key',
  );

  if (name === undefined) {
    return undefined;
  }

  const keyType =
    normalizeKeyType(
      readText(record, 'keyType', 'keyRole', 'KeyType', 'role'),
    ) ??
    normalizeKeyType(readText(record, 'type')) ??
    fallbackType;

  if (keyType === undefined) {
    return undefined;
  }

  return { attributeName: name, keyType };
}

function normalizeKeys(source: UnknownRecord): NormalizedKey[] {
  const raw = readValue(
    source,
    'keySchema',
    'keys',
    'KeySchema',
    'primaryKey',
    'key',
  );
  let keys: NormalizedKey[] = [];

  if (Array.isArray(raw)) {
    keys = raw
      .map((item, index) =>
        normalizeKeyItem(
          item,
          index === 0 ? 'HASH' : index === 1 ? 'RANGE' : undefined,
        ),
      )
      .filter((key): key is NormalizedKey => key !== undefined);
  } else if (raw !== null && raw !== undefined) {
    const direct = normalizeKeyItem(raw);

    if (direct !== undefined) {
      keys = [direct];
    } else {
      const record = asRecord(raw);
      keys = keysFromNamedFields(record ?? {});

      if (keys.length === 0 && record !== undefined) {
        for (const [name, value] of Object.entries(record)) {
          const keyType = normalizeKeyType(
            typeof value === 'string'
              ? value
              : readText(asRecord(value), 'keyType', 'type'),
          );

          if (keyType !== undefined) {
            keys.push({ attributeName: name, keyType });
          }
        }
      }
    }
  }

  if (keys.length === 0) {
    keys = keysFromNamedFields(source);
  }

  const seen = new Set<string>();

  return keys.filter((key) => {
    const identity = `${key.attributeName}:${key.keyType}`;

    if (seen.has(identity)) {
      return false;
    }

    seen.add(identity);
    return true;
  });
}

function normalizeIndexes(source: UnknownRecord): NormalizedIndex[] {
  const raw = readValue(
    source,
    'globalSecondaryIndexes',
    'indexes',
    'globalSecondaryIndex',
    'secondaryIndexes',
    'GlobalSecondaryIndexes',
  );
  const indexes: NormalizedIndex[] = [];

  for (const item of expandCollection(raw)) {
    const record = asRecord(item);
    const name = readText(record, 'indexName', 'name', 'IndexName', 'index');

    if (name === undefined) {
      continue;
    }

    const keys = normalizeKeys(record ?? {});

    if (keys.length === 0) {
      continue;
    }

    const projection = asRecord(readValue(record, 'projection', 'Projection'));
    const projectionType =
      readText(record, 'projectionType', 'ProjectionType') ??
      readText(projection, 'projectionType', 'ProjectionType', 'type');
    const nonKeyRaw =
      readValue(record, 'nonKeyAttributes', 'NonKeyAttributes') ??
      readValue(projection, 'nonKeyAttributes', 'NonKeyAttributes');
    const nonKeyAttributes = Array.isArray(nonKeyRaw)
      ? nonKeyRaw.filter(
          (attribute): attribute is string => typeof attribute === 'string',
        )
      : [];

    indexes.push({ name, keys, projectionType, nonKeyAttributes });
  }

  return indexes;
}

function normalizeTableShape(value: unknown): NormalizedTableShape {
  const record = asRecord(value);

  if (record === undefined) {
    return { attributes: [], keys: [], indexes: [] };
  }

  const nested = asRecord(
    readValue(record, 'schema', 'definition', 'tableDefinition', 'TableDefinition'),
  );
  const source = nested !== undefined ? { ...record, ...nested } : record;
  const tableName = readText(source, 'tableName', 'TableName', 'name', 'table');
  const attributes = normalizeAttributes(source);
  const keys = normalizeKeys(source);
  const indexes = normalizeIndexes(source);

  for (const key of [
    ...keys,
    ...indexes.flatMap((index) => index.keys),
  ]) {
    if (
      !attributes.some(
        (attribute) => attribute.name === key.attributeName,
      )
    ) {
      attributes.push({ name: key.attributeName, type: 'S' });
    }
  }

  return { tableName, attributes, keys, indexes };
}

function normalizeTableDescription(value: unknown): NormalizedTableDescription {
  const record = asRecord(value);

  if (record === undefined) {
    return { exists: false, attributes: [], keys: [], indexes: [] };
  }

  const nested = asRecord(
    readValue(record, 'table', 'Table', 'description', 'Description'),
  );
  const source = nested !== undefined ? { ...record, ...nested } : record;
  const shape = normalizeTableShape(source);
  const existsValue = readValue(source, 'exists', 'tableExists', 'Exists');
  const exists =
    existsValue === false || existsValue === 'false' ? false : true;
  const status = readStatus(source);

  return { ...shape, exists, status };
}

function readStatus(value: unknown): string | undefined {
  const record = asRecord(value);

  return readText(
    record,
    'status',
    'tableStatus',
    'TableStatus',
    'Status',
    'state',
    'tableState',
  );
}

function isMissingTable(value: unknown): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  const record = asRecord(value);

  if (record === undefined) {
    return false;
  }

  const exists = readValue(record, 'exists', 'tableExists', 'Exists');

  if (exists === false || exists === 'false') {
    return true;
  }

  const status = readStatus(value);

  if (status === undefined) {
    return false;
  }

  const normalized = status.replace(/[\s_-]/g, '').toUpperCase();

  return (
    normalized === 'NOTFOUND' ||
    normalized === 'MISSING' ||
    normalized === 'DOESNOTEXIST'
  );
}

function isMissingTableError(error: unknown): boolean {
  let current: unknown = error;

  for (let depth = 0; depth < 5 && current !== undefined; depth += 1) {
    const record = asRecord(current);
    const name =
      current instanceof Error
        ? current.name
        : readText(record, 'name') ?? '';
    const code =
      readText(record, 'code', 'Code', '__type', 'type') ?? '';
    const message =
      current instanceof Error
        ? current.message
        : readText(record, 'message', 'Message') ?? '';

    if (
      /ResourceNotFound|TableNotFound|TABLE_NOT_FOUND/i.test(
        `${name} ${code}`,
      )
    ) {
      return true;
    }

    if (
      /table[^.]*(not found|does not exist)|requested resource not found|resource not found|no existe/i.test(
        message,
      )
    ) {
      return true;
    }

    current =
      readValue(record, 'cause') ??
      (current instanceof Error
        ? (current as Error & { cause?: unknown }).cause
        : undefined);
  }

  return false;
}

function sameKeySet(
  left: readonly NormalizedKey[],
  right: readonly NormalizedKey[],
): boolean {
  const normalize = (keys: readonly NormalizedKey[]): string[] =>
    keys
      .map((key) => `${key.attributeName}:${key.keyType}`)
      .sort();

  const leftKeys = normalize(left);
  const rightKeys = normalize(right);

  return (
    leftKeys.length === rightKeys.length &&
    leftKeys.every((key, index) => key === rightKeys[index])
  );
}

function formatKeySet(keys: readonly NormalizedKey[]): string {
  if (keys.length === 0) {
    return '(sin clave)';
  }

  return keys
    .map((key) => `${key.attributeName}:${key.keyType}`)
    .join(', ');
}

function sameStringSet(
  left: readonly string[],
  right: readonly string[],
): boolean {
  const leftValues = [...left].sort();
  const rightValues = [...right].sort();

  return (
    leftValues.length === rightValues.length &&
    leftValues.every((value, index) => value === rightValues[index])
  );
}

// === ARCHIVO: app/src/infrastructure/dynamodb/DynamoDbTableAdminAdapter.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  CreateTableCommand,
  DescribeTableCommand,
} from '@aws-sdk/client-dynamodb';
import type {
  AttributeDefinition,
  CreateTableCommandInput,
  DescribeTableCommandOutput,
  DynamoDBClient,
  KeySchemaElement,
} from '@aws-sdk/client-dynamodb';
import { InfrastructureError } from '../../domain/orders/errors';
import type { DynamoDbTableAdmin } from '../../domain/provisioning/DynamoDbTableAdmin';
import type { OrdersTableSchema } from '../../domain/provisioning/OrdersTableSchema';
import type { TableDescription } from '../../domain/provisioning/TableDescription';

type DynamoTable = NonNullable<DescribeTableCommandOutput['Table']>;
type UnknownRecord = Record<string, unknown>;

interface NormalizedAttribute {
  name: string;
  type: string;
}

interface NormalizedKey {
  attributeName: string;
  keyType: 'HASH' | 'RANGE';
}

interface NormalizedIndex {
  name: string;
  keys: NormalizedKey[];
  projectionType?: string;
  nonKeyAttributes: string[];
}

interface NormalizedCreateTableSchema {
  tableName?: string;
  attributes: NormalizedAttribute[];
  keys: NormalizedKey[];
  indexes: NormalizedIndex[];
}

export class DynamoDbInfrastructureError extends InfrastructureError {
  public readonly operation: string;

  constructor(operation: string, retryable: boolean, cause?: unknown) {
    const reason =
      cause instanceof Error
        ? cause.message
        : String(cause ?? 'error desconocido del SDK');
    super(
      `No fue posible ejecutar la operación ${operation} en DynamoDB: ${reason}`,
      'DYNAMODB_INFRASTRUCTURE_ERROR',
      retryable,
      cause,
    );
    this.name = 'DynamoDbInfrastructureError';
    this.operation = operation;
    (this as { cause?: unknown }).cause = cause;
  }
}

export class DynamoDbTableAdminAdapter implements DynamoDbTableAdmin {
  private static readonly POLL_INTERVAL_MS = 50;
  private static readonly MAX_WAIT_ATTEMPTS = 600;

  constructor(
    private readonly client: DynamoDBClient,
    private readonly tableName: string,
  ) {}

  public async describe(): Promise<TableDescription> {
    throw new Error('TODO(reto): describe');
  }

  public async create(schema: OrdersTableSchema): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  public async waitUntilActive(): Promise<TableDescription> {
    throw new Error('TODO(reto): waitUntilActive');
  }

  private buildCreateTableInput(
    schema: OrdersTableSchema,
  ): CreateTableCommandInput {
    throw new Error('TODO(reto): buildCreateTableInput');
  }

  private toTableDescription(table: DynamoTable): TableDescription {
    throw new Error('TODO(reto): toTableDescription');
  }

  private translate(
    operation: string,
    error: unknown,
  ): DynamoDbInfrastructureError {
    throw new Error('TODO(reto): translate');
  }
}

function toAttributeDefinition(
  attribute: NormalizedAttribute,
): AttributeDefinition {
  return {
    AttributeName: attribute.name,
    AttributeType:
      attribute.type as NonNullable<AttributeDefinition['AttributeType']>,
  };
}

function toKeySchemaElement(key: NormalizedKey): KeySchemaElement {
  return {
    AttributeName: key.attributeName,
    KeyType: key.keyType as NonNullable<KeySchemaElement['KeyType']>,
  };
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

function asRecord(value: unknown): UnknownRecord | undefined {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    return value as UnknownRecord;
  }
  return undefined;
}

function readValue(
  record: UnknownRecord | undefined,
  ...keys: readonly string[]
): unknown {
  if (record === undefined) {
    return undefined;
  }

  for (const key of keys) {
    if (key in record) {
      return record[key];
    }
  }

  return undefined;
}

function readText(
  record: UnknownRecord | undefined,
  ...keys: readonly string[]
): string | undefined {
  const value = readValue(record, ...keys);

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  return undefined;
}

function expandCollection(raw: unknown): unknown[] {
  if (Array.isArray(raw)) {
    return raw;
  }

  if (raw === null || raw === undefined) {
    return [];
  }

  const record = asRecord(raw);

  if (
    record !== undefined &&
    !('attributeName' in record) &&
    !('AttributeName' in record) &&
    !('name' in record) &&
    !('indexName' in record) &&
    !('IndexName' in record)
  ) {
    return Object.entries(record).map(([name, value]) => {
      const child = asRecord(value);

      if (child !== undefined) {
        return {
          ...child,
          name:
            readText(child, 'name', 'attributeName', 'indexName') ?? name,
        };
      }

      return { name, type: value };
    });
  }

  return [raw];
}

function normalizeAttributeType(value: unknown): string | undefined {
  if (typeof value === 'string') {
    const normalized = value.trim().toUpperCase();

    if (normalized === 'STRING') {
      return 'S';
    }
    if (normalized === 'NUMBER') {
      return 'N';
    }
    if (normalized === 'BINARY') {
      return 'B';
    }

    return normalized.length > 0 ? normalized : undefined;
  }

  const record = asRecord(value);

  if (record !== undefined) {
    const nested = readText(record, 'attributeType', 'type', 'name', 'value');

    if (nested !== undefined) {
      return normalizeAttributeType(nested);
    }

    const keys = Object.keys(record);

    if (keys.length === 1) {
      return normalizeAttributeType(keys[0]);
    }
  }

  return undefined;
}

function normalizeAttributes(source: UnknownRecord): NormalizedAttribute[] {
  const raw = readValue(
    source,
    'attributeDefinitions',
    'attributes',
    'attributeSchema',
    'AttributeDefinitions',
  );
  const attributes: NormalizedAttribute[] = [];

  for (const item of expandCollection(raw)) {
    if (typeof item === 'string') {
      attributes.push({ name: item, type: 'S' });
      continue;
    }

    const record = asRecord(item);
    const name = readText(
      record,
      'attributeName',
      'name',
      'AttributeName',
      'attribute',
      'field',
    );

    if (name === undefined) {
      continue;
    }

    const type =
      normalizeAttributeType(
        readValue(record, 'attributeType', 'type', 'AttributeType', 'scalarType'),
      ) ?? 'S';
    const existing = attributes.find((attribute) => attribute.name === name);

    if (existing !== undefined) {
      existing.type = type;
    } else {
      attributes.push({ name, type });
    }
  }

  return attributes;
}

function normalizeKeyType(
  value: string | undefined,
): 'HASH' | 'RANGE' | undefined {
  if (value === undefined) {
    return undefined;
  }

  const normalized = value.replace(/[\s_-]/g, '').toUpperCase();

  if (
    normalized === 'HASH' ||
    normalized === 'PARTITION' ||
    normalized === 'PARTITIONKEY'
  ) {
    return 'HASH';
  }

  if (
    normalized === 'RANGE' ||
    normalized === 'SORT' ||
    normalized === 'SORTKEY'
  ) {
    return 'RANGE';
  }

  return undefined;
}

function keyFromNamedValue(
  value: unknown,
  keyType: 'HASH' | 'RANGE',
): NormalizedKey | undefined {
  if (typeof value === 'string') {
    return { attributeName: value, keyType };
  }

  const record = asRecord(value);
  const name = readText(
    record,
    'attributeName',
    'name',
    'AttributeName',
    'attribute',
    'key',
    'field',
  );

  if (name === undefined) {
    return undefined;
  }

  const explicitType =
    normalizeKeyType(
      readText(record, 'keyType', 'keyRole', 'KeyType', 'role'),
    ) ?? normalizeKeyType(readText(record, 'type'));

  return { attributeName: name, keyType: explicitType ?? keyType };
}

function keysFromNamedFields(source: UnknownRecord): NormalizedKey[] {
  const keys: NormalizedKey[] = [];
  const partitionKey = readValue(
    source,
    'partitionKey',
    'hashKey',
    'partitionKeyName',
    'partitionKeyAttribute',
    'partitionKeyField',
  );
  const sortKey = readValue(
    source,
    'sortKey',
    'rangeKey',
    'sortKeyName',
    'sortKeyAttribute',
    'sortKeyField',
  );

  if (partitionKey !== undefined) {
    const key = keyFromNamedValue(partitionKey, 'HASH');
    if (key !== undefined) {
      keys.push(key);
    }
  }

  if (sortKey !== undefined) {
    const key = keyFromNamedValue(sortKey, 'RANGE');
    if (key !== undefined) {
      keys.push(key);
    }
  }

  return keys;
}

function normalizeKeyItem(
  item: unknown,
  fallbackType?: 'HASH' | 'RANGE',
): NormalizedKey | undefined {
  if (typeof item === 'string') {
    return fallbackType === undefined
      ? undefined
      : { attributeName: item, keyType: fallbackType };
  }

  const record = asRecord(item);
  const name = readText(
    record,
    'attributeName',
    'name',
    'AttributeName',
    'attribute',
    'key',
  );

  if (name === undefined) {
    return undefined;
  }

  const keyType =
    normalizeKeyType(
      readText(record, 'keyType', 'keyRole', 'KeyType', 'role'),
    ) ??
    normalizeKeyType(readText(record, 'type')) ??
    fallbackType;

  if (keyType === undefined) {
    return undefined;
  }

  return { attributeName: name, keyType };
}

function normalizeKeys(source: UnknownRecord): NormalizedKey[] {
  const raw = readValue(
    source,
    'keySchema',
    'keys',
    'KeySchema',
    'primaryKey',
    'key',
  );
  let keys: NormalizedKey[] = [];

  if (Array.isArray(raw)) {
    keys = raw
      .map((item, index) =>
        normalizeKeyItem(
          item,
          index === 0 ? 'HASH' : index === 1 ? 'RANGE' : undefined,
        ),
      )
      .filter((key): key is NormalizedKey => key !== undefined);
  } else if (raw !== null && raw !== undefined) {
    const direct = normalizeKeyItem(raw);

    if (direct !== undefined) {
      keys = [direct];
    } else {
      const record = asRecord(raw);
      keys = keysFromNamedFields(record ?? {});

      if (keys.length === 0 && record !== undefined) {
        for (const [name, value] of Object.entries(record)) {
          const keyType = normalizeKeyType(
            typeof value === 'string'
              ? value
              : readText(asRecord(value), 'keyType', 'type'),
          );

          if (keyType !== undefined) {
            keys.push({ attributeName: name, keyType });
          }
        }
      }
    }
  }

  if (keys.length === 0) {
    keys = keysFromNamedFields(source);
  }

  const seen = new Set<string>();

  return keys.filter((key) => {
    const identity = `${key.attributeName}:${key.keyType}`;

    if (seen.has(identity)) {
      return false;
    }

    seen.add(identity);
    return true;
  });
}

function normalizeIndexes(source: UnknownRecord): NormalizedIndex[] {
  const raw = readValue(
    source,
    'globalSecondaryIndexes',
    'indexes',
    'globalSecondaryIndex',
    'secondaryIndexes',
    'GlobalSecondaryIndexes',
  );
  const indexes: NormalizedIndex[] = [];

  for (const item of expandCollection(raw)) {
    const record = asRecord(item);
    const name = readText(record, 'indexName', 'name', 'IndexName', 'index');

    if (name === undefined) {
      continue;
    }

    const keys = normalizeKeys(record ?? {});

    if (keys.length === 0) {
      continue;
    }

    const projection = asRecord(readValue(record, 'projection', 'Projection'));
    const projectionType =
      readText(record, 'projectionType', 'ProjectionType') ??
      readText(projection, 'projectionType', 'ProjectionType', 'type');
    const nonKeyRaw =
      readValue(record, 'nonKeyAttributes', 'NonKeyAttributes') ??
      readValue(projection, 'nonKeyAttributes', 'NonKeyAttributes');
    const nonKeyAttributes = Array.isArray(nonKeyRaw)
      ? nonKeyRaw.filter(
          (attribute): attribute is string => typeof attribute === 'string',
        )
      : [];

    indexes.push({ name, keys, projectionType, nonKeyAttributes });
  }

  return indexes;
}

function normalizeCreateTableSchema(
  value: unknown,
): NormalizedCreateTableSchema {
  const record = asRecord(value);

  if (record === undefined) {
    return { attributes: [], keys: [], indexes: [] };
  }

  const nested = asRecord(
    readValue(record, 'schema', 'definition', 'tableDefinition', 'TableDefinition'),
  );
  const source = nested !== undefined ? { ...record, ...nested } : record;
  const tableName = readText(source, 'tableName', 'TableName', 'name', 'table');
  const attributes = normalizeAttributes(source);
  const keys = normalizeKeys(source);
  const indexes = normalizeIndexes(source);

  for (const key of [
    ...keys,
    ...indexes.flatMap((index) => index.keys),
  ]) {
    if (
      !attributes.some(
        (attribute) => attribute.name === key.attributeName,
      )
    ) {
      attributes.push({ name: key.attributeName, type: 'S' });
    }
  }

  return { tableName, attributes, keys, indexes };
}

function readStatus(value: unknown): string | undefined {
  const record = asRecord(value);

  return readText(
    record,
    'status',
    'tableStatus',
    'TableStatus',
    'Status',
    'state',
    'tableState',
  );
}

function errorFingerprint(error: unknown): string {
  const record = asRecord(error);
  const name =
    error instanceof Error ? error.name : readText(record, 'name') ?? '';
  const code = readText(record, 'code', 'Code', '__type', 'type') ?? '';

  return `${name} ${code}`;
}

function readStatusCode(error: unknown): number | undefined {
  const record = asRecord(error);
  const metadata = asRecord(readValue(record, '$metadata'));
  const status = readValue(metadata, 'httpStatusCode', 'statusCode');

  return typeof status === 'number' ? status : undefined;
}

function isResourceNotFoundError(error: unknown): boolean {
  if (
    /ResourceNotFound|TableNotFound|TABLE_NOT_FOUND/i.test(
      errorFingerprint(error),
    )
  ) {
    return true;
  }

  return readStatusCode(error) === 404;
}

function isResourceInUseError(error: unknown): boolean {
  return /ResourceInUse|TableAlreadyExists|TABLE_ALREADY_EXISTS/i.test(
    errorFingerprint(error),
  );
}

function isRetryableSdkError(error: unknown): boolean {
  const fingerprint = errorFingerprint(error);

  if (
    /Throttling|ProvisionedThroughputExceeded|RequestLimitExceeded|TooManyRequests|InternalServerError|ServiceUnavailable|TransactionInProgress|Timeout|ECONNRESET|ETIMEDOUT/i.test(
      fingerprint,
    )
  ) {
    return true;
  }

  const statusCode = readStatusCode(error);

  return (
    statusCode === 429 ||
    statusCode === 500 ||
    statusCode === 502 ||
    statusCode === 503 ||
    statusCode === 504
  );
}

// === ARCHIVO: app/src/application/orders/OrderService.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { randomUUID } from 'crypto';
import type { CreateOrderInput, ListOrdersInput as ListOrdersQueryInput, Order, OrderItem, OrderListCriteria, OrderPage, OrderStatus, UpdateOrderInput } from '../../domain/orders/Order';
import {
  InvalidOrderStateTransitionError,
  OrderNotFoundError,
  ValidationError
} from '../../domain/orders/errors';
import type { OrderListQueryPolicy } from '../../domain/orders/OrderListQueryPolicy';
import type { OrderRepository } from '../../domain/orders/OrderRepository';
import type { Orders } from '../../domain/orders/Orders';

const DEFAULT_LIST_LIMIT = 20;
const MAX_LIST_LIMIT = 100;
const MAX_ITEMS_PER_ORDER = 100;

const ORDER_STATUSES: readonly OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED'
];

const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: []
};

export class OrderService implements Orders {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly orderListQueryPolicy?: OrderListQueryPolicy
  ) {}

  async createOrder(input: CreateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): createOrder');
  }

  async getOrder(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): getOrder');
  }

  async updateOrder(orderId: string, input: UpdateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): updateOrder');
  }

  async deleteOrder(orderId: string, version?: number): Promise<void> {
    throw new Error('TODO(reto): deleteOrder');
  }

  async listOrders(input: ListOrdersQueryInput): Promise<OrderPage> {
    throw new Error('TODO(reto): listOrders');
  }

  async create(input: CreateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): create');
  }

  async get(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): get');
  }

  async update(orderId: string, input: UpdateOrderInput): Promise<Order> {
    throw new Error('TODO(reto): update');
  }

  async remove(orderId: string, version?: number): Promise<void> {
    throw new Error('TODO(reto): remove');
  }

  async list(input: ListOrdersQueryInput): Promise<OrderPage> {
    throw new Error('TODO(reto): list');
  }

  private async persistNewOrder(order: Order): Promise<void> {
    throw new Error('TODO(reto): persistNewOrder');
  }

  private async requireOrder(orderId: string): Promise<Order> {
    throw new Error('TODO(reto): requireOrder');
  }

  private validateIdentifier(value: unknown, field: string): string {
    throw new Error('TODO(reto): validateIdentifier');
  }

  private validateCustomerId(value: unknown): string {
    throw new Error('TODO(reto): validateCustomerId');
  }

  private validateVersion(value: unknown, field: string): number {
    throw new Error('TODO(reto): validateVersion');
  }

  private validateItems(value: unknown): OrderItem[] {
    throw new Error('TODO(reto): validateItems');
  }

  private calculateTotal(items: readonly OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private canTransition(current: OrderStatus, next: OrderStatus): boolean {
    throw new Error('TODO(reto): canTransition');
  }

  private isOrderStatus(value: unknown): value is OrderStatus {
    throw new Error('TODO(reto): isOrderStatus');
  }

  private normalizeWithoutPolicy(input: ListOrdersQueryInput): OrderListCriteria {
    throw new Error('TODO(reto): normalizeWithoutPolicy');
  }
}

export { InvalidOrderStateTransitionError as InvalidOrderTransitionError };
export default OrderService;

// === ARCHIVO: app/src/infrastructure/dynamodb/DynamoOrderRepository.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import { randomBytes } from 'crypto';
import {
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
  UpdateCommand
} from '@aws-sdk/lib-dynamodb';
import type { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';
import type {
  Order,
  OrderItem,
  OrderListCriteria,
  OrderPage,
  OrderStatus
} from '../../domain/orders/Order';
import {
  DuplicateOrderError,
  InvalidCursorError,
  OrderDomainError,
  OrderNotFoundError,
  OrderRepositoryError,
  OrderVersionConflictError
} from '../../domain/orders/errors';
import { OrderCursorCodec } from '../../domain/orders/OrderCursor';
import type { OrderRepository } from '../../domain/orders/OrderRepository';

const STATUS_CREATED_AT_INDEX = 'status-createdAt-index';
const DEFAULT_LIST_LIMIT = 20;
const MAX_LIST_LIMIT = 100;
const PROCESS_CURSOR_SECRET = randomBytes(32).toString('hex');
const CURSOR_KEY_ATTRIBUTES = new Set(['orderId', 'status', 'createdAt']);

const ORDER_STATUSES: readonly OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED'
];

export class OrderRepositoryUnavailableError extends OrderRepositoryError {
  constructor(
    message = 'No fue posible acceder al almacenamiento de órdenes.',
    cause?: unknown
  ) {
    super(message, cause);
    this.name = 'OrderRepositoryUnavailableError';
  }
}

export class DynamoOrderRepository implements OrderRepository {
  private readonly cursorCodec: OrderCursorCodec;

  constructor(
    private readonly client: DynamoDBDocumentClient,
    private readonly tableName: string
  ) {
    const configuredSecret = process.env.ORDER_CURSOR_SECRET?.trim();
    this.cursorCodec = new OrderCursorCodec(
      configuredSecret && configuredSecret.length > 0
        ? configuredSecret
        : PROCESS_CURSOR_SECRET
    );
  }

  async create(order: Order): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  async save(order: Order): Promise<void> {
    throw new Error('TODO(reto): save');
  }

  async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }

  async update(order: Order): Promise<Order>;
  async update(order: Order, expectedVersion: number): Promise<void>;
  async update(order: Order, expectedVersion?: number): Promise<Order | void> {
    throw new Error('TODO(reto): update');
  }

  async delete(orderId: string, expectedVersion?: number): Promise<void> {
    throw new Error('TODO(reto): delete');
  }

  async list(criteria: OrderListCriteria): Promise<OrderPage> {
    throw new Error('TODO(reto): list');
  }

  private async queryByStatus(
    criteria: OrderListCriteria,
    limit: number,
    startKey?: Record<string, unknown>
  ): Promise<any> {
    throw new Error('TODO(reto): queryByStatus');
  }

  private async scanBounded(
    criteria: OrderListCriteria,
    limit: number,
    startKey?: Record<string, unknown>
  ): Promise<any> {
    throw new Error('TODO(reto): scanBounded');
  }

  private toItem(order: Order): Record<string, unknown> {
    throw new Error('TODO(reto): toItem');
  }

  private toOrder(value: Record<string, unknown>): Order {
    throw new Error('TODO(reto): toOrder');
  }

  private readItems(value: unknown): OrderItem[] {
    throw new Error('TODO(reto): readItems');
  }

  private calculateTotal(items: readonly OrderItem[]): number {
    throw new Error('TODO(reto): calculateTotal');
  }

  private unwrapMap(value: unknown): Record<string, unknown> {
    throw new Error('TODO(reto): unwrapMap');
  }

  private readRequiredString(value: unknown, field: string): string {
    throw new Error('TODO(reto): readRequiredString');
  }

  private readOptionalString(value: unknown): string | undefined {
    throw new Error('TODO(reto): readOptionalString');
  }

  private readRequiredNumber(value: unknown, field: string): number {
    throw new Error('TODO(reto): readRequiredNumber');
  }

  private readOptionalNumber(value: unknown): number | undefined {
    throw new Error('TODO(reto): readOptionalNumber');
  }

  private isOrderStatus(value: unknown): value is OrderStatus {
    throw new Error('TODO(reto): isOrderStatus');
  }

  private normalizeLimit(value: unknown): number {
    throw new Error('TODO(reto): normalizeLimit');
  }

  private createNextCursor(
    lastEvaluatedKey: Record<string, unknown>,
    criteria: OrderListCriteria
  ): string {
    throw new Error('TODO(reto): createNextCursor');
  }

  private readCursor(
    cursor: string,
    criteria: OrderListCriteria
  ): Record<string, unknown> {
    throw new Error('TODO(reto): readCursor');
  }

  private tryReadUnsignedCursor(
    cursor: string
  ): Record<string, unknown> | undefined {
    throw new Error('TODO(reto): tryReadUnsignedCursor');
  }

  private isSignedEnvelope(record: Record<string, unknown>): boolean {
    if ('signature' in record) {
      return true;
    }

    const payload = record.payload;
    return (
      payload !== null &&
      typeof payload === 'object' &&
      !Array.isArray(payload) &&
      'signature' in (payload as Record<string, unknown>)
    );
  }

  private toCursorKey(value: unknown): Record<string, unknown> {
    throw new Error('TODO(reto): toCursorKey');
  }

  private isCursorKey(value: unknown): boolean {
    throw new Error('TODO(reto): isCursorKey');
  }

  private async handleUpdateConditionFailure(
    orderId: string,
    expectedVersion?: number
  ): Promise<never> {
    throw new Error('TODO(reto): handleUpdateConditionFailure');
  }

  private async handleDeleteConditionFailure(
    orderId: string,
    expectedVersion?: number
  ): Promise<never> {
    throw new Error('TODO(reto): handleDeleteConditionFailure');
  }

  private isConditionalCheckFailed(error: unknown): boolean {
    throw new Error('TODO(reto): isConditionalCheckFailed');
  }

  private invalidRecord(message: string): OrderRepositoryError {
    throw new Error('TODO(reto): invalidRecord');
  }

  private unavailable(cause: unknown): OrderRepositoryUnavailableError {
    throw new Error('TODO(reto): unavailable');
  }
}

export default DynamoOrderRepository;

// === ARCHIVO: app/src/infrastructure/http/OrdersController.ts ===
import {
  CreateOrderInput,
  ListOrdersInput as ListOrdersQueryInput,
  Order,
  OrderItem,
  OrderItemResponse,
  OrderPageResponse,
  OrderResponse,
  UpdateOrderInput,
} from '../../domain/orders/Order';
import { ValidationError, ValidationErrorDetail } from '../../domain/orders/errors';
import { Orders } from '../../domain/orders/Orders';
import { HttpRouter, HttpRequest, HttpResponse } from '../../application/http/HttpRouter';
import { OrderErrorHttpMapper } from '../../application/http/OrderErrorHttpMapper';

type RouteHandler = (req: HttpRequest, res: HttpResponse) => Promise<void>;
type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

interface RequestLike {
  body?: unknown;
  params?: Record<string, unknown>;
  query?: Record<string, unknown>;
  headers?: Record<string, unknown>;
}

interface ResponseLike {
  statusCode?: number;
  body?: unknown;
  headers?: Record<string, string>;
  status?: (code: number) => unknown;
  json?: (payload: unknown) => unknown;
  send?: (payload?: unknown) => unknown;
  end?: () => unknown;
  set?: (field: string, value: string) => unknown;
  header?: (field: string, value: string) => unknown;
  setHeader?: (field: string, value: string) => unknown;
}

interface MappedError {
  status: number;
  body: unknown;
}

const MAX_LIST_LIMIT = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function firstValue(value: unknown): unknown {
  return Array.isArray(value) ? value[0] : value;
}

function readText(value: unknown): string | undefined {
  const candidate = firstValue(value);
  if (typeof candidate !== 'string') {
    return undefined;
  }
  const trimmed = candidate.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readInteger(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) ? value : undefined;
}

function addDetail(details: ValidationErrorDetail[], field: string, message: string): void {
  details.push({ field, message });
}

function toOrderResponse(order: Order): OrderResponse {
  const items: OrderItemResponse[] = order.items.map((item) => ({
    productId: item.productId,
    quantity: item.quantity,
    unitPriceInCents: item.unitPriceInCents,
    subtotalInCents: item.quantity * item.unitPriceInCents,
  }));
  return {
    orderId: order.orderId,
    customerId: order.customerId,
    status: String(order.status),
    items,
    totalInCents: order.totalInCents,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    version: order.version,
  };
}

function applyStatus(response: ResponseLike, status: number): ResponseLike {
  response.statusCode = status;
  if (typeof response.status === 'function') {
    const result = response.status(status);
    if (result !== null && typeof result === 'object') {
      return result as ResponseLike;
    }
  }
  return response;
}

function writeJson(res: HttpResponse, status: number, body: unknown): void {
  const response = res as unknown as ResponseLike;
  response.body = body;
  const target = applyStatus(response, status);
  if (typeof target.json === 'function') {
    target.json(body);
    return;
  }
  if (typeof response.json === 'function') {
    response.json(body);
    return;
  }
  if (typeof target.send === 'function') {
    target.send(body);
    return;
  }
  if (typeof target.end === 'function') {
    target.end();
  }
}

function writeNoContent(res: HttpResponse): void {
  const response = res as unknown as ResponseLike;
  response.body = undefined;
  const target = applyStatus(response, 204);
  if (typeof target.send === 'function') {
    target.send();
    return;
  }
  if (typeof target.end === 'function') {
    target.end();
    return;
  }
  if (typeof target.json === 'function') {
    target.json(undefined);
  }
}

function setHeader(res: HttpResponse, name: string, value: string): void {
  const response = res as unknown as ResponseLike;
  response.headers = { ...(response.headers ?? {}), [name.toLowerCase()]: value };
  if (typeof response.set === 'function') {
    response.set(name, value);
    return;
  }
  if (typeof response.header === 'function') {
    response.header(name, value);
    return;
  }
  if (typeof response.setHeader === 'function') {
    response.setHeader(name, value);
  }
}

function readStatus(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 100 && value <= 599) {
    return value;
  }
  return undefined;
}

function extractMappedStatus(value: unknown): number | undefined {
  if (!isRecord(value)) {
    return undefined;
  }
  return readStatus(value.status) ?? readStatus(value.statusCode) ?? readStatus(value.httpStatus);
}

function extractMappedBody(value: unknown): unknown {
  if (!isRecord(value)) {
    return value;
  }
  if ('body' in value) {
    return value.body;
  }
  if ('payload' in value) {
    return value.payload;
  }
  if ('error' in value) {
    return { error: value.error };
  }
  return value;
}

function errorStatus(error: unknown): number | undefined {
  if (!isRecord(error)) {
    return undefined;
  }
  return readStatus(error.statusCode) ?? readStatus(error.httpStatus);
}

function errorBody(error: unknown): unknown {
  if (isRecord(error) && typeof error.toJSON === 'function') {
    return (error.toJSON as () => unknown).call(error);
  }
  if (isRecord(error) && typeof error.toErrorDetail === 'function') {
    return { error: (error.toErrorDetail as () => unknown).call(error) };
  }
  return undefined;
}

function internalErrorBody(): unknown {
  return {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Ocurrió un error interno al procesar la solicitud.',
      retryable: false,
    },
  };
}

export class OrdersController {
  constructor(
    private readonly orders: Orders,
    private readonly errors: OrderErrorHttpMapper,
  ) {}

  public register(router: HttpRouter): void {
    const routes: Array<{ method: HttpMethod; path: string; handler: RouteHandler }> = [
      { method: 'post', path: '/orders', handler: (req, res) => this.create(req, res) },
      { method: 'get', path: '/orders', handler: (req, res) => this.list(req, res) },
      { method: 'get', path: '/orders/:orderId', handler: (req, res) => this.getById(req, res) },
      { method: 'put', path: '/orders/:orderId', handler: (req, res) => this.update(req, res) },
      { method: 'patch', path: '/orders/:orderId', handler: (req, res) => this.update(req, res) },
      { method: 'delete', path: '/orders/:orderId', handler: (req, res) => this.remove(req, res) },
    ];
    for (const route of routes) {
      this.registerRoute(router, route.method, route.path, route.handler);
    }
  }

  public async create(req: HttpRequest, res: HttpResponse): Promise<void> {
    try {
      const input = this.parseCreate(this.request(req).body);
      const order = await this.orders.createOrder(input);
      const body = toOrderResponse(order);
      setHeader(res, 'Location', '/orders/' + encodeURIComponent(order.orderId));
      writeJson(res, 201, body);
    } catch (error) {
      await this.handleError(res, error);
    }
  }

  public async getById(req: HttpRequest, res: HttpResponse): Promise<void> {
    try {
      const orderId = this.readOrderId(req);
      const order = await this.orders.getOrder(orderId);
      writeJson(res, 200, toOrderResponse(order));
    } catch (error) {
      await this.handleError(res, error);
    }
  }

  public async update(req: HttpRequest, res: HttpResponse): Promise<void> {
    try {
      const request = this.request(req);
      const orderId = this.readOrderId(req);
      const input = this.parseUpdate(request.body);
      const order = await this.orders.updateOrder(orderId, input);
      writeJson(res, 200, toOrderResponse(order));
    } catch (error) {
      await this.handleError(res, error);
    }
  }

  public async remove(req: HttpRequest, res: HttpResponse): Promise<void> {
    try {
      const orderId = this.readOrderId(req);
      const version = this.readOptionalVersion(req);
      await this.orders.deleteOrder(orderId, version);
      writeNoContent(res);
    } catch (error) {
      await this.handleError(res, error);
    }
  }

  public async list(req: HttpRequest, res: HttpResponse): Promise<void> {
    try {
      const query = this.parseListQuery(this.request(req));
      const page = await this.orders.listOrders(query);
      const body: OrderPageResponse = {
        items: page.items.map(toOrderResponse),
        limit: page.limit,
      };
      if (page.nextCursor !== undefined) {
        body.nextCursor = page.nextCursor;
      }
      writeJson(res, 200, body);
    } catch (error) {
      await this.handleError(res, error);
    }
  }

  private request(req: HttpRequest): RequestLike {
    return req as unknown as RequestLike;
  }

  private registerRoute(
    router: HttpRouter,
    method: HttpMethod,
    path: string,
    handler: RouteHandler,
  ): void {
    const target = router as unknown as Record<string, unknown>;
    const direct = target[method];
    if (typeof direct === 'function') {
      (direct as (routePath: string, routeHandler: RouteHandler) => void).call(router, path, handler);
      return;
    }
    const specificName = 'register' + method.charAt(0).toUpperCase() + method.slice(1);
    const specific = target[specificName];
    if (typeof specific === 'function') {
      (specific as (routePath: string, routeHandler: RouteHandler) => void).call(router, path, handler);
      return;
    }
    for (const name of ['register', 'addRoute', 'route', 'on']) {
      const candidate = target[name];
      if (typeof candidate === 'function') {
        (candidate as (verb: string, routePath: string, routeHandler: RouteHandler) => void).call(
          router,
          method.toUpperCase(),
          path,
          handler,
        );
        return;
      }
    }
  }

  private readOrderId(req: HttpRequest): string {
    const request = this.request(req);
    const orderId = readText(request.params?.orderId);
    if (orderId === undefined) {
      throw new ValidationError('La solicitud contiene datos inválidos.', [
        { field: 'orderId', message: 'El identificador de la orden es obligatorio.' },
      ]);
    }
    return orderId;
  }

  private readOptionalVersion(req: HttpRequest): number | undefined {
    const request = this.request(req);
    let raw = firstValue(request.query?.version);
    if (raw === undefined && isRecord(request.body)) {
      raw = firstValue(request.body.version);
    }
    if (raw === undefined || raw === '') {
      return undefined;
    }
    const version = typeof raw === 'number' ? raw : Number(raw);
    if (!Number.isInteger(version) || version < 1) {
      throw new ValidationError('La solicitud contiene datos inválidos.', [
        { field: 'version', message: 'La versión debe ser un entero mayor o igual que 1.' },
      ]);
    }
    return version;
  }

  private parseCreate(body: unknown): CreateOrderInput {
    if (!isRecord(body)) {
      throw new ValidationError('La solicitud contiene datos inválidos.', [
        { field: 'body', message: 'El cuerpo debe ser un objeto JSON.' },
      ]);
    }
    const details: ValidationErrorDetail[] = [];
    const customerId = readText(body.customerId);
    if (customerId === undefined) {
      addDetail(details, 'customerId', 'El identificador del cliente es obligatorio.');
    }
    const items = this.parseItems(body.items, 'items', details);
    let orderId: string | undefined;
    if (body.orderId !== undefined) {
      orderId = readText(body.orderId);
      if (orderId === undefined) {
        addDetail(details, 'orderId', 'El identificador de la orden no puede estar vacío.');
      }
    }
    if (details.length > 0) {
      throw new ValidationError('La solicitud contiene datos inválidos.', details);
    }
    const input: CreateOrderInput = {
      customerId: customerId as string,
      items,
    };
    if (orderId !== undefined) {
      input.orderId = orderId;
    }
    return input;
  }

  private parseUpdate(body: unknown): UpdateOrderInput {
    if (!isRecord(body)) {
      throw new ValidationError('La solicitud contiene datos inválidos.', [
        { field: 'body', message: 'El cuerpo debe ser un objeto JSON.' },
      ]);
    }
    const details: ValidationErrorDetail[] = [];
    const version = readInteger(body.version);
    if (version === undefined || version < 1) {
      addDetail(details, 'version', 'La versión es obligatoria y debe ser un entero positivo.');
    }
    const input: UpdateOrderInput = { version: version ?? 0 };
    if (body.status !== undefined) {
      const status = readText(body.status);
      if (status === undefined) {
        addDetail(details, 'status', 'El estado debe ser un texto no vacío.');
      } else {
        input.status = status;
      }
    }
    if (body.customerId !== undefined) {
      const customerId = readText(body.customerId);
      if (customerId === undefined) {
        addDetail(details, 'customerId', 'El identificador del cliente no puede estar vacío.');
      } else {
        input.customerId = customerId;
      }
    }
    if (body.items !== undefined) {
      const items = this.parseItems(body.items, 'items', details);
      if (details.length === 0) {
        input.items = items;
      }
    }
    if (details.length > 0) {
      throw new ValidationError('La solicitud contiene datos inválidos.', details);
    }
    return input;
  }

  private parseItems(value: unknown, field: string, details: ValidationErrorDetail[]): OrderItem[] {
    if (!Array.isArray(value) || value.length === 0) {
      addDetail(details, field, 'Debe incluir al menos un ítem.');
      return [];
    }
    const items: OrderItem[] = [];
    value.forEach((raw, index) => {
      if (!isRecord(raw)) {
        addDetail(details, field + '[' + index + ']', 'El ítem debe ser un objeto.');
        return;
      }
      const productId = readText(raw.productId);\n      const quantity = readInteger(raw.quantity);\n      const unitPriceInCents = readInteger(raw.unitPriceInCents);\n      if (productId === undefined) {\n        addDetail(details, field + '[' + index + '].productId', 'El producto es obligatorio.');\n      }\n      if (quantity === undefined || quantity <= 0) {\n        addDetail(details, field + '[' + index + '].quantity', 'La cantidad debe ser un entero mayor que cero.');\n      }\n      if (unitPriceInCents === undefined || unitPriceInCents < 0) {\n        addDetail(\n          details,\n          field + '[' + index + '].unitPriceInCents',\n          'El precio unitario debe ser un entero mayor o igual que cero.',\n        );\n      }\n      if (\n        productId !== undefined &&\n        quantity !== undefined &&\n        quantity > 0 &&\n        unitPriceInCents !== undefined &&\n        unitPriceInCents >= 0\n      ) {\n        items.push({ productId, quantity, unitPriceInCents });\n      }\n    });\n    return items;\n  }\n\n  private parseListQuery(request: RequestLike): ListOrdersQueryInput {\n    const query = request.query ?? {};\n    const details: ValidationErrorDetail[] = [];\n    const status = this.optionalQueryText(query.status, 'status', details);\n    const customerId = this.optionalQueryText(query.customerId, 'customerId', details);\n    const cursor = this.optionalQueryText(query.cursor, 'cursor', details);\n    let limit: number | undefined;\n    const rawLimit = firstValue(query.limit);\n    if (rawLimit !== undefined && rawLimit !== '') {\n      const parsed = typeof rawLimit === 'number' ? rawLimit : Number(rawLimit);\n      if (!Number.isInteger(parsed)) {\n        addDetail(details, 'limit', 'El límite debe ser un número entero.');\n      } else if (parsed < 1 || parsed > MAX_LIST_LIMIT) {\n        addDetail(details, 'limit', 'El límite debe estar entre 1 y 100.');\n      } else {\n        limit = parsed;\n      }\n    }\n    if (details.length > 0) {\n      throw new ValidationError('La solicitud contiene datos inválidos.', details);\n    }\n    const input: ListOrdersQueryInput = {};\n    if (status !== undefined) {\n      input.status = status;\n    }\n    if (customerId !== undefined) {\n      input.customerId = customerId;\n    }\n    if (cursor !== undefined) {\n      input.cursor = cursor;\n    }\n    if (limit !== undefined) {\n      input.limit = limit;\n    }\n    return input;\n  }\n\n  private optionalQueryText(\n    value: unknown,\n    field: string,\n    details: ValidationErrorDetail[],\n  ): string | undefined {\n    if (value === undefined || value === '') {\n      return undefined;\n    }\n    const text = readText(value);\n    if (text === undefined) {\n      addDetail(details, field, 'El filtro debe ser un texto no vacío.');\n      return undefined;\n    }\n    return text;\n  }\n\n  private async handleError(res: HttpResponse, error: unknown): Promise<void> {\n    try {\n      const mapped = await this.mapError(error);\n      writeJson(res, mapped.status, mapped.body);\n    } catch {\n      writeJson(res, 500, internalErrorBody());\n    }\n  }\n\n  private async mapError(error: unknown): Promise<MappedError> {\n    const mapper = this.errors as unknown as Record<string, unknown> | undefined;\n    let raw: unknown;\n    if (typeof this.errors === 'function') {\n      raw = await (this.errors as unknown as (value: unknown) => unknown)(error);\n    } else if (mapper !== undefined) {\n      for (const name of ['map', 'toHttp', 'toHttpResponse', 'mapError', 'fromError', 'toResponse', 'handle']) {\n        const candidate = mapper[name];\n        if (typeof candidate === 'function') {\n          raw = await (candidate as (value: unknown) => unknown).call(this.errors, error);\n          break;\n        }\n      }\n    }\n    const status =\n      extractMappedStatus(raw) ??\n      errorStatus(error) ??\n      (error instanceof ValidationError ? 400 : 500);\n    const body = extractMappedBody(raw) ?? errorBody(error) ?? internalErrorBody();\n    return { status, body };\n  }\n}\n<<<END FILE>>>\n<<<FILE path="src/application/orders/OrderListQuery.ts">>>
import {\n  ListOrdersInput as ListOrdersQueryInput,\n  Order,\n  OrderListCriteria as ListOrdersCriteria,\n  OrderStatus,\n} from '../../domain/orders/Order';\nimport {\n  InvalidCursorError,\n  ValidationError,\n  ValidationErrorDetail,\n} from '../../domain/orders/errors';\nimport {\n  CreateOrderCursorInput,\n  OrderCursorCodec,\n} from '../../domain/orders/OrderCursor';\nimport {\n  OrderCursorPosition,\n  OrderListQueryPolicy,\n  OrderReadStrategy,\n} from '../../domain/orders/OrderListQueryPolicy';\n\nconst DEFAULT_LIMIT = 20;\nconst MAX_LIMIT = 100;\nconst STATUS_INDEX_NAME = 'status-createdAt-index';\nconst DEFAULT_CURSOR_SECRET = 'orders-cursor-local-signing-key';\nconst ALLOWED_STATUSES: readonly OrderStatus[] = [\n  'PENDING',\n  'CONFIRMED',\n  'SHIPPED',\n  'DELIVERED',\n  'CANCELLED',\n];\n\nexport class InvalidOrderQueryError extends ValidationError {\n  constructor(\n    message = 'La consulta de órdenes no es válida.',\n    details: readonly ValidationErrorDetail[] = [],\n  ) {\n    super(message, details, 'INVALID_ORDER_QUERY');\n    this.name = 'InvalidOrderQueryError';\n  }\n}\n\nexport class InvalidOrderCursorError extends InvalidCursorError {\n  constructor(message = 'El cursor de paginación no es válido para esta consulta.') {\n    super(message);\n    this.name = 'InvalidOrderCursorError';\n  }\n}\n\nexport interface OrderListQueryOptions {\n  cursorCodec?: OrderCursorCodec;\n  secret?: string;\n  cursorSecret?: string;\n  ttlSeconds?: number;\n  now?: () => number;\n}\n\nexport class OrderListQuery implements OrderListQueryPolicy {\n  private readonly cursorCodec: OrderCursorCodec;\n\n  constructor(\n    codecOrOptions: OrderCursorCodec | OrderListQueryOptions = {},\n    extraOptions: OrderListQueryOptions = {},\n  ) {\n    if (codecOrOptions instanceof OrderCursorCodec) {\n      this.cursorCodec = codecOrOptions;\n      return;\n    }\n    const options: OrderListQueryOptions = { ...codecOrOptions, ...extraOptions };\n    if (options.cursorCodec !== undefined) {\n      this.cursorCodec = options.cursorCodec;\n      return;\n    }\n    this.cursorCodec = new OrderCursorCodec({\n      secret: options.cursorSecret ?? options.secret ?? DEFAULT_CURSOR_SECRET,\n      ttlSeconds: options.ttlSeconds,\n      now: options.now,\n    });\n  }\n\n  public parse(input: ListOrdersQueryInput): ListOrdersCriteria {\n    const criteria = this.normalize(input);\n    if (criteria.cursor !== undefined) {\n      this.readCursor(criteria.cursor, criteria);\n    }\n    return criteria;\n  }\n\n  public nextCursor(items: Order[], criteria: ListOrdersCriteria): string | undefined {\n    if (!Array.isArray(items) || items.length <= criteria.limit) {\n      return undefined;\n    }\n    const lastVisible = items[criteria.limit - 1];\n    if (lastVisible === undefined) {\n      return undefined;\n    }\n    const lastEvaluatedKey = this.buildLastEvaluatedKey(lastVisible, criteria);\n    if (lastEvaluatedKey === undefined) {\n      return undefined;\n    }\n    return this.createCursor(criteria, lastEvaluatedKey, this.selectStrategy(criteria));\n  }\n\n  public normalize(query: ListOrdersQueryInput): ListOrdersCriteria {\n    const source = query ?? {};\n    const details: ValidationErrorDetail[] = [];\n    const limit = this.normalizeLimit(source.limit, details);\n    const status = this.normalizeStatus(source.status);\n    const customerId = this.normalizeCustomerId(source.customerId);\n    const cursor = this.normalizeCursor(source.cursor, details);\n    if (details.length > 0) {\n      throw new InvalidOrderQueryError('La consulta de órdenes no es válida.', details);\n    }\n    const criteria: ListOrdersCriteria = { limit };\n    if (status !== undefined) {\n      criteria.status = status;\n    }\n    if (customerId !== undefined) {\n      criteria.customerId = customerId;\n    }\n    if (cursor !== undefined) {\n      criteria.cursor = cursor;\n    }\n    return this.attachStrategy(criteria);\n  }\n\n  public selectStrategy(query: ListOrdersCriteria): OrderReadStrategy {\n    return query.status !== undefined\n      ? OrderReadStrategy.STATUS_CREATED_AT_INDEX\n      : OrderReadStrategy.BOUNDED_SCAN;\n  }\n\n  public createCursor(\n    query: ListOrdersCriteria,\n    lastEvaluatedKey: Record<string, unknown>,\n    strategy: OrderReadStrategy = this.selectStrategy(query),\n  ): string {\n    const input: CreateOrderCursorInput = {\n      strategy,\n      filters: this.filtersOf(query),\n      lastEvaluatedKey,\n    };\n    return this.cursorCodec.create(input);\n  }\n\n  public readCursor(cursor: string, query: ListOrdersCriteria): OrderCursorPosition {\n    try {\n      const payload = this.cursorCodec.decode(cursor, this.filtersOf(query));\n      const strategy = this.isStrategy(payload.strategy)\n        ? payload.strategy\n        : this.selectStrategy(query);\n      return {\n        strategy,\n        lastEvaluatedKey: payload.lastEvaluatedKey,\n      };\n    } catch (error) {\n      if (error instanceof InvalidOrderCursorError) {\n        throw error;\n      }\n      const message = error instanceof Error && error.message.length > 0 ? error.message : undefined;\n      throw new InvalidOrderCursorError(message);\n    }\n  }\n\n  private normalizeLimit(\n    value: number | undefined,\n    details: ValidationErrorDetail[],\n  ): number {\n    if (value === undefined || value === null) {\n      return DEFAULT_LIMIT;\n    }\n    const numeric = typeof value === 'number' ? value : Number(value);\n    if (!Number.isInteger(numeric) || numeric < 1 || numeric > MAX_LIMIT) {\n      details.push({\n        field: 'limit',\n        message: 'El límite debe ser un entero entre 1 y 100.',\n      });\n      return DEFAULT_LIMIT;\n    }\n    return numeric;\n  }\n\n  private normalizeStatus(value: string | undefined): OrderStatus | undefined {\n    if (typeof value !== 'string') {\n      return undefined;\n    }\n    const candidate = value.trim().toUpperCase();\n    return (ALLOWED_STATUSES as readonly string[]).includes(candidate)\n      ? (candidate as OrderStatus)\n      : undefined;\n  }\n\n  private normalizeCustomerId(value: string | undefined): string | undefined {\n    if (typeof value !== 'string') {\n      return undefined;\n    }\n    const trimmed = value.trim();\n    return trimmed.length > 0 ? trimmed : undefined;\n  }\n\n  private normalizeCursor(\n    value: string | undefined,\n    details: ValidationErrorDetail[],\n  ): string | undefined {\n    if (value === undefined || value === null) {\n      return undefined;\n    }\n    if (typeof value !== 'string') {\n      details.push({ field: 'cursor', message: 'El cursor debe ser un texto opaco.' });\n      return undefined;\n    }\n    const trimmed = value.trim();\n    return trimmed.length > 0 ? trimmed : undefined;\n  }\n\n  private attachStrategy(criteria: ListOrdersCriteria): ListOrdersCriteria {\n    const strategy = this.selectStrategy(criteria);\n    const indexName =\n      strategy === OrderReadStrategy.STATUS_CREATED_AT_INDEX ? STATUS_INDEX_NAME : undefined;\n    const extra: Record<string, unknown> = {\n      strategy,\n      readStrategy: strategy,\n      queryStrategy: strategy,\n    };\n    if (indexName !== undefined) {\n      extra.indexName = indexName;\n    }\n    for (const [key, value] of Object.entries(extra)) {\n      Object.defineProperty(criteria, key, {\n        value,\n        enumerable: false,\n        configurable: true,\n        writable: false,\n      });\n    }\n    return criteria;\n  }\n\n  private filtersOf(query: ListOrdersCriteria): { status?: string; customerId?: string } {\n    const filters: { status?: string; customerId?: string } = {};\n    if (query.status !== undefined) {\n      filters.status = query.status;\n    }\n    if (query.customerId !== undefined) {\n      filters.customerId = query.customerId;\n    }\n    return filters;\n  }\n\n  private buildLastEvaluatedKey(\n    order: Order,\n    criteria: ListOrdersCriteria,\n  ): Record<string, unknown> | undefined {\n    if (typeof order.orderId !== 'string' || order.orderId.length === 0) {\n      return undefined;\n    }\n    const key: Record<string, unknown> = { orderId: order.orderId };\n    if (this.selectStrategy(criteria) === OrderReadStrategy.STATUS_CREATED_AT_INDEX) {\n      if (typeof order.status === 'string') {\n        key.status = order.status;\n      }\n      if (typeof order.createdAt === 'string') {\n        key.createdAt = order.createdAt;\n      }\n    }\n    return key;\n  }\n\n  private isStrategy(value: string): value is OrderReadStrategy {\n    return (\n      value === OrderReadStrategy.STATUS_CREATED_AT_INDEX ||\n      value === OrderReadStrategy.BOUNDED_SCAN\n    );\n  }\n}\n<<<END FILE>>>\n<<<FILE path="src/acceptance/f2.test.ts">>>
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';\nimport type { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';\nimport { OrdersController } from '../infrastructure/http/OrdersController';\nimport { OrderService } from '../application/orders/OrderService';\nimport {\n  DynamoOrderRepository,\n  OrderRepositoryUnavailableError,\n} from '../infrastructure/dynamodb/DynamoOrderRepository';\nimport {\n  CreateOrderInput,\n  Order,\n  OrderItem,\n  OrderListCriteria,\n  OrderPage,\n  UpdateOrderInput,\n} from '../domain/orders/Order';\nimport { OrderNotFoundError, ValidationError } from '../domain/orders/errors';\nimport { OrderRepository, OrderRepositoryPage } from '../domain/orders/OrderRepository';\nimport { Orders } from '../domain/orders/Orders';\nimport {\n  OrderListQueryPolicy,\n  OrderReadStrategy,\n} from '../domain/orders/OrderListQueryPolicy';\nimport { HttpRouter, HttpRequest, HttpResponse } from '../application/http/HttpRouter';\nimport { OrderErrorHttpMapper } from '../application/http/OrderErrorHttpMapper';\n\nfunction makeOrder(overrides: Partial<Order> = {}): Order {\n  const items: OrderItem[] = [\n    { productId: 'product-1', quantity: 2, unitPriceInCents: 1500 },\n  ];\n  return {\n    orderId: 'order-1',\n    customerId: 'customer-1',\n    status: 'PENDING',\n    items,\n    totalInCents: 3000,\n    createdAt: '2026-01-01T00:00:00.000Z',\n    updatedAt: '2026-01-01T00:00:00.000Z',\n    version: 1,\n    ...overrides,\n  };\n}\n\nfunction makeStoredItem(overrides: Record<string, unknown> = {}): Record<string, unknown> {\n  return {\n    orderId: 'order-1',\n    customerId: 'customer-1',\n    status: 'PENDING',\n    items: [{ productId: 'product-1', quantity: 2, unitPriceInCents: 1500 }],\n    totalInCents: 3000,\n    createdAt: '2026-01-01T00:00:00.000Z',\n    updatedAt: '2026-01-01T00:00:00.000Z',\n    version: 1,\n    ...overrides,\n  };\n}\n\nclass TestHttpResponse {\n  public statusCode = 200;\n  public body: unknown;\n  public headers: Record<string, string> = {};\n\n  public status(code: number): this {\n    this.statusCode = code;\n    return this;\n  }\n\n  public json(payload: unknown): this {\n    this.body = payload;\n    return this;\n  }\n\n  public send(payload?: unknown): this {\n    this.body = payload;\n    return this;\n  }\n\n  public end(): this {\n    return this;\n  }\n\n  public set(field: string, value: string): this {\n    this.headers[field.toLowerCase()] = value;\n    return this;\n  }\n}\n\nclass TestHttpRouter {\n  public readonly routes: Array<{\n    method: string;\n    path: string;\n    handler: (req: HttpRequest, res: HttpResponse) => Promise<void>;\n  }> = [];\n\n  public get(path: string, handler: (req: HttpRequest, res: HttpResponse) => Promise<void>): void {\n    this.add('GET', path, handler);\n  }\n\n  public post(path: string, handler: (req: HttpRequest, res: HttpResponse) => Promise<void>): void {\n    this.add('POST', path, handler);\n  }\n\n  public put(path: string, handler: (req: HttpRequest, res: HttpResponse) => Promise<void>): void {\n    this.add('PUT', path, handler);\n  }\n\n  public patch(path: string, handler: (req: HttpRequest, res: HttpResponse) => Promise<void>): void {\n    this.add('PATCH', path, handler);\n  }\n\n  public delete(path: string, handler: (req: HttpRequest, res: HttpResponse) => Promise<void>): void {\n    this.add('DELETE', path, handler);\n  }\n\n  private add(\n    method: string,\n    path: string,\n    handler: (req: HttpRequest, res: HttpResponse) => Promise<void>,\n  ): void {\n    this.routes.push({ method, path, handler });\n  }\n}\n\nclass FakeOrderRepository implements OrderRepository {\n  public readonly created: Order[] = [];\n  public readonly updated: Array<{ order: Order; expectedVersion: number }> = [];\n  public readonly deleted: Array<{ orderId: string; expectedVersion: number }> = [];\n  public readonly orders = new Map<string, Order>();\n  public listResult: OrderRepositoryPage = { items: [], limit: 20 };\n  public lastCriteria?: OrderListCriteria;\n\n  public async create(order: Order): Promise<void> {\n    this.created.push(order);\n    this.orders.set(order.orderId, order);\n  }\n\n  public async findById(orderId: string): Promise<Order | null> {\n    return this.orders.get(orderId) ?? null;\n  }\n\n  public async list(criteria: OrderListCriteria): Promise<OrderRepositoryPage> {\n    this.lastCriteria = criteria;\n    return this.listResult;\n  }\n\n  public async update(order: Order, expectedVersion: number): Promise<void> {\n    this.updated.push({ order, expectedVersion });\n    this.orders.set(order.orderId, order);\n  }\n\n  public async delete(orderId: string, expectedVersion: number): Promise<void> {\n    this.deleted.push({ orderId, expectedVersion });\n    this.orders.delete(orderId);\n  }\n}\n\ninterface SentCommand {\n  name: string;\n  input: Record<string, unknown>;\n}\n\nclass FakeDocumentClient {\n  public readonly sent: SentCommand[] = [];\n\n  constructor(private readonly responder: (command: SentCommand) => unknown) {}\n\n  public async send(command: { constructor?: { name?: string }; input?: Record<string, unknown> }): Promise<unknown> {\n    const sent: SentCommand = {\n      name: command?.constructor?.name ?? 'UnknownCommand',\n      input: command?.input ?? {},\n    };\n    this.sent.push(sent);\n    return this.responder(sent);\n  }\n}\n\nfunction asDocumentClient(fake: FakeDocumentClient): DynamoDBDocumentClient {\n  return fake as unknown as DynamoDBDocumentClient;\n}\n\nfunction asRequest(value: unknown): HttpRequest {\n  return value as HttpRequest;\n}\n\nfunction asResponse(value: TestHttpResponse): HttpResponse {\n  return value as unknown as HttpResponse;\n}\n\nfunction newController(): {\n  controller: OrdersController;\n  orders: jest.Mocked<Orders>;\n  mapper: { map: jest.Mock };\n} {\n  const orders: jest.Mocked<Orders> = {\n    createOrder: jest.fn(),\n    listOrders: jest.fn(),\n    getOrder: jest.fn(),\n    updateOrder: jest.fn(),\n    deleteOrder: jest.fn(),\n  };\n  const mapper = { map: jest.fn() };\n  const controller = new OrdersController(\n    orders,\n    mapper as unknown as OrderErrorHttpMapper,\n  );\n  return { controller, orders, mapper };\n}\n\ndescribe('OrderService', () => {\n  it('Crea una orden pendiente y calcula el total', async () => {\n    const repository = new FakeOrderRepository();\n    const service = new OrderService(repository);\n    const input: CreateOrderInput = {\n      customerId: 'customer-1',\n      items: [\n        { productId: 'product-1', quantity: 2, unitPriceInCents: 1500 },\n        { productId: 'product-2', quantity: 1, unitPriceInCents: 500 },\n      ],\n    };\n\n    const order = await service.createOrder(input);\n\n    expect(order.totalInCents).toBe(3500);\n    expect(order.status).toBe('PENDING');\n    expect(order.orderId.length).toBeGreaterThan(0);\n    expect(Number.isNaN(Date.parse(order.createdAt))).toBe(false);\n    expect(Number.isNaN(Date.parse(order.updatedAt))).toBe(false);\n    expect(repository.created).toHaveLength(1);\n    expect(repository.created[0].totalInCents).toBe(3500);\n  });\n\n  it('Aplica una transición de estado válida', async () => {\n    const repository = new FakeOrderRepository();\n    const existing = makeOrder({ status: 'PENDING', version: 1 });\n    repository.orders.set(existing.orderId, existing);\n    const service = new OrderService(repository);\n\n    const updated = await service.updateOrder(existing.orderId, {\n      version: 1,\n      status: 'CONFIRMED',\n    });\n\n    expect(updated.status).toBe('CONFIRMED');\n    expect(repository.updated).toHaveLength(1);\n    expect(repository.updated[0].order.status).toBe('CONFIRMED');\n  });\n\n  it('Normaliza la consulta antes de listar', async () => {\n    const repository = new FakeOrderRepository();\n    const criteria: OrderListCriteria = { status: 'CONFIRMED', limit: 7 };\n    const page: OrderPage = {\n      items: [makeOrder({ status: 'CONFIRMED' })],\n      limit: 7,\n      nextCursor: 'next-cursor',\n    };\n    repository.listResult = page;\n    const policy: OrderListQueryPolicy = {\n      normalize: jest.fn().mockReturnValue(criteria),\n      selectStrategy: jest.fn().mockReturnValue(OrderReadStrategy.STATUS_CREATED_AT_INDEX),\n      createCursor: jest.fn(),\n      readCursor: jest.fn(),\n    };\n    const service = new OrderService(repository, policy);\n\n    const result = await service.listOrders({ status: 'CONFIRMED' });\n\n    expect(policy.normalize).toHaveBeenCalledWith({ status: 'CONFIRMED' });\n    expect(repository.lastCriteria).toBe(criteria);\n    expect(result).toBe(page);\n  });\n\n  it('Rechaza ítems inválidos', async () => {\n    const repository = new FakeOrderRepository();\n    const service = new OrderService(repository);\n\n    const withoutItems = await service\n      .createOrder({ customerId: 'customer-1', items: [] })\n      .then(() => undefined)\n      .catch((error) => error);\n    const invalidQuantity = await service\n      .createOrder({\n        customerId: 'customer-1',\n        items: [{ productId: 'product-1', quantity: 0, unitPriceInCents: 100 }],\n      })\n      .then(() => undefined)\n      .catch((error) => error);\n\n    expect(withoutItems).toBeInstanceOf(ValidationError);\n    expect(invalidQuantity).toBeInstanceOf(ValidationError);\n    expect(repository.created).toHaveLength(0);\n  });\n\n  it('Rechaza una transición inválida', async () => {\n    const repository = new FakeOrderRepository();\n    const existing = makeOrder({ status: 'DELIVERED', version: 2 });\n    repository.orders.set(existing.orderId, existing);\n    const service = new OrderService(repository);\n\n    const error = await service\n      .updateOrder(existing.orderId, { version: 2, status: 'PENDING' })\n      .then(() => undefined)\n      .catch((failure) => failure);\n\n    expect(error).toBeInstanceOf(Error);\n    const name = (error as Error).name;\n    const message = (error as Error).message;\n    expect(\n      ['InvalidOrderTransitionError', 'InvalidOrderStateTransitionError'].includes(name) ||\n        /transici|estado/i.test(message),\n    ).toBe(true);\n    expect(repository.updated).toHaveLength(0);\n  });\n\n  it('Informa una orden inexistente', async () => {\n    const repository = new FakeOrderRepository();\n    const service = new OrderService(repository);\n\n    const getError = await service\n      .getOrder('missing-order')\n      .then(() => undefined)\n      .catch((error) => error);\n    const updateError = await service\n      .updateOrder('missing-order', { version: 1, status: 'CONFIRMED' })\n      .then(() => undefined)\n      .catch((error) => error);\n\n    expect(getError).toBeInstanceOf(OrderNotFoundError);\n    expect(updateError).toBeInstanceOf(OrderNotFoundError);\n    expect(repository.updated).toHaveLength(0);\n  });\n});\n\ndescribe('DynamoOrderRepository', () => {\n  it('Guarda sin sobrescribir otra orden', async () => {\n    const client = new FakeDocumentClient(() => ({}));\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n    const order = makeOrder();\n\n    await repository.save(order);\n\n    const put = client.sent.find((command) => command.name.includes('Put'));\n    expect(put).toBeDefined();\n    expect(put?.input.TableName).toBe('Orders');\n    expect(put?.input.Item).toMatchObject({ orderId: order.orderId, customerId: order.customerId });\n    expect(String(put?.input.ConditionExpression)).toContain('attribute_not_exists');\n    expect(String(put?.input.ConditionExpression)).toContain('orderId');\n  });\n\n  it('Recupera y mapea una orden', async () => {\n    const stored = makeStoredItem({\n      status: 'CONFIRMED',\n      version: 3,\n      items: [{ productId: 'product-1', quantity: 2, unitPriceInCents: 1500 }],\n      totalInCents: 3000,\n    });\n    const client = new FakeDocumentClient((command) =>\n      command.name.includes('Get') ? { Item: stored } : {},\n    );\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n\n    const order = await repository.findById('order-1');\n\n    const get = client.sent.find((command) => command.name.includes('Get'));\n    expect(get?.input.Key).toEqual({ orderId: 'order-1' });\n    expect(order).not.toBeNull();\n    expect(order?.orderId).toBe('order-1');\n    expect(order?.status).toBe('CONFIRMED');\n    expect(order?.items).toHaveLength(1);\n    expect(order?.items[0]).toMatchObject({ productId: 'product-1', quantity: 2 });\n    expect(order?.totalInCents).toBe(3000);\n  });\n\n  it('Actualiza con condición de existencia', async () => {\n    const stored = makeStoredItem({ status: 'CONFIRMED', version: 2 });\n    const client = new FakeDocumentClient((command) =>\n      command.name.includes('Update') ? { Attributes: stored } : {},\n    );\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n    const order = makeOrder({ status: 'CONFIRMED', version: 1 });\n\n    const updated = await repository.update(order);\n\n    const update = client.sent.find((command) => command.name.includes('Update'));\n    expect(update?.input.Key).toEqual({ orderId: 'order-1' });\n    expect(String(update?.input.ConditionExpression)).toContain('attribute_exists');\n    expect(updated).toBeDefined();\n    expect((updated as Order).version).toBeGreaterThanOrEqual(2);\n    expect((updated as Order).status).toBe('CONFIRMED');\n  });\n\n  it('Elimina con confirmación de existencia', async () => {\n    const client = new FakeDocumentClient(() => ({}));\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n\n    await repository.delete('order-1');\n\n    const deletion = client.sent.find((command) => command.name.includes('Delete'));\n    expect(deletion).toBeDefined();\n    expect(deletion?.input.Key).toEqual({ orderId: 'order-1' });\n    expect(String(deletion?.input.ConditionExpression)).toContain('attribute_exists');\n  });\n\n  it('Consulta por estado mediante el índice', async () => {\n    let queryCount = 0;\n    const client = new FakeDocumentClient((command) => {\n      if (command.name.includes('Query')) {\n        queryCount += 1;\n        if (queryCount === 1) {\n          return {\n            Items: [makeStoredItem({ status: 'CONFIRMED' })],\n            LastEvaluatedKey: {\n              orderId: 'order-1',\n              status: 'CONFIRMED',\n              createdAt: '2026-01-01T00:00:00.000Z',\n            },\n          };\n        }\n        return { Items: [] };\n      }\n      if (command.name.includes('Scan')) {\n        return { Items: [] };\n      }\n      return {};\n    });\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n\n    const firstPage = await repository.list({ status: 'CONFIRMED', limit: 10 });\n    expect(firstPage.nextCursor).toEqual(expect.any(String));\n\n    const firstQuery = client.sent.find((command) => command.name.includes('Query'));\n    expect(firstQuery?.input.IndexName).toBe('status-createdAt-index');\n    expect(firstQuery?.input.Limit).toBe(10);\n    expect(String(firstQuery?.input.KeyConditionExpression)).toContain('status');\n\n    await repository.list({\n      status: 'CONFIRMED',\n      limit: 10,\n      cursor: firstPage.nextCursor,\n    });\n\n    const queries = client.sent.filter((command) => command.name.includes('Query'));\n    expect(queries).toHaveLength(2);\n    expect(queries[1].input.ExclusiveStartKey).toBeDefined();\n    expect(queries[1].input.ExclusiveStartKey).toMatchObject({ orderId: 'order-1' });\n    expect(client.sent.some((command) => command.name.includes('Scan'))).toBe(false);\n  });\n\n  it('Traduce una condición fallida', async () => {\n    const conditional = new ConditionalCheckFailedException({\n      message: 'The conditional request failed',\n      $metadata: {},\n    });\n    const client = new FakeDocumentClient(() => {\n      throw conditional;\n    });\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n\n    const error = await repository\n      .save(makeOrder())\n      .then(() => undefined)\n      .catch((failure) => failure);\n\n    expect(error).toBeDefined();\n    expect(error).not.toBe(conditional);\n    expect(error).toBeInstanceOf(Error);\n    expect((error as Error).name).not.toBe('ConditionalCheckFailedException');\n    expect([\n      'DuplicateOrderError',\n      'OrderConflictError',\n      'OrderVersionConflictError',\n      'OrderNotFoundError',\n    ]).toContain((error as Error).name);\n  });\n\n  it('Aísla un fallo del cliente', async () => {\n    const client = new FakeDocumentClient(() => {\n      throw new Error('connect ECONNREFUSED 127.0.0.1:8000');\n    });\n    const repository = new DynamoOrderRepository(asDocumentClient(client), 'Orders');\n\n    const error = await repository\n      .findById('order-1')\n      .then(() => undefined)\n      .catch((failure) => failure);\n\n    expect(error).toBeInstanceOf(OrderRepositoryUnavailableError);\n  });\n});\n\ndescribe('OrdersController', () => {\n  it('Registra el contrato REST completo', () => {\n    const { controller } = newController();\n    const router = new TestHttpRouter();\n\n    controller.register(router as unknown as HttpRouter);\n\n    const routes = router.routes.map((route) => route.method + ' ' + route.path);\n    expect(routes).toEqual(\n      expect.arrayContaining([\n        'POST /orders',\n        'GET /orders',\n        'GET /orders/:orderId',\n        'PATCH /orders/:orderId',\n        'DELETE /orders/:orderId',\n      ]),\n    );\n    expect(routes).toContain('PUT /orders/:orderId');\n  });\n\n  it('Crea una orden y responde 201', async () => {\n    const { controller, orders } = newController();\n    const order = makeOrder();\n    orders.createOrder.mockResolvedValue(order);\n    const request = asRequest({\n      body: {\n        customerId: 'customer-1',\n        items: [{ productId: 'product-1', quantity: 2, unitPriceInCents: 1500 }],\n      },\n    });\n    const response = new TestHttpResponse();\n\n    await controller.create(request, asResponse(response));\n\n    expect(orders.createOrder).toHaveBeenCalledWith({\n      customerId: 'customer-1',\n      items: [{ productId: 'product-1', quantity: 2, unitPriceInCents: 1500 }],\n    });\n    expect(response.statusCode).toBe(201);\n    expect(response.headers.location).toBe('/orders/order-1');\n    expect(response.body).toMatchObject({\n      orderId: 'order-1',\n      status: 'PENDING',\n      totalInCents: 3000,\n    });\n  });\n\n  it('Elimina una orden y responde 204', async () => {\n    const { controller, orders } = newController();\n    orders.deleteOrder.mockResolvedValue(undefined);\n    const request = asRequest({ params: { orderId: 'order-1' }, query: {} });\n    const response = new TestHttpResponse();\n\n    await controller.remove(request, asResponse(response));\n\n    expect(orders.deleteOrder).toHaveBeenCalledTimes(1);\n    expect(orders.deleteOrder.mock.calls[0][0]).toBe('order-1');\n    expect(response.statusCode).toBe(204);\n    expect(response.body).toBeUndefined();\n  });\n\n  it('Rechaza una solicitud mal formada', async () => {\n    const { controller, orders } = newController();\n    const createResponse = new TestHttpResponse();\n    const updateResponse = new TestHttpResponse();\n\n    await controller.create(\n      asRequest({ body: { customerId: '', items: [] } }),\n      asResponse(createResponse),\n    );\n    await controller.update(\n      asRequest({ params: { orderId: 'order-1' }, body: { status: 'CONFIRMED' } }),\n      asResponse(updateResponse),\n    );\n\n    expect(orders.createOrder).not.toHaveBeenCalled();\n    expect(orders.updateOrder).not.toHaveBeenCalled();\n    expect(createResponse.statusCode).toBe(400);\n    expect(updateResponse.statusCode).toBe(400);\n    const createBody = createResponse.body as {\n      error: { details?: Array<{ field: string; message: string }> };\n    };\n    const updateBody = updateResponse.body as {\n      error: { details?: Array<{ field: string; message: string }> };\n    };\n    expect(createBody.error.details?.length).toBeGreaterThan(0);\n    expect(updateBody.error.details?.length).toBeGreaterThan(0);\n  });\n\n  it('Delega una orden inexistente al mapeador', async () => {\n    const { controller, orders, mapper } = newController();\n    const notFound = new OrderNotFoundError('missing-order');\n    orders.getOrder.mockRejectedValue(notFound);\n    mapper.map.mockReturnValue({\n      statusCode: 404,\n      body: {\n        error: {\n          code: 'ORDER_NOT_FOUND',\n          message: 'La orden no existe.',\n          retryable: false,\n        },\n      },\n    });\n    const response = new TestHttpResponse();\n\n    await controller.getById(\n      asRequest({ params: { orderId: 'missing-order' } }),\n      asResponse(response),\n    );\n\n    expect(mapper.map).toHaveBeenCalledWith(notFound);\n    expect(response.statusCode).toBe(404);\n    expect(JSON.stringify(response.body)).not.toContain('stack');\n    expect(JSON.stringify(response.body)).not.toContain('at OrdersController');\n  });\n});\n<<<END FILE>>>\n<<<FILE path="src/acceptance/f3.test.ts">>>\nimport { Order } from '../domain/orders/Order';\nimport { OrderReadStrategy } from '../domain/orders/OrderListQueryPolicy';\nimport {\n  InvalidOrderCursorError,\n  InvalidOrderQueryError,\n  OrderListQuery,\n} from '../application/orders/OrderListQuery';\n\nfunction makeOrder(orderId: string, status: Order['status'] = 'PENDING'): Order {\n  return {\n    orderId,\n    customerId: 'customer-1',\n    status,\n    items: [{ productId: 'product-1', quantity: 1, unitPriceInCents: 1000 }],\n    totalInCents: 1000,\n    createdAt: '2026-01-01T00:00:00.000Z',\n    updatedAt: '2026-01-01T00:00:00.000Z',\n    version: 1,\n  };\n}\n\nfunction capture(action: () => unknown): unknown {\n  try {\n    action();\n    return undefined;\n  } catch (error) {\n    return error;\n  }\n}\n\ndescribe('OrderListQuery', () => {\n  it('Aplica paginación acotada por defecto', () => {\n    const query = new OrderListQuery();\n\n    const criteria = query.parse({});\n\n    expect(criteria.limit).toBe(20);\n    expect(criteria.cursor).toBeUndefined();\n    expect(query.selectStrategy(criteria)).toBe(OrderReadStrategy.BOUNDED_SCAN);\n  });\n\n  it('Selecciona el índice de estado', () => {\n    const query = new OrderListQuery();\n\n    const criteria = query.parse({ status: 'CONFIRMED', limit: 10 });\n\n    expect(criteria.status).toBe('CONFIRMED');\n    expect(criteria.limit).toBe(10);\n    expect(query.selectStrategy(criteria)).toBe(OrderReadStrategy.STATUS_CREATED_AT_INDEX);\n    expect((criteria as unknown as { indexName?: string }).indexName).toBe(\n      'status-createdAt-index',\n    );\n  });\n\n  it('Emite cursor solo cuando hay página siguiente', () => {\n    const query = new OrderListQuery();\n    const criteria = query.parse({ status: 'PENDING', limit: 2 });\n    const exactPage = [makeOrder('order-1'), makeOrder('order-2')];\n    const extraPage = [...exactPage, makeOrder('order-3')];\n\n    expect(query.nextCursor(exactPage, criteria)).toBeUndefined();\n\n    const cursor = query.nextCursor(extraPage, criteria);\n    expect(typeof cursor).toBe('string');\n    expect(cursor).not.toContain('order-1');\n\n    const nextCriteria = query.parse({ status: 'PENDING', limit: 2, cursor });\n    expect(nextCriteria.cursor).toBe(cursor);\n  });\n\n  it('Rechaza un límite fuera de rango', () => {\n    const query = new OrderListQuery();\n\n    const zero = capture(() => query.parse({ limit: 0 }));\n    const excessive = capture(() => query.parse({ limit: 101 }));\n\n    expect(zero).toBeInstanceOf(InvalidOrderQueryError);\n    expect(excessive).toBeInstanceOf(InvalidOrderQueryError);\n  });\n\n  it('Rechaza un cursor de otro filtro', () => {\n    const query = new OrderListQuery();\n    const pendingCriteria = query.parse({ status: 'PENDING', limit: 2 });\n    const cursor = query.nextCursor(\n      [makeOrder('order-1'), makeOrder('order-2'), makeOrder('order-3')],\n      pendingCriteria,\n    );\n    expect(typeof cursor).toBe('string');\n\n    const error = capture(() =>\n      query.parse({ status: 'CONFIRMED', limit: 2, cursor: cursor as string }),\n    );\n\n    expect(error).toBeInstanceOf(InvalidOrderCursorError);\n  });\n});\n<<<END FILE>>>\n<<<DEPENDENCIES>>>\n[\n  { \"name\": \"@aws-sdk/client-dynamodb\", \"reason\": \"DynamoOrderRepository y la prueba de traducción de ConditionalCheckFailedException usan el SDK de DynamoDB.\" },\n  { \"name\": \"@aws-sdk/lib-dynamodb\", \"reason\": \"El adaptador y repositorio de órdenes usan DynamoDBDocumentClient y los comandos del document client.\" }\n]\n<<<END DEPENDENCIES>>>

// === ARCHIVO: app/src/acceptance/f1.test.ts ===
import {
  CreateTableCommand,
  DescribeTableCommand,
} from '@aws-sdk/client-dynamodb';
import type { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  IncompatibleOrdersTableError,
  OrdersTableProvisioner,
  OrdersTableProvisioningError,
} from '../application/provisioning/OrdersTableProvisioner';
import type { DynamoDbTableAdmin } from '../domain/provisioning/DynamoDbTableAdmin';
import type { OrdersTableSchema } from '../domain/provisioning/OrdersTableSchema';
import type { TableDescription } from '../domain/provisioning/TableDescription';
import {
  DynamoDbInfrastructureError,
  DynamoDbTableAdminAdapter,
} from '../infrastructure/dynamodb/DynamoDbTableAdminAdapter';

const schemaDefinition = {
  tableName: 'orders',
  billingMode: 'PAY_PER_REQUEST',
  attributeDefinitions: [
    { attributeName: 'orderId', attributeType: 'S' },
    { attributeName: 'status', attributeType: 'S' },
    { attributeName: 'createdAt', attributeType: 'S' },
  ],
  keySchema: [{ attributeName: 'orderId', keyType: 'HASH' }],
  globalSecondaryIndexes: [
    {
      indexName: 'status-createdAt-index',
      keySchema: [
        { attributeName: 'status', keyType: 'HASH' },
        { attributeName: 'createdAt', keyType: 'RANGE' },
      ],
      projection: { projectionType: 'ALL' },
    },
  ],
};

const schema = schemaDefinition as unknown as OrdersTableSchema;

function activeTable(
  overrides: Record<string, unknown> = {},
): TableDescription {
  return {
    ...schemaDefinition,
    exists: true,
    status: 'ACTIVE',
    tableStatus: 'ACTIVE',
    ...overrides,
  } as unknown as TableDescription;
}

function adminWith(
  describe: jest.Mock,
  create: jest.Mock,
  waitUntilActive: jest.Mock,
): DynamoDbTableAdmin {
  return {
    describe,
    create,
    waitUntilActive,
  } as unknown as DynamoDbTableAdmin;
}

describe('OrdersTableProvisioner', () => {
  it('Crea la tabla ausente con el esquema acordado', async () => {
    const active = activeTable();
    const describe = jest.fn().mockResolvedValue(null);
    const create = jest.fn().mockResolvedValue(undefined);
    const waitUntilActive = jest.fn().mockResolvedValue(active);
    const provisioner = new OrdersTableProvisioner(
      adminWith(describe, create, waitUntilActive),
      schema,
    );

    await expect(provisioner.ensureTable()).resolves.toBe(active);
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith(schema);
    expect(waitUntilActive).toHaveBeenCalledTimes(1);
  });

  it('Reutiliza una tabla compatible', async () => {
    const existing = activeTable();
    const describe = jest.fn().mockResolvedValue(existing);
    const create = jest.fn().mockResolvedValue(undefined);
    const waitUntilActive = jest.fn();
    const provisioner = new OrdersTableProvisioner(
      adminWith(describe, create, waitUntilActive),
      schema,
    );

    await expect(provisioner.ensureTable()).resolves.toBe(existing);
    expect(create).not.toHaveBeenCalled();
    expect(waitUntilActive).not.toHaveBeenCalled();
  });

  it('Rechaza una tabla incompatible', async () => {
    const incompatible = activeTable({
      keySchema: [{ attributeName: 'legacyId', keyType: 'HASH' }],
    });
    const describe = jest.fn().mockResolvedValue(incompatible);
    const create = jest.fn().mockResolvedValue(undefined);
    const waitUntilActive = jest.fn();
    const provisioner = new OrdersTableProvisioner(
      adminWith(describe, create, waitUntilActive),
      schema,
    );

    const error = await provisioner.ensureTable().then(
      () => null,
      (reason: unknown) => reason,
    );

    expect(error).toBeInstanceOf(IncompatibleOrdersTableError);
    expect((error as Error).name).toBe('IncompatibleOrdersTableError');
    expect(create).not.toHaveBeenCalled();
    expect(waitUntilActive).not.toHaveBeenCalled();
  });

  it('Propaga un fallo de aprovisionamiento', async () => {
    const cause = new Error('AccessDenied');
    const describe = jest.fn().mockResolvedValue(null);
    const create = jest.fn().mockRejectedValue(cause);
    const waitUntilActive = jest.fn();
    const provisioner = new OrdersTableProvisioner(
      adminWith(describe, create, waitUntilActive),
      schema,
    );

    const error = await provisioner.ensureTable().then(
      () => null,
      (reason: unknown) => reason,
    );

    expect(error).toBeInstanceOf(OrdersTableProvisioningError);
    expect((error as Error).name).toBe('OrdersTableProvisioningError');
    expect((error as { cause?: unknown }).cause).toBe(cause);
    expect(waitUntilActive).not.toHaveBeenCalled();
  });
});

describe('DynamoDbTableAdminAdapter', () => {
  it('Traduce el esquema a CreateTable', async () => {
    const send = jest.fn().mockResolvedValue({});
    const client = { send } as unknown as DynamoDBClient;
    const adapter = new DynamoDbTableAdminAdapter(client, 'orders');

    await adapter.create(schema);

    expect(send).toHaveBeenCalledTimes(1);
    const command = send.mock.calls[0][0] as CreateTableCommand;
    expect(command).toBeInstanceOf(CreateTableCommand);
    expect(command.input).toEqual({
      TableName: 'orders',
      AttributeDefinitions: [
        { AttributeName: 'orderId', AttributeType: 'S' },
        { AttributeName: 'status', AttributeType: 'S' },
        { AttributeName: 'createdAt', AttributeType: 'S' },
      ],
      KeySchema: [{ AttributeName: 'orderId', KeyType: 'HASH' }],
      BillingMode: 'PAY_PER_REQUEST',
      GlobalSecondaryIndexes: [
        {
          IndexName: 'status-createdAt-index',
          KeySchema: [
            { AttributeName: 'status', KeyType: 'HASH' },
            { AttributeName: 'createdAt', KeyType: 'RANGE' },
          ],
          Projection: { ProjectionType: 'ALL' },
        },
      ],
    });
  });

  it('Espera hasta que la tabla esté activa', async () => {
    const send = jest
      .fn()
      .mockResolvedValueOnce({
        Table: { TableName: 'orders', TableStatus: 'CREATING' },
      })
      .mockResolvedValueOnce({
        Table: {
          TableName: 'orders',
          TableStatus: 'ACTIVE',
          AttributeDefinitions: schemaDefinition.attributeDefinitions,
          KeySchema: schemaDefinition.keySchema,
          GlobalSecondaryIndexes:
            schemaDefinition.globalSecondaryIndexes,
        },
      });
    const client = { send } as unknown as DynamoDBClient;
    const adapter = new DynamoDbTableAdminAdapter(client, 'orders');

    const description = await adapter.waitUntilActive();

    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[0][0]).toBeInstanceOf(DescribeTableCommand);
    expect(send.mock.calls[1][0]).toBeInstanceOf(DescribeTableCommand);
    expect(description).toMatchObject({
      status: 'ACTIVE',
      tableStatus: 'ACTIVE',
    });
  });

  it('Resuelve una creación concurrente', async () => {
    const inUse = Object.assign(new Error('Table already exists'), {
      name: 'ResourceInUseException',
    });
    const send = jest
      .fn()
      .mockRejectedValueOnce(inUse)
      .mockResolvedValueOnce({
        Table: {
          TableName: 'orders',
          TableStatus: 'ACTIVE',
          AttributeDefinitions: schemaDefinition.attributeDefinitions,
          KeySchema: schemaDefinition.keySchema,
          GlobalSecondaryIndexes:
            schemaDefinition.globalSecondaryIndexes,
        },
      });
    const client = { send } as unknown as DynamoDBClient;
    const adapter = new DynamoDbTableAdminAdapter(client, 'orders');

    await expect(adapter.create(schema)).resolves.toBeUndefined();

    const commands = send.mock.calls.map(([command]) => command);
    const createCommands = commands.filter(
      (command) => command instanceof CreateTableCommand,
    );

    expect(createCommands).toHaveLength(1);
    expect(
      commands.some((command) => command instanceof DescribeTableCommand),
    ).toBe(true);
  });

  it('Marca throttling como reintentable', async () => {
    const throttling = Object.assign(new Error('Rate exceeded'), {
      name: 'ThrottlingException',
    });
    const send = jest.fn().mockRejectedValue(throttling);
    const client = { send } as unknown as DynamoDBClient;
    const adapter = new DynamoDbTableAdminAdapter(client, 'orders');

    const error = await adapter.describe().then(
      () => null,
      (reason: unknown) => reason,
    );

    expect(error).toBeInstanceOf(DynamoDbInfrastructureError);
    expect(error).toMatchObject({
      name: 'DynamoDbInfrastructureError',
      retryable: true,
      operation: 'describe',
    });
    expect((error as { cause?: unknown }).cause).toBe(throttling);
  });
});

// === ARCHIVO: app/src/domain/provisioning/OrdersTableSchema.ts ===
/**
 * Esquema canónico de la tabla de órdenes.
 *
 * Esta definición es la única fuente de verdad compartida por el
 * aprovisionamiento (fase 1) y por la validación de compatibilidad. El
 * dominio no conoce tipos del SDK de AWS: solo describe la forma lógica
 * que la tabla debe tener para que los casos de uso funcionen.
 *
 * La clave primaria usa únicamente orderId como HASH porque el acceso
 * principal es por identificador. Las consultas por estado se resuelven
 * con el índice secundario status-createdAt-index, que combina el estado
 * como HASH y la fecha de creación como RANGE.
 */

/** Nombre por defecto de la tabla cuando no se inyecta configuración. */
export const ORDERS_TABLE_NAME = 'orders';

/** Nombre del índice que soporta las consultas paginadas por estado. */
export const ORDERS_TABLE_STATUS_INDEX_NAME = 'status-createdAt-index';

/** Atributos que forman parte de la clave o de algún índice. */
export const ORDERS_TABLE_PARTITION_KEY = 'orderId';
export const ORDERS_TABLE_STATUS_ATTRIBUTE = 'status';
export const ORDERS_TABLE_CREATED_AT_ATTRIBUTE = 'createdAt';

/** Tipos escalares admitidos por DynamoDB para atributos de clave. */
export type OrdersTableAttributeType = 'S' | 'N' | 'B';

/** Rol de un atributo dentro de una clave o de un índice. */
export type OrdersTableKeyType = 'HASH' | 'RANGE';

/** Tipo de proyección del índice secundario. */
export type OrdersTableProjectionType = 'ALL' | 'KEYS_ONLY' | 'INCLUDE';

/** Modo de facturación soportado por el aprovisionamiento del reto. */
export type OrdersTableBillingMode = 'PAY_PER_REQUEST' | 'PROVISIONED';

/** Definición neutral de un atributo declarado en la tabla. */
export interface OrdersTableAttributeDefinition {
  readonly name: string;
  readonly type: OrdersTableAttributeType;
}

/** Definición neutral de una entrada de KeySchema. */
export interface OrdersTableKeyDefinition {
  readonly attributeName: string;
  readonly keyType: OrdersTableKeyType;
}

/** Definición neutral de un índice secundario global. */
export interface OrdersTableIndexDefinition {
  readonly name: string;
  readonly keys: readonly OrdersTableKeyDefinition[];
  readonly projectionType: OrdersTableProjectionType;
  readonly nonKeyAttributes: readonly string[];
}

/** Capacidad provisionada opcional, solo relevante para tablas PROVISIONED. */
export interface OrdersTableProvisionedThroughput {
  readonly readCapacityUnits: number;
  readonly writeCapacityUnits: number;
}

/**
 * Forma lógica completa que el adaptador de infraestructura traduce a
 * comandos CreateTable. Los nombres de las propiedades son deliberadamente
 * neutrales para que la capa de aplicación no dependa del SDK.
 */
export interface OrdersTableSchema {
  readonly tableName: string;
  readonly attributes: readonly OrdersTableAttributeDefinition[];
  readonly keys: readonly OrdersTableKeyDefinition[];
  readonly indexes: readonly OrdersTableIndexDefinition[];
  readonly billingMode?: OrdersTableBillingMode;
  readonly provisionedThroughput?: OrdersTableProvisionedThroughput;
}

/** Alias semánticos para expresar que el esquema es el contrato del puerto. */
export type OrdersTableDefinition = OrdersTableSchema;
export type OrdersTableContract = OrdersTableSchema;

/**
 * Construye una copia inmutable del esquema para el nombre de tabla indicado.
 * Se devuelve una instancia nueva en cada llamada para que ningún adaptador
 * pueda mutar accidentalmente la definición compartida.
 */
export function createOrdersTableSchema(tableName?: string): OrdersTableSchema {
  const resolvedTableName =
    typeof tableName === 'string' && tableName.trim().length > 0
      ? tableName.trim()
      : ORDERS_TABLE_NAME;

  const attributes: readonly OrdersTableAttributeDefinition[] = [
    { name: ORDERS_TABLE_PARTITION_KEY, type: 'S' },
    { name: ORDERS_TABLE_STATUS_ATTRIBUTE, type: 'S' },
    { name: ORDERS_TABLE_CREATED_AT_ATTRIBUTE, type: 'S' },
  ];

  const keys: readonly OrdersTableKeyDefinition[] = [
    { attributeName: ORDERS_TABLE_PARTITION_KEY, keyType: 'HASH' },
  ];

  const indexes: readonly OrdersTableIndexDefinition[] = [
    {
      name: ORDERS_TABLE_STATUS_INDEX_NAME,
      keys: [
        { attributeName: ORDERS_TABLE_STATUS_ATTRIBUTE, keyType: 'HASH' },
        { attributeName: ORDERS_TABLE_CREATED_AT_ATTRIBUTE, keyType: 'RANGE' },
      ],
      projectionType: 'ALL',
      nonKeyAttributes: [],
    },
  ];

  return {
    tableName: resolvedTableName,
    attributes,
    keys,
    indexes,
    billingMode: 'PAY_PER_REQUEST',
  };
}

/** Esquema por defecto, usado por el comando ensure:orders-table. */
export const ORDERS_TABLE_SCHEMA: OrdersTableSchema = createOrdersTableSchema();

/** Alias del esquema por defecto para consumidores que prefieren un nombre explícito. */
export const DEFAULT_ORDERS_TABLE_SCHEMA: OrdersTableSchema = ORDERS_TABLE_SCHEMA;

/**
 * Devuelve la clave de partición declarada por el esquema.
 * Se usa en validaciones y en mensajes de diagnóstico sin exponer el SDK.
 */
export function getOrdersTablePartitionKey(
  schema: OrdersTableSchema = ORDERS_TABLE_SCHEMA,
): OrdersTableKeyDefinition | undefined {
  return schema.keys.find((key) => key.keyType === 'HASH');
}

/** Devuelve la clave de ordenamiento declarada por el esquema, si existe. */
export function getOrdersTableSortKey(
  schema: OrdersTableSchema = ORDERS_TABLE_SCHEMA,
): OrdersTableKeyDefinition | undefined {
  return schema.keys.find((key) => key.keyType === 'RANGE');
}

/** Busca un índice por nombre dentro del contrato de la tabla. */
export function getOrdersTableIndex(
  indexName: string,
  schema: OrdersTableSchema = ORDERS_TABLE_SCHEMA,
): OrdersTableIndexDefinition | undefined {
  return schema.indexes.find((index) => index.name === indexName);
}

/**
 * Lista los nombres de atributos que DynamoDB exige declarar porque
 * participan en la clave principal o en algún índice secundario.
 */
export function listOrdersTableKeyAttributeNames(
  schema: OrdersTableSchema = ORDERS_TABLE_SCHEMA,
): string[] {
  const names = new Set<string>();

  for (const key of schema.keys) {
    names.add(key.attributeName);
  }

  for (const index of schema.indexes) {
    for (const key of index.keys) {
      names.add(key.attributeName);
    }
  }

  return Array.from(names);
}

// === ARCHIVO: app/src/domain/provisioning/TableDescription.ts ===
/**
 * Descripción neutral de una tabla DynamoDB.
 *
 * El adaptador de infraestructura traduce la respuesta de DescribeTable a
 * este modelo para que la capa de aplicación pueda decidir si una tabla es
 * compatible sin importar tipos, enumeraciones ni estructuras del SDK.
 *
 * Las colecciones son opcionales porque una tabla inexistente no tiene
 * atributos, claves ni índices que describir.
 */

/** Atributo observado en una tabla existente. */
export interface TableAttributeDescription {
  readonly name: string;
  readonly type: string;
}

/** Entrada de clave observada en una tabla o índice existente. */
export interface TableKeyDescription {
  readonly attributeName: string;
  readonly keyType: string;
}

/** Índice secundario observado en una tabla existente. */
export interface TableIndexDescription {
  readonly name: string;
  readonly keys: readonly TableKeyDescription[];
  readonly projectionType?: string;
  readonly nonKeyAttributes?: readonly string[];
}

/**
 * Fotografía mínima y neutral del estado de la tabla.
 *
 * exists distingue una tabla ausente de una tabla sin metadatos. status
 * conserva el estado reportado por el proveedor (CREATING, ACTIVE, etc.)
 * para que la política de espera pueda decidir sin conocer el SDK.
 */
export interface TableDescription {
  readonly exists: boolean;
  readonly tableName?: string;
  readonly status?: string;
  readonly attributes?: readonly TableAttributeDescription[];
  readonly keys?: readonly TableKeyDescription[];
  readonly indexes?: readonly TableIndexDescription[];
  readonly billingMode?: string;
  readonly itemCount?: number;
  readonly tableArn?: string;
}

/** Estado ACTIVE que DynamoDB reporta cuando la tabla acepta operaciones. */
export const ACTIVE_TABLE_STATUS = 'ACTIVE';

/** Descripción reusable para representar una tabla que todavía no existe. */
export const MISSING_TABLE_DESCRIPTION: TableDescription = Object.freeze({
  exists: false,
});

/**
 * Indica si la tabla existe y está lista para recibir lecturas y escrituras.
 * La comparación es insensible a mayúsculas para tolerar representaciones
 * equivalentes del estado.
 */
export function isTableActive(description: TableDescription): boolean {
  return (
    description.exists &&
    typeof description.status === 'string' &&
    description.status.trim().toUpperCase() === ACTIVE_TABLE_STATUS
  );
}

/** Busca un atributo declarado en la descripción neutral. */
export function findTableAttribute(
  description: TableDescription,
  attributeName: string,
): TableAttributeDescription | undefined {
  return description.attributes?.find((attribute) => attribute.name === attributeName);
}

/** Busca una entrada de clave principal por nombre de atributo. */
export function findTableKey(
  description: TableDescription,
  attributeName: string,
): TableKeyDescription | undefined {
  return description.keys?.find((key) => key.attributeName === attributeName);
}

/** Busca un índice secundario por su nombre lógico. */
export function findTableIndex(
  description: TableDescription,
  indexName: string,
): TableIndexDescription | undefined {
  return description.indexes?.find((index) => index.name === indexName);
}

/**
 * Devuelve una representación segura para logs, sin metadatos opcionales
 * que puedan variar entre proveedores.
 */
export function describeTableForLog(description: TableDescription): string {
  if (!description.exists) {
    return 'tabla inexistente';
  }

  const name = description.tableName ?? 'sin-nombre';
  const status = description.status ?? 'sin-estado';
  const attributeCount = description.attributes?.length ?? 0;
  const indexCount = description.indexes?.length ?? 0;

  return `tabla=${name} estado=${status} atributos=${attributeCount} indices=${indexCount}`;
}

// === ARCHIVO: app/src/domain/provisioning/DynamoDbTableAdmin.ts ===
/**
 * Puerto de salida para administrar la tabla de órdenes.
 *
 * La capa de aplicación depende de esta abstracción y no del cliente de
 * DynamoDB. El adaptador de infraestructura es responsable de traducir el
 * esquema neutral a comandos del SDK y de convertir los fallos del proveedor
 * en errores de infraestructura con causa.
 */

import type { OrdersTableSchema } from './OrdersTableSchema';
import type { TableDescription } from './TableDescription';

/**
 * Contrato mínimo de aprovisionamiento requerido por el caso de uso:
 * describir la tabla actual, crearla cuando no existe y esperar a que quede
 * disponible antes de dar por terminado el proceso.
 */
export interface DynamoDbTableAdmin {
  /**
   * Obtiene una fotografía neutral de la tabla. Debe devolver exists=false
   * cuando la tabla no existe en lugar de propagar un error de "no encontrada".
   */
  describe(): Promise<TableDescription>;

  /**
   * Crea la tabla a partir del esquema compartido. La implementación debe
   * tolerar la carrera en la que otro proceso la crea concurrentemente.
   */
  create(schema: OrdersTableSchema): Promise<void>;

  /**
   * Espera hasta que la tabla alcance el estado ACTIVE o se agote la política
   * de espera. Devuelve la última descripción observada.
   */
  waitUntilActive(): Promise<TableDescription>;
}

/** Alias que expresan el rol del puerto dentro de la arquitectura hexagonal. */
export type OrdersTableAdmin = DynamoDbTableAdmin;
export type OrdersTableAdminPort = DynamoDbTableAdmin;
export type TableAdminPort = DynamoDbTableAdmin;

// === ARCHIVO: app/src/application/http/HttpRouter.ts ===
/**
 * Puerto de enrutamiento HTTP del componente de aplicación.
 *
 * Los controladores registran el contrato REST contra esta abstracción y nunca
 * contra Express. El adaptador de infraestructura traduce estos modelos
 * neutrales a los objetos req/res del framework, de modo que las rutas puedan
 * probarse sin levantar un servidor ni conocer detalles del transporte.
 */

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

/**
 * Vista mínima y neutral de una solicitud entrante.
 *
 * Todos los campos son opcionales porque la normalización fina (tipos de query,
 * parámetros repetidos, encabezados) pertenece al adaptador HTTP.
 */
export interface HttpRequest {
  readonly body?: unknown;
  readonly params?: Record<string, string | undefined>;
  readonly query?: Record<string, unknown>;
  readonly headers?: Record<string, string | string[] | undefined>;
  readonly method?: string;
  readonly path?: string;
}

/**
 * Vista mínima y neutral de una respuesta saliente.
 *
 * Los métodos reproducen el estilo del framework pero permanecen opcionales:
 * el controlador puede apoyarse en helpers que verifican su disponibilidad y
 * así funcionar tanto con Express como con dobles de prueba en memoria.
 */
export interface HttpResponse {
  statusCode?: number;
  body?: unknown;
  headers?: Record<string, string>;
  status?(code: number): unknown;
  json?(payload: unknown): unknown;
  send?(payload?: unknown): unknown;
  end?(): unknown;
  set?(field: string, value: string): unknown;
  header?(field: string, value: string): unknown;
  setHeader?(field: string, value: string): unknown;
}

export type HttpRouteHandler = (
  req: HttpRequest,
  res: HttpResponse
) => Promise<void> | void;

export type RouteHandler = HttpRouteHandler;

/**
 * Contrato que el adaptador HTTP debe implementar para exponer las rutas del
 * componente. Cada método registra un handler para un verbo y una ruta.
 */
export interface HttpRouter {
  get(path: string, handler: HttpRouteHandler): void;
  post(path: string, handler: HttpRouteHandler): void;
  put(path: string, handler: HttpRouteHandler): void;
  patch(path: string, handler: HttpRouteHandler): void;
  delete(path: string, handler: HttpRouteHandler): void;
}

// === ARCHIVO: app/src/application/http/OrderErrorHttpMapper.ts ===
// src/application/http/OrderErrorHttpMapper.ts
import { ErrorResponse } from '../../domain/orders/errors';

/**
 * Modelo de error seguro que puede salir hacia el cliente.
 *
 * Nunca contiene mensajes del SDK, nombres de tablas, trazas ni claves: solo la
 * forma pública acordada para error.code, error.message, error.details y
 * error.retryable.
 */
export type SafeErrorResponse = ErrorResponse;

/**
 * Respuesta HTTP de error ya traducida, lista para que el adaptador la escriba.
 *
 * Se admiten los nombres de estado más habituales del ecosistema para que el
 * adaptador concreto pueda devolver la forma que le resulte natural; el
 * controlador normaliza el resultado antes de escribir la respuesta.
 */
export interface HttpErrorResponse {
  body: SafeErrorResponse;
  status?: number;
  statusCode?: number;
  httpStatus?: number;
  payload?: SafeErrorResponse;
  error?: SafeErrorResponse;
  headers?: Record<string, string>;
}

/**
 * Resultado de traducir un fallo de aplicación a una respuesta HTTP.
 * Alias histórico de HttpErrorResponse, conservado para los consumidores
 * que ya importan este nombre.
 */
export type HttpErrorMapping = HttpErrorResponse;

export type MappedHttpError = HttpErrorResponse;

/**
 * Puerto de traducción de errores de aplicación a respuestas HTTP.
 *
 * La implementación concreta vive en infraestructura y decide el código HTTP,
 * la forma del cuerpo y los encabezados adicionales. El puerto recibe
 * `unknown` porque cualquier excepción puede escapar de un caso de uso o de un
 * adaptador, incluidos errores que no son del dominio.
 */
export interface OrderErrorHttpMapper {
  map(error: unknown): HttpErrorResponse;
}

// === ARCHIVO: app/src/infrastructure/http/OrderErrorMapper.ts ===
import type {
  HttpErrorMapping,
  OrderErrorHttpMapper,
} from '../../application/http/OrderErrorHttpMapper';
import {
  InfrastructureError,
  OrderConflictError,
  OrderDomainError,
  OrderNotFoundError,
  ValidationError,
} from '../../domain/orders/errors';
import type {
  ErrorDetail,
  ErrorResponse,
  ValidationErrorDetail,
} from '../../domain/orders/errors';

const INTERNAL_ERROR_MESSAGE = 'Ocurrió un error interno al procesar la solicitud.';
const UNAVAILABLE_ERROR_MESSAGE =
  'El servicio no está disponible temporalmente. Intenta nuevamente más tarde.';

/**
 * Adaptador HTTP de errores de aplicación y dominio.
 *
 * Mantiene estable el contrato { error: { code, message, details?, retryable } }
 * y evita filtrar mensajes internos de infraestructura hacia los consumidores.
 */
export class OrderErrorMapper implements OrderErrorHttpMapper {
  public map(error: unknown): HttpErrorMapping {
    const resolved = this.resolve(error);
    return this.buildResponse(resolved.status, resolved.detail);
  }

  public mapError(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public toHttp(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public toHttpError(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public toHttpResponse(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public toResponse(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public handle(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public translate(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public fromError(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public asHttp(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  public createResponse(error: unknown): HttpErrorMapping {
    return this.map(error);
  }

  private resolve(error: unknown): { status: number; detail: ErrorDetail } {
    if (error instanceof OrderDomainError) {
      const status =
        this.readStatus(error.statusCode) ??
        this.readStatus(error.httpStatus) ??
        this.statusForDomainError(error);

      return {
        status,
        detail: this.sanitize(status, {
          code: this.readCode(error.code) ?? this.defaultCode(status),
          message: error.message,
          retryable: error.retryable === true,
          details: this.normalizeDetails(error.details),
        }),
      };
    }

    if (this.isJsonSyntaxError(error)) {
      return {
        status: 400,
        detail: {
          code: 'INVALID_JSON',
          message: 'El cuerpo de la solicitud no contiene JSON válido.',
          retryable: false,
        },
      };
    }

    const structural = this.resolveStructural(error);
    if (structural !== undefined) {
      return structural;
    }

    return {
      status: 500,
      detail: {
        code: 'INTERNAL_ERROR',
        message: INTERNAL_ERROR_MESSAGE,
        retryable: false,
      },
    };
  }

  private resolveStructural(
    error: unknown,
  ): { status: number; detail: ErrorDetail } | undefined {
    if (!this.isRecord(error)) {
      return undefined;
    }

    const name = typeof error.name === 'string' ? error.name : '';
    const code = this.readCode(error.code);
    const message =
      typeof error.message === 'string' && error.message.length > 0
        ? error.message
        : undefined;
    const retryable = error.retryable === true;
    const details = this.normalizeDetails(error.details);
    const explicitStatus =
      this.readStatus(error.statusCode) ??
      this.readStatus(error.httpStatus) ??
      this.readStatus(error.status);

    const status = explicitStatus ?? this.statusForName(name, code);
    if (status === undefined) {
      return undefined;
    }

    return {
      status,
      detail: this.sanitize(status, {
        code: code ?? this.defaultCode(status),
        message: message ?? this.defaultMessage(status),
        retryable,
        ...(details !== undefined ? { details } : {}),
      }),
    };
  }

  private statusForDomainError(error: OrderDomainError): number {
    if (error instanceof ValidationError) {
      return 400;
    }
    if (error instanceof OrderNotFoundError) {
      return 404;
    }
    if (error instanceof OrderConflictError) {
      return 409;
    }
    if (error instanceof InfrastructureError) {
      return 503;
    }
    return 500;
  }

  private statusForName(name: string, code?: string): number | undefined {
    const normalizedCode = (code ?? '').toUpperCase();

    if (name.includes('NotFound') || normalizedCode.includes('NOT_FOUND')) {
      return 404;
    }
    if (
      name.includes('Validation') ||
      name.includes('InvalidCursor') ||
      normalizedCode.includes('VALIDATION') ||
      normalizedCode === 'INVALID_JSON'
    ) {
      return 400;
    }
    if (
      name.includes('Conflict') ||
      name.includes('Duplicate') ||
      name.includes('Transition') ||
      name.includes('Already') ||
      normalizedCode.includes('CONFLICT') ||
      normalizedCode.includes('DUPLICATE')
    ) {
      return 409;
    }
    if (
      name.includes('Infrastructure') ||
      name.includes('Provisioning') ||
      name.includes('Unavailable') ||
      name.includes('Retryable') ||
      normalizedCode.includes('INFRASTRUCTURE') ||
      normalizedCode.includes('UNAVAILABLE')
    ) {
      return 503;
    }
    return undefined;
  }

  private sanitize(status: number, detail: ErrorDetail): ErrorDetail {
    const code = this.readCode(detail.code) ?? this.defaultCode(status);
    const retryable = detail.retryable === true || status === 503;

    if (status >= 500) {
      return {
        code,
        message:
          status === 503 ? UNAVAILABLE_ERROR_MESSAGE : INTERNAL_ERROR_MESSAGE,
        retryable,
      };
    }

    const details = this.normalizeDetails(detail.details);
    return {
      code,
      message:
        typeof detail.message === 'string' && detail.message.length > 0
          ? detail.message
          : this.defaultMessage(status),
      retryable,
      ...(details !== undefined ? { details } : {}),
    };
  }

  private buildResponse(status: number, detail: ErrorDetail): HttpErrorMapping {
    const body: ErrorResponse = { error: detail };

    return {
      status,
      statusCode: status,
      httpStatus: status,
      body,
      payload: body,
      error: body,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
    };
  }

  private isJsonSyntaxError(error: unknown): boolean {
    if (!(error instanceof SyntaxError) && !this.isRecord(error)) {
      return false;
    }

    const record = error as unknown as Record<string, unknown>;
    const status =
      this.readStatus(record.status) ?? this.readStatus(record.statusCode);

    return error instanceof SyntaxError && (status === 400 || 'body' in record);
  }

  private normalizeDetails(value: unknown): ValidationErrorDetail[] | undefined {
    if (!Array.isArray(value)) {
      return undefined;
    }

    const details: ValidationErrorDetail[] = [];
    for (const entry of value) {
      if (!this.isRecord(entry)) {
        continue;
      }

      const field = typeof entry.field === 'string' ? entry.field : undefined;
      const message =
        typeof entry.message === 'string' ? entry.message : undefined;

      if (field !== undefined && message !== undefined) {
        details.push({ field, message });
      }
    }

    return details.length > 0 ? details : undefined;
  }

  private defaultCode(status: number): string {
    switch (status) {
      case 400:
        return 'VALIDATION_ERROR';
      case 401:
        return 'UNAUTHORIZED';
      case 403:
        return 'FORBIDDEN';
      case 404:
        return 'ORDER_NOT_FOUND';
      case 409:
        return 'ORDER_CONFLICT';
      case 413:
        return 'PAYLOAD_TOO_LARGE';
      case 429:
        return 'TOO_MANY_REQUESTS';
      case 503:
        return 'SERVICE_UNAVAILABLE';
      default:
        return 'INTERNAL_ERROR';
    }
  }

  private defaultMessage(status: number): string {
    switch (status) {
      case 400:
        return 'La solicitud contiene datos inválidos.';
      case 404:
        return 'La orden solicitada no existe.';
      case 409:
        return 'La operación entra en conflicto con el estado actual de la orden.';
      case 503:
        return UNAVAILABLE_ERROR_MESSAGE;
      default:
        return INTERNAL_ERROR_MESSAGE;
    }
  }

  private readCode(value: unknown): string | undefined {
    return typeof value === 'string' && value.trim().length > 0
      ? value.trim()
      : undefined;
  }

  private readStatus(value: unknown): number | undefined {
    return typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= 100 &&
      value <= 599
      ? value
      : undefined;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }
}

export const mapOrderErrorToHttp = (error: unknown): HttpErrorMapping =>
  new OrderErrorMapper().map(error);

export default OrderErrorMapper;

// === ARCHIVO: app/src/infrastructure/http/ExpressHttpRouter.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import {
  json,
  Router as createExpressRouter,
} from 'express';
import type {
  Application,
  NextFunction,
  Request,
  Response,
  Router,
} from 'express';
import type { OrderErrorHttpMapper } from '../../application/http/OrderErrorHttpMapper';
import type {
  HttpRequest,
  HttpResponse,
  HttpRouter,
} from '../../application/http/HttpRouter';
import { OrderErrorMapper } from './OrderErrorMapper';

export type ExpressHttpHandler = (
  request: HttpRequest,
  response: HttpResponse,
) => void | Promise<void>;

export interface ExpressHttpRouterOptions {
  errorMapper?: OrderErrorHttpMapper;
  jsonBodyLimit?: string;
}

type ExpressMethod =
  | 'get'
  | 'post'
  | 'put'
  | 'patch'
  | 'delete'
  | 'head'
  | 'options'
  | 'all';

type NativeHandler = (
  request: Request,
  response: Response,
  next: NextFunction,
) => void;

const ERROR_MAPPER_METHODS = [
  'map',
  'mapError',
  'toHttp',
  'toHttpError',
  'toHttpResponse',
  'toResponse',
  'handle',
  'translate',
  'fromError',
  'asHttp',
  'createResponse',
] as const;

/**
 * Respuesta neutral respaldada por Express. Permite que los controladores
 * trabajen sin depender de los tipos del framework.
 */
export class ExpressHttpResponse implements HttpResponse {
  public statusCode = 200;
  public body?: unknown;
  public readonly headers: Record<string, string> = {};

  private sent = false;

  constructor(private readonly response: Response) {}

  public status(code: number): this {
    if (Number.isInteger(code) && code >= 100 && code <= 599) {
      this.statusCode = code;
    }
    return this;
  }

  public set(field: string, value: string): this {
    return this.setHeader(field, value);
  }

  public header(field: string, value: string): this {
    return this.setHeader(field, value);
  }

  public setHeader(field: string, value: string): this {
    this.headers[field.toLowerCase()] = value;
    if (!this.response.headersSent) {
      this.response.setHeader(field, value);
    }
    return this;
  }

  public getHeader(field: string): string | undefined {
    return this.headers[field.toLowerCase()];
  }

  public removeHeader(field: string): this {
    delete this.headers[field.toLowerCase()];
    if (!this.response.headersSent) {
      this.response.removeHeader(field);
    }
    return this;
  }

  public type(contentType: string): this {
    return this.setHeader('Content-Type', contentType);
  }

  public json(payload: unknown): this {
    this.body = payload;
    if (this.sent || this.response.headersSent) {
      return this;
    }

    this.sent = true;
    this.applyHeaders();
    this.response.status(this.statusCode).json(payload);
    return this;
  }

  public send(payload?: unknown): this {
    if (
      payload !== undefined &&
      payload !== null &&
      typeof payload === 'object' &&
      !Buffer.isBuffer(payload)
    ) {
      return this.json(payload);
    }

    this.body = payload;
    if (this.sent || this.response.headersSent) {
      return this;
    }

    this.sent = true;
    this.applyHeaders();

    if (payload === undefined) {
      this.response.status(this.statusCode).end();
    } else {
      this.response.status(this.statusCode).send(payload as string);
    }
    return this;
  }

  public end(): this {
    if (this.sent || this.response.headersSent) {
      return this;
    }

    this.sent = true;
    this.applyHeaders();
    this.response.status(this.statusCode).end();
    return this;
  }

  public sendStatus(code: number): this {
    return this.status(code).json({ status: code });
  }

  public redirect(url: string): this {
    if (this.sent || this.response.headersSent) {
      return this;
    }

    this.sent = true;
    this.applyHeaders();
    this.response.redirect(this.statusCode === 200 ? 302 : this.statusCode, url);
    return this;
  }

  public isSent(): boolean {
    return this.sent || this.response.headersSent;
  }

  private applyHeaders(): void {
    if (this.response.headersSent) {
      return;
    }

    for (const [field, value] of Object.entries(this.headers)) {
      this.response.setHeader(field, value);
    }
  }
}

/**
 * Implementación de HttpRouter sobre Express 4.
 *
 * Acepta una Application o un Router de Express y siempre expone un Router
 * neutral mediante getRouter(), asRouter() o expressRouter. Los paths del
 * contrato en formato /orders/{orderId} se convierten a /orders/:orderId.
 */
export class ExpressHttpRouter implements HttpRouter {
  public readonly router: Router;
  public readonly expressRouter: Router;

  private readonly target?: Application | Router;
  private readonly errorMapper?: (error: unknown) => unknown;
  private readonly fallbackMapper = new OrderErrorMapper();
  private readonly jsonBodyLimit: string;

  constructor(
    target?: Application | Router,
    errorMapperOrOptions?: OrderErrorHttpMapper | ExpressHttpRouterOptions,
  ) {
    this.target = target;
    this.jsonBodyLimit = this.readJsonBodyLimit(errorMapperOrOptions);
    this.errorMapper = this.resolveErrorMapper(
      this.readErrorMapper(errorMapperOrOptions),
    );

    this.router = createExpressRouter();
    this.expressRouter = this.router;

    this.router.use(json({ limit: this.jsonBodyLimit }));
    this.router.use(
      (
        error: unknown,
        _request: Request,
        response: Response,
        next: NextFunction,
      ) => {
        this.handleError(error, response, next);
      },
    );

    if (target !== undefined) {
      (target as unknown as Router).use(this.router);
    }
  }

  public get(path: string, handler: ExpressHttpHandler): this {
    throw new Error('TODO(reto): get');
  }

  public post(path: string, handler: ExpressHttpHandler): this {
    return this.add('post', path, handler);
  }

  public put(path: string, handler: ExpressHttpHandler): this {
    return this.add('put', path, handler);
  }

  public patch(path: string, handler: ExpressHttpHandler): this {
    return this.add('patch', path, handler);
  }

  public delete(path: string, handler: ExpressHttpHandler): this {
    return this.add('delete', path, handler);
  }

  public head(path: string, handler: ExpressHttpHandler): this {
    return this.add('head', path, handler);
  }

  public options(path: string, handler: ExpressHttpHandler): this {
    return this.add('options', path, handler);
  }

  public all(path: string, handler: ExpressHttpHandler): this {
    return this.add('all', path, handler);
  }

  public use(...args: unknown[]): this {
    (this.router.use as unknown as (...values: unknown[]) => unknown).apply(
      this.router,
      args,
    );
    return this;
  }

  public register(...args: unknown[]): this {
    const method = args[0];
    const path = args[1];
    const handler = args[2];

    if (
      typeof method === 'string' &&
      typeof path === 'string' &&
      typeof handler === 'function'
    ) {
      const normalized = method.trim().toLowerCase();
      if (this.isExpressMethod(normalized)) {
        return this.add(normalized, path, handler as ExpressHttpHandler);
      }
    }

    return this;
  }

  public getRouter(): Router {
    return this.router;
  }

  public asRouter(): Router {
    return this.router;
  }

  public getExpressRouter(): Router {
    return this.router;
  }

  public handler(): Router {
    return this.router;
  }

  public attach(app: Application): void {
    app.use(this.router);
  }

  public listen(port: number, callback?: () => void): unknown {
    const app = this.target as unknown as Application | undefined;
    if (app === undefined || typeof app.listen !== 'function') {
      throw new Error(
        'Este router no está asociado a una Application de Express; usa app.listen().',
      );
    }
    return app.listen(port, callback);
  }

  private add(
    method: ExpressMethod,
    path: string,
    handler: ExpressHttpHandler,
  ): this {
    const expressPath = this.toExpressPath(path);
    const registrar = this.router[method] as unknown as (
      route: string,
      nativeHandler: NativeHandler,
    ) => unknown;

    registrar.call(this.router, expressPath, (request, response, next) => {
      this.invoke(handler, request, response, next);
    });

    return this;
  }

  private invoke(
    handler: ExpressHttpHandler,
    request: Request,
    response: Response,
    next: NextFunction,
  ): void {
    const httpRequest: HttpRequest = {
      body: request.body,
      params: request.params as Record<string, string | undefined>,
      query: request.query as Record<string, unknown>,
      headers: request.headers as Record<string, string | string[] | undefined>,
      method: request.method,
      path: request.path,
    };
    const httpResponse = new ExpressHttpResponse(response);

    let result: void | Promise<void>;
    try {
      result = handler(httpRequest, httpResponse);
    } catch (error) {
      next(error);
      return;
    }

    Promise.resolve(result).then(
      () => undefined,
      (error: unknown) => next(error),
    );
  }

  private toExpressPath(path: string): string {
    const trimmed = path.trim();
    const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
    return withLeadingSlash.replace(/\{([A-Za-z0-9_]+)\}/g, ':$1');
  }

  private handleError(
    error: unknown,
    response: Response,
    next: NextFunction,
  ): void {
    if (response.headersSent) {
      next(error);
      return;
    }

    const mapped = this.mapError(error);
    const status = this.extractStatus(mapped) ?? 500;
    const body = this.extractBody(mapped);

    this.applyMappedHeaders(response, mapped);
    response.status(status);

    if (status === 204 || body === undefined) {
      response.end();
      return;
    }

    if (typeof body === 'string' || Buffer.isBuffer(body)) {
      response.send(body);
      return;
    }

    response.json(body);
  }

  private mapError(error: unknown): unknown {
    if (this.errorMapper !== undefined) {
      try {
        const mapped = this.errorMapper(error);
        if (mapped !== undefined && mapped !== null) {
          return mapped;
        }
      } catch {
        // El mapper alternativo no debe tumbar el proceso: se usa el propio.
      }
    }

    return this.fallbackMapper.map(error);
  }

  private extractStatus(mapped: unknown): number | undefined {
    if (typeof mapped === 'number') {
      return this.validStatus(mapped);
    }
    if (!this.isRecord(mapped)) {
      return undefined;
    }

    return (
      this.validStatus(mapped.status) ??
      this.validStatus(mapped.statusCode) ??
      this.validStatus(mapped.httpStatus)
    );
  }

  private extractBody(mapped: unknown): unknown {
    if (this.isRecord(mapped)) {
      if ('body' in mapped) {
        return mapped.body;
      }
      if ('payload' in mapped) {
        return mapped.payload;
      }
    }
    return mapped;
  }

  private applyMappedHeaders(response: Response, mapped: unknown): void {
    if (!this.isRecord(mapped) || !this.isRecord(mapped.headers)) {
      return;
    }

    for (const [field, value] of Object.entries(mapped.headers)) {
      if (typeof value === 'string') {
        response.setHeader(field, value);
      }
    }
  }

  private readErrorMapper(
    value: OrderErrorHttpMapper | ExpressHttpRouterOptions | undefined,
  ): unknown {
    if (value === undefined) {
      return undefined;
    }

    if (
      this.isRecord(value) &&
      ('errorMapper' in value || 'jsonBodyLimit' in value)
    ) {
      return (value as ExpressHttpRouterOptions).errorMapper;
    }

    return value;
  }

  private readJsonBodyLimit(
    value: OrderErrorHttpMapper | ExpressHttpRouterOptions | undefined,
  ): string {
    if (
      this.isRecord(value) &&
      typeof (value as ExpressHttpRouterOptions).jsonBodyLimit === 'string'
    ) {
      return (value as ExpressHttpRouterOptions).jsonBodyLimit as string;
    }
    return '1mb';
  }

  private resolveErrorMapper(
    candidate: unknown,
  ): ((error: unknown) => unknown) | undefined {
    if (candidate === undefined || candidate === null) {
      return undefined;
    }

    if (typeof candidate === 'function') {
      return (error: unknown) =>
        (candidate as (input: unknown) => unknown)(error);
    }

    if (typeof candidate !== 'object') {
      return undefined;
    }

    const record = candidate as Record<string, unknown>;
    for (const method of ERROR_MAPPER_METHODS) {
      const mapper = record[method];
      if (typeof mapper === 'function') {
        return (error: unknown) =>
          (mapper as (input: unknown) => unknown).call(candidate, error);
      }
    }

    return undefined;
  }

  private isExpressMethod(value: string): value is ExpressMethod {
    return (
      value === 'get' ||
      value === 'post' ||
      value === 'put' ||
      value === 'patch' ||
      value === 'delete' ||
      value === 'head' ||
      value === 'options' ||
      value === 'all'
    );
  }

  private validStatus(value: unknown): number | undefined {
    return typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= 100 &&
      value <= 599
      ? value
      : undefined;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }
}

export default ExpressHttpRouter;

// === ARCHIVO: app/src/config/env.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
// src/config/env.ts
/**
 * Carga de configuración del servicio.
 *
 * La lectura es tolerante: los valores no secretos tienen valores por defecto
 * locales y la ausencia de una variable nunca lanza durante el arranque. La
 * validación estricta de los obligatorios se difiere al primer uso mediante
 * assertEnv/requireEnv, de modo que el proceso puede quedar escuchando aunque
 * el entorno todavía no esté completo.
 */

export const ENV_KEYS = {
  PORT: 'PORT',
  AWS_REGION: 'AWS_REGION',
  DYNAMODB_ENDPOINT: 'DYNAMODB_ENDPOINT',
  ORDERS_TABLE_NAME: 'ORDERS_TABLE_NAME',
  ORDERS_STATUS_CREATED_AT_INDEX: 'ORDERS_STATUS_CREATED_AT_INDEX',
  ORDER_CURSOR_SECRET: 'ORDER_CURSOR_SECRET',
  NODE_ENV: 'NODE_ENV',
} as const;

export type EnvKey = (typeof ENV_KEYS)[keyof typeof ENV_KEYS];

export const ENV_DEFAULTS = {
  port: 3000,
  awsRegion: 'us-east-1',
  ordersTableName: 'orders',
  ordersStatusCreatedAtIndex: 'status-createdAt-index',
  nodeEnv: 'development',
} as const;

/**
 * Variables obligatorias: no tienen valor por defecto seguro.
 * ORDER_CURSOR_SECRET firma los cursores opacos; su ausencia se reporta en
 * validateEnv y solo se convierte en error cuando un consumidor la exige.
 */
export const REQUIRED_ENV_KEYS: readonly EnvKey[] = [ENV_KEYS.ORDER_CURSOR_SECRET];

/**
 * Variables opcionales: todas admiten un comportamiento local por defecto.
 * DYNAMODB_ENDPOINT, si falta, deja que el SDK use el endpoint público de AWS.
 */
export const OPTIONAL_ENV_KEYS: readonly EnvKey[] = [
  ENV_KEYS.PORT,
  ENV_KEYS.AWS_REGION,
  ENV_KEYS.DYNAMODB_ENDPOINT,
  ENV_KEYS.ORDERS_TABLE_NAME,
  ENV_KEYS.ORDERS_STATUS_CREATED_AT_INDEX,
  ENV_KEYS.NODE_ENV,
];

export interface EnvConfig {
  readonly nodeEnv: string;
  readonly isProduction: boolean;
  readonly port: number;
  readonly awsRegion: string;
  readonly dynamoDbEndpoint?: string;
  readonly ordersTableName: string;
  readonly ordersStatusCreatedAtIndex: string;
  readonly orderCursorSecret: string;
}

export interface EnvValidationResult {
  readonly valid: boolean;
  readonly missing: readonly string[];
  readonly config: EnvConfig;
}

export class MissingEnvironmentVariablesError extends Error {
  public readonly missing: readonly string[];

  constructor(missing: readonly string[]) {
    super(
      `Faltan variables de entorno obligatorias: ${missing.join(', ')}. ` +
        'Defínelas en el entorno del proceso antes de usar la funcionalidad que las requiere.',
    );
    this.name = 'MissingEnvironmentVariablesError';
    this.missing = [...missing];
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export { MissingEnvironmentVariablesError as MissingEnvironmentVariableError };

function readText(value: string | undefined): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readInteger(
  value: string | undefined,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  const text = readText(value);
  if (text === undefined) {
    return fallback;
  }
  const parsed = Number(text);
  if (!Number.isInteger(parsed) || parsed < minimum || parsed > maximum) {
    return fallback;
  }
  return parsed;
}

/**
 * Lectura pura: no lanza aunque falten variables obligatorias.
 * Los valores vacíos o con espacios se tratan como ausentes.
 */
export function readEnv(source: NodeJS.ProcessEnv = process.env): EnvConfig {
  const nodeEnv = readText(source[ENV_KEYS.NODE_ENV]) ?? ENV_DEFAULTS.nodeEnv;

  return {
    nodeEnv,
    isProduction: nodeEnv === 'production',
    port: readInteger(source[ENV_KEYS.PORT], ENV_DEFAULTS.port, 1, 65535),
    awsRegion: readText(source[ENV_KEYS.AWS_REGION]) ?? ENV_DEFAULTS.awsRegion,
    dynamoDbEndpoint: readText(source[ENV_KEYS.DYNAMODB_ENDPOINT]),
    ordersTableName:
      readText(source[ENV_KEYS.ORDERS_TABLE_NAME]) ?? ENV_DEFAULTS.ordersTableName,
    ordersStatusCreatedAtIndex:
      readText(source[ENV_KEYS.ORDERS_STATUS_CREATED_AT_INDEX]) ??
      ENV_DEFAULTS.ordersStatusCreatedAtIndex,
    orderCursorSecret: readText(source[ENV_KEYS.ORDER_CURSOR_SECRET]) ?? '',
  };
}

export function findMissingRequiredEnv(
  source: NodeJS.ProcessEnv = process.env,
): string[] {
  return REQUIRED_ENV_KEYS.filter((key) => readText(source[key]) === undefined);
}

/**
 * Validación no destructiva, útil para health checks o diagnósticos.
 */
export function validateEnv(
  source: NodeJS.ProcessEnv = process.env,
): EnvValidationResult {
  const missing = findMissingRequiredEnv(source);
  return {
    valid: missing.length === 0,
    missing,
    config: readEnv(source),
  };
}

/**
 * Punto de validación estricta: se invoca en el primer uso de una capacidad
 * que realmente necesita los obligatorios, no durante el bootstrap.
 */
export function assertEnv(source: NodeJS.ProcessEnv = process.env): EnvConfig {
  const missing = findMissingRequiredEnv(source);
  if (missing.length > 0) {
    throw new MissingEnvironmentVariablesError(missing);
  }
  return readEnv(source);
}

/**
 * Lee una variable obligatoria en el momento de uso. Pensado para secretos
 * que no deben tener valor por defecto en el código fuente.
 */
export function requireEnv(
  key: EnvKey,
  source: NodeJS.ProcessEnv = process.env,
): string {
  const value = readText(source[key]);
  if (value === undefined) {
    throw new MissingEnvironmentVariablesError([key]);
  }
  return value;
}

export function requireOrderCursorSecret(
  source: NodeJS.ProcessEnv = process.env,
): string {
  return requireEnv(ENV_KEYS.ORDER_CURSOR_SECRET, source);
}

let cachedEnv: EnvConfig | undefined;

/**
 * Acceso perezoso y cacheado. No valida obligatorios para no tumbar el
 * arranque; quienes necesiten garantías estrictas usan assertEnv/requireEnv.
 */
export function getEnv(): EnvConfig {
  if (cachedEnv === undefined) {
    cachedEnv = readEnv();
  }
  return cachedEnv;
}

/**
 * Alias de carga segura para el bootstrap. Si se pasa una fuente explícita,
 * la lectura es fresca y no altera la caché del proceso.
 */
export function loadEnv(source?: NodeJS.ProcessEnv): EnvConfig {
  return source === undefined ? getEnv() : readEnv(source);
}

/**
 * Carga la configuración del servicio de forma tolerante al arranque.
 * Es el nombre que consume el bootstrap; delega en loadEnv sin validar
 * obligatorios.
 */
export function loadConfig(source?: NodeJS.ProcessEnv): EnvConfig {
  return loadEnv(source);
}

export function resetEnvCache(): void {
  cachedEnv = undefined;
}

/**
 * Vista perezosa de la configuración. Permite `env.port` sin capturar el
 * entorno en el momento del import, lo que mantiene el arranque tolerante.
 */
export const env: EnvConfig = new Proxy({} as EnvConfig, {
  get(_target, property: string | symbol): unknown {
    throw new Error('TODO(reto): get');
  },
  ownKeys(): (string | symbol)[] {
    return Reflect.ownKeys(getEnv());
  },
  getOwnPropertyDescriptor(): PropertyDescriptor {
    return { enumerable: true, configurable: true };
  },
});

export default env;

// === ARCHIVO: app/src/infrastructure/dynamodb/dynamoDbClients.ts ===
/**
 * Fábricas perezosas de clientes AWS SDK v3 para DynamoDB.
 *
 * Crear un cliente no abre conexiones: el arranque del proceso es seguro
 * aunque DynamoDB no esté disponible. Las credenciales se resuelven siempre
 * mediante la cadena estándar del SDK; este módulo no acepta secretos.
 */

import {
  DynamoDBClient,
  type DynamoDBClientConfig,
} from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

import { type EnvConfig, getEnv } from '../../config/env';

export interface DynamoDbConnectionSettings {
  readonly region: string;
  readonly endpoint?: string;
}

export interface DocumentClientOptions {
  readonly removeUndefinedValues?: boolean;
  readonly convertEmptyValues?: boolean;
  readonly wrapNumbers?: boolean;
}

export interface DynamoDbClients {
  readonly client: DynamoDBClient;
  readonly documentClient: DynamoDBDocumentClient;
  readonly dynamoDbClient: DynamoDBClient;
  readonly dynamoDbDocumentClient: DynamoDBDocumentClient;
}

/**
 * El marshalling siempre elimina valores undefined: los atributos opcionales
 * ausentes no deben terminar como NULL ni provocar errores de serialización.
 */
export const DOCUMENT_CLIENT_MARSHALL_OPTIONS = {
  removeUndefinedValues: true,
  convertEmptyValues: false,
} as const;

export const DOCUMENT_CLIENT_UNMARSHALL_OPTIONS = {
  wrapNumbers: false,
} as const;

function isEnvConfig(value: unknown): value is EnvConfig {
  return (
    typeof value === 'object' &&
    value !== null &&
    'awsRegion' in value &&
    'ordersTableName' in value
  );
}

/**
 * Traduce la configuración de aplicación a ajustes de conexión. La propiedad
 * endpoint solo aparece cuando DYNAMODB_ENDPOINT está definida, de modo que
 * su ausencia delega la resolución regional al SDK.
 */
export function resolveDynamoDbConnectionSettings(
  config: EnvConfig = getEnv(),
): DynamoDbConnectionSettings {
  if (config.dynamoDbEndpoint !== undefined && config.dynamoDbEndpoint.length > 0) {
    return {
      region: config.awsRegion,
      endpoint: config.dynamoDbEndpoint,
    };
  }
  return { region: config.awsRegion };
}

export function buildDynamoDbClientConfig(
  config: EnvConfig = getEnv(),
  overrides: DynamoDBClientConfig = {},
): DynamoDBClientConfig {
  const settings = resolveDynamoDbConnectionSettings(config);
  const clientConfig: DynamoDBClientConfig = {
    region: settings.region,
    maxAttempts: 3,
    ...overrides,
  };

  if (settings.endpoint !== undefined && clientConfig.endpoint === undefined) {
    clientConfig.endpoint = settings.endpoint;
  }

  return clientConfig;
}

export const resolveDynamoDbClientConfig = buildDynamoDbClientConfig;

/**
 * Acepta tanto una EnvConfig como overrides directos del SDK para que los
 * adaptadores puedan construir clientes sin conocer el formato del entorno.
 */
export function createDynamoDbClient(
  configOrOverrides: EnvConfig | DynamoDBClientConfig = getEnv(),
  overrides: DynamoDBClientConfig = {},
): DynamoDBClient {
  const envConfig = isEnvConfig(configOrOverrides) ? configOrOverrides : getEnv();
  const clientOverrides = isEnvConfig(configOrOverrides)
    ? overrides
    : configOrOverrides;

  return new DynamoDBClient(buildDynamoDbClientConfig(envConfig, clientOverrides));
}

export function createDynamoDbDocumentClient(
  client: DynamoDBClient = createDynamoDbClient(),
  options: DocumentClientOptions = {},
): DynamoDBDocumentClient {
  return DynamoDBDocumentClient.from(client, {
    marshallOptions: {
      removeUndefinedValues:
        options.removeUndefinedValues ??
        DOCUMENT_CLIENT_MARSHALL_OPTIONS.removeUndefinedValues,
      convertEmptyValues:
        options.convertEmptyValues ??
        DOCUMENT_CLIENT_MARSHALL_OPTIONS.convertEmptyValues,
    },
    unmarshallOptions: {
      wrapNumbers: options.wrapNumbers ?? DOCUMENT_CLIENT_UNMARSHALL_OPTIONS.wrapNumbers,
    },
  });
}

export const createDocumentClient = createDynamoDbDocumentClient;

export function createDynamoDbClients(
  config: EnvConfig = getEnv(),
): DynamoDbClients {
  const client = createDynamoDbClient(config);
  const documentClient = createDynamoDbDocumentClient(client);

  return {
    client,
    documentClient,
    dynamoDbClient: client,
    dynamoDbDocumentClient: documentClient,
  };
}

let cachedClients: DynamoDbClients | undefined;

/**
 * Instancias compartidas por el proceso. La primera llamada las construye;
 * no hay await de conexión ni verificación de disponibilidad aquí.
 */
export function getDynamoDbClients(config?: EnvConfig): DynamoDbClients {
  if (cachedClients === undefined) {
    cachedClients = createDynamoDbClients(config ?? getEnv());
  }
  return cachedClients;
}

export function getDynamoDbClient(): DynamoDBClient {
  return getDynamoDbClients().client;
}

export function getDynamoDbDocumentClient(): DynamoDBDocumentClient {
  return getDynamoDbClients().documentClient;
}

/**
 * Libera sockets y limpia la caché. Útil en pruebas y en apagado ordenado.
 */
export function resetDynamoDbClients(): void {
  const current = cachedClients;
  cachedClients = undefined;

  if (current === undefined) {
    return;
  }

  try {
    current.documentClient.destroy();
  } catch {
    // El cliente ya podía estar destruido; el reset debe ser idempotente.
  }

  try {
    current.client.destroy();
  } catch {
    // Ignorado por la misma razón: no propagar errores de limpieza.
  }
}

// === ARCHIVO: app/src/testing/InMemoryOrderRepository.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { Order, OrderListCriteria } from '../domain/orders/Order';
import type {
  OrderRepository,
  OrderRepositoryPage,
} from '../domain/orders/OrderRepository';
import {
  DuplicateOrderError,
  InvalidCursorError,
  OrderConflictError,
  OrderNotFoundError,
  OrderVersionConflictError,
} from '../domain/orders/errors';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const CURSOR_VERSION = 1;

interface InMemoryCursor {
  version: typeof CURSOR_VERSION;
  offset: number;
  status?: string;
  customerId?: string;
}

/**
 * Repositorio de pruebas con la misma semantica observable que las escrituras
 * condicionales de DynamoDB: no sobrescribe al crear, exige existencia al
 * actualizar o eliminar y aplica control optimista por version.
 */
export class InMemoryOrderRepository implements OrderRepository {
  private readonly orders = new Map<string, Order>();

  constructor(initialOrders: readonly Order[] = []) {
    for (const order of initialOrders) {
      this.orders.set(order.orderId, cloneOrder(order));
    }
  }

  async create(order: Order): Promise<void> {
    throw new Error('TODO(reto): create');
  }

  async findById(orderId: string): Promise<Order | null> {
    throw new Error('TODO(reto): findById');
  }

  async list(criteria: OrderListCriteria): Promise<OrderRepositoryPage> {
    throw new Error('TODO(reto): list');
  }

  async update(order: Order, expectedVersion: number): Promise<void> {
    throw new Error('TODO(reto): update');
  }

  async delete(orderId: string, expectedVersion: number): Promise<void> {
    const current = this.orders.get(orderId);

    if (current === undefined) {
      throw new OrderNotFoundError(orderId);
    }

    if (current.version !== expectedVersion) {
      throw this.versionConflict(orderId, expectedVersion);
    }

    this.orders.delete(orderId);
  }

  clear(): void {
    this.orders.clear();
  }

  private versionConflict(orderId: string, expectedVersion: number): OrderConflictError {
    return new OrderVersionConflictError(orderId, expectedVersion);
  }

  private readCursorOffset(criteria: OrderListCriteria): number {
    if (criteria.cursor === undefined || criteria.cursor.trim() === '') {
      return 0;
    }

    const cursor = decodeCursor(criteria.cursor);

    if (cursor.status !== criteria.status || cursor.customerId !== criteria.customerId) {
      throw new InvalidCursorError(
        'El cursor no corresponde a los filtros de la consulta solicitada.',
      );
    }

    return cursor.offset;
  }
}

function cloneOrder(order: Order): Order {
  return {
    orderId: order.orderId,
    customerId: order.customerId,
    status: order.status,
    items: order.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPriceInCents: item.unitPriceInCents,
    })),
    totalInCents: order.totalInCents,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    version: order.version,
  };
}

function compareOrders(left: Order, right: Order): number {
  return left.createdAt.localeCompare(right.createdAt);
}

function normalizeLimit(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_LIMIT;
  }

  const integer = Math.floor(value);

  if (integer < 1) {
    return DEFAULT_LIMIT;
  }

  return Math.min(integer, MAX_LIMIT);
}

function encodeCursor(cursor: InMemoryCursor): string {
  return Buffer.from(JSON.stringify(cursor), 'utf8').toString('base64url');
}

function decodeCursor(token: string): InMemoryCursor {
  let value: unknown;

  try {
    const json = Buffer.from(token, 'base64url').toString('utf8');
    value = JSON.parse(json);
  } catch {
    throw new InvalidCursorError();
  }

  if (!isInMemoryCursor(value)) {
    throw new InvalidCursorError();
  }

  return value;
}

function isInMemoryCursor(value: unknown): value is InMemoryCursor {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    candidate.version === CURSOR_VERSION &&
    typeof candidate.offset === 'number' &&
    Number.isSafeInteger(candidate.offset) &&
    candidate.offset >= 0 &&
    (candidate.status === undefined || typeof candidate.status === 'string') &&
    (candidate.customerId === undefined || typeof candidate.customerId === 'string')
  );
}

function toLastEvaluatedKey(order: Order, offset: number): Record<string, unknown> {
  return {
    orderId: order.orderId,
    status: order.status,
    createdAt: order.createdAt,
    offset,
  };
}

export default InMemoryOrderRepository;

// === ARCHIVO: app/src/application/orders/OrderListQuery.ts ===
import { ValidationError } from '../../domain/orders/errors';
import { ListOrdersRequest, Order, OrderListCriteria } from '../../domain/orders/Order';
import { OrderCursorCodec } from '../../domain/orders/OrderCursor';
import {
  OrderCursorPosition,
  OrderListQueryPolicy,
  OrderReadStrategy,
} from '../../domain/orders/OrderListQueryPolicy';

/**
 * Plan de lectura ya resuelto para una consulta de listado.
 * El repositorio solo debería recibir criterios normalizados y, como máximo,
 * la posición opaca que corresponde a esa misma consulta.
 */
export interface OrderListPlan {
  readonly criteria: OrderListCriteria;
  readonly strategy: OrderReadStrategy;
  readonly cursor?: OrderCursorPosition;
}

/**
 * Página de órdenes tal como la consume la capa de aplicación.
 * El cursor de salida nunca contiene el LastEvaluatedKey en claro.
 */
export interface OrderListPage {
  readonly items: Order[];
  readonly nextCursor?: string;
  readonly limit: number;
}

/**
 * Coordina la normalización de consultas de órdenes y el cursor opaco
 * asociado a cada combinación de filtros.
 *
 * SUPERFICIE DE PRÁCTICA: la normalización de filtros y límites, la selección
 * de estrategia de lectura y la vinculación del cursor con la consulta quedan
 * como ejercicio. El andamiaje solo declara las dependencias y el contrato.
 */
export class OrderListQuery {
  constructor(
    private readonly policy: OrderListQueryPolicy,
    private readonly cursorCodec: OrderCursorCodec,
  ) {}

  /**
   * Convierte la entrada HTTP en criterios seguros para el repositorio:
   * estado válido, cliente sin espacios sobrantes, límite acotado y cursor
   * presente únicamente cuando fue provisto por el cliente.
   */
  normalize(query: ListOrdersRequest): OrderListCriteria {
    // TODO(reto): normalizar status, customerId, limit y cursor delegando en
    // this.policy cuando corresponda. El límite por defecto es 20 y el máximo
    // permitido es 100; una entrada inválida debe producir ValidationError.
    throw new Error('TODO(reto): normalizar filtros y límites de la consulta de órdenes.');
  }

  /**
   * Decide la estrategia de lectura a partir de los criterios ya normalizados.
   */
  selectStrategy(criteria: OrderListCriteria): OrderReadStrategy {
    // TODO(reto): usar this.policy.selectStrategy(criteria). Las consultas con
    // estado deben ir al índice status-createdAt-index; el resto debe quedar
    // como lectura acotada y paginada, nunca como Scan ilimitado.
    throw new Error('TODO(reto): seleccionar la estrategia de lectura de órdenes.');
  }

  /**
   * Construye el cursor opaco de la página siguiente vinculándolo a la
   * estrategia y a los filtros de la consulta que lo originó.
   */
  createCursor(
    criteria: OrderListCriteria,
    lastEvaluatedKey: Record<string, unknown>,
    strategy?: OrderReadStrategy,
  ): string {
    // TODO(reto): usar this.cursorCodec para codificar lastEvaluatedKey junto
    // con strategy, status y customerId. No exponer LastEvaluatedKey en claro
    // ni aceptar cursores reutilizados con filtros diferentes.
    throw new Error('TODO(reto): crear el cursor opaco de la página siguiente.');
  }

  /**
   * Recupera la posición de continuación y verifica que el cursor pertenezca
   * a la misma consulta que se está ejecutando.
   */
  readCursor(cursor: string, criteria: OrderListCriteria): OrderCursorPosition {
    // TODO(reto): decodificar con this.cursorCodec pasando los filtros
    // esperados, validar estrategia y traducir cualquier fallo mediante
    // this.toCursorValidationError(cause).
    throw new Error('TODO(reto): leer y validar el cursor de la consulta de órdenes.');
  }

  /**
   * Resuelve en un solo paso la consulta completa: normalización, lectura del
   * cursor entrante y selección de estrategia.
   */
  plan(query: ListOrdersRequest): OrderListPlan {
    // TODO(reto): componer normalize(query), readCursor(...) cuando exista
    // cursor y selectStrategy(criteria). Un cursor de otra consulta debe
    // rechazarse antes de llegar al repositorio.
    throw new Error('TODO(reto): construir el plan de lectura de la consulta de órdenes.');
  }

  /**
   * Traduce los fallos del codec a un error de validación sin filtrar el
   * token recibido ni detalles internos de firma o expiración.
   */
  private toCursorValidationError(cause: unknown): ValidationError {
    // TODO(reto): mapear el error del codec a ValidationError con código de
    // cursor inválido, conservando una causa segura para diagnóstico interno.
    throw new Error('TODO(reto): traducir los errores del cursor a ValidationError.');
  }
}

// === ARCHIVO: app/src/app.ts ===
import express, {
  type Application,
  type ErrorRequestHandler,
  type Response,
} from 'express';
import type { Orders } from './domain/orders/Orders';
import type {
  HttpErrorMapping,
  OrderErrorHttpMapper,
} from './application/http/OrderErrorHttpMapper';
import { ExpressHttpRouter } from './infrastructure/http/ExpressHttpRouter';
import { OrderErrorMapper } from './infrastructure/http/OrderErrorMapper';
import { OrdersController } from './infrastructure/http/OrdersController';

export interface AppDependencies {
  readonly orders?: Orders;
  readonly orderService?: Orders;
  readonly service?: Orders;
  readonly errorMapper?: OrderErrorHttpMapper;
}

export type CreateAppOptions = AppDependencies;

interface ResolvedDependencies {
  readonly orders?: Orders;
  readonly errorMapper?: OrderErrorHttpMapper;
}

const SERVICE_NAME = 'orders-api';
const JSON_BODY_LIMIT = '1mb';

function isOrders(value: AppDependencies | Orders): value is Orders {
  if (value === null || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Orders;
  return (
    typeof candidate.createOrder === 'function' &&
    typeof candidate.listOrders === 'function' &&
    typeof candidate.getOrder === 'function' &&
    typeof candidate.updateOrder === 'function' &&
    typeof candidate.deleteOrder === 'function'
  );
}

function resolveDependencies(
  dependencies: AppDependencies | Orders,
  errorMapper?: OrderErrorHttpMapper,
): ResolvedDependencies {
  if (isOrders(dependencies)) {
    return { orders: dependencies, errorMapper };
  }

  return {
    orders: dependencies.orders ?? dependencies.orderService ?? dependencies.service,
    errorMapper: errorMapper ?? dependencies.errorMapper,
  };
}

function internalErrorBody(): unknown {
  return {
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Ocurrió un error interno inesperado.',
      retryable: false,
    },
  };
}

function notFoundBody(): unknown {
  return {
    error: {
      code: 'ROUTE_NOT_FOUND',
      message: 'La ruta solicitada no existe.',
      retryable: false,
    },
  };
}

function resolveMappedStatus(mapped: HttpErrorMapping): number {
  const candidate = mapped.statusCode ?? mapped.status ?? mapped.httpStatus;
  return typeof candidate === 'number' &&
    Number.isInteger(candidate) &&
    candidate >= 400 &&
    candidate <= 599
    ? candidate
    : 500;
}

function resolveMappedBody(mapped: HttpErrorMapping): unknown {
  return mapped.body ?? mapped.payload ?? mapped.error ?? internalErrorBody();
}

function applyMappedHeaders(
  response: Response,
  headers?: Record<string, string>,
): void {
  if (headers === undefined) {
    return;
  }

  for (const [name, value] of Object.entries(headers)) {
    response.setHeader(name, value);
  }
}

function createErrorHandler(errorMapper: OrderErrorHttpMapper): ErrorRequestHandler {
  return (error, _request, response, next) => {
    if (response.headersSent) {
      next(error);
      return;
    }

    try {
      const mapped = errorMapper.map(error);
      applyMappedHeaders(response, mapped.headers);
      response.status(resolveMappedStatus(mapped)).json(resolveMappedBody(mapped));
    } catch {
      response.status(500).json(internalErrorBody());
    }
  };
}

/**
 * Construye la aplicación sin abrir un puerto. Las pruebas pueden usar el
 * valor devuelto directamente con un servidor efímero y un repositorio en memoria.
 */
export function createApp(
  dependencies: AppDependencies | Orders = {},
  errorMapperOverride?: OrderErrorHttpMapper,
): Application {
  const resolved = resolveDependencies(dependencies, errorMapperOverride);
  const errorMapper = resolved.errorMapper ?? new OrderErrorMapper();
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: JSON_BODY_LIMIT, strict: true }));

  app.get('/health', (_request, response) => {
    response.status(200).json({
      status: 'ok',
      service: SERVICE_NAME,
    });
  });

  const router = new ExpressHttpRouter(app, {
    errorMapper,
    jsonBodyLimit: JSON_BODY_LIMIT,
  });

  if (resolved.orders !== undefined) {
    const controller = new OrdersController(resolved.orders, errorMapper);
    controller.register(router);
  }

  app.use((_request, response) => {
    response.status(404).json(notFoundBody());
  });
  app.use(createErrorHandler(errorMapper));

  return app;
}

export const buildApp = createApp;
export const createApplication = createApp;

export default createApp;

// === ARCHIVO: app/src/server.ts ===
import { randomBytes } from 'crypto';
import {
  createServer as createNodeHttpServer,
  type Server as HttpServer,
} from 'http';
import type { Application } from 'express';
import { createApp } from './app';
import { loadConfig, type EnvConfig } from './config/env';
import {
  type ListOrdersRequest,
  type OrderListCriteria,
  type OrderStatus,
} from './domain/orders/Order';
import { OrderCursorCodec } from './domain/orders/OrderCursor';
import {
  OrderReadStrategy,
  type OrderCursorPosition,
  type OrderListQueryPolicy,
} from './domain/orders/OrderListQueryPolicy';
import type { OrderRepository } from './domain/orders/OrderRepository';
import type { Orders } from './domain/orders/Orders';
import {
  InvalidCursorError,
  ValidationError,
} from './domain/orders/errors';
import { OrderListQuery } from './application/orders/OrderListQuery';
import { OrderService } from './application/orders/OrderService';
import type { OrderErrorHttpMapper } from './application/http/OrderErrorHttpMapper';
import { createDynamoDbClients } from './infrastructure/dynamodb/dynamoDbClients';
import { DynamoOrderRepository } from './infrastructure/dynamodb/DynamoOrderRepository';
import { OrderErrorMapper } from './infrastructure/http/OrderErrorMapper';

export interface OrdersApplicationContext {
  readonly app: Application;
  readonly config: EnvConfig;
  readonly repository: OrderRepository;
  readonly orders: Orders;
  readonly queryPolicy: OrderListQueryPolicy;
  readonly orderListQuery: OrderListQuery;
  readonly errorMapper: OrderErrorHttpMapper;
}

export interface RunningOrdersServer extends OrdersApplicationContext {
  readonly server: HttpServer;
  readonly port: number;
  close(): Promise<void>;
}

const DEFAULT_PORT = 3000;
const DEFAULT_REGION = 'us-east-1';
const DEFAULT_TABLE_NAME = 'orders';
const DEFAULT_STATUS_INDEX = 'status-createdAt-index';
const ORDER_STATUS_VALUES: readonly OrderStatus[] = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

function readText(value: string | undefined): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function readPort(value: string | undefined): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed >= 1 && parsed <= 65535
    ? parsed
    : DEFAULT_PORT;
}

function fallbackConfig(): EnvConfig {
  const nodeEnv = readText(process.env.NODE_ENV) ?? 'development';
  const orderCursorSecret =
    readText(process.env.ORDER_CURSOR_SECRET) ??
    randomBytes(32).toString('base64url');

  return {
    nodeEnv,
    isProduction: nodeEnv === 'production',
    port: readPort(process.env.PORT),
    awsRegion:
      readText(process.env.AWS_REGION) ??
      readText(process.env.AWS_DEFAULT_REGION) ??
      DEFAULT_REGION,
    dynamoDbEndpoint: readText(process.env.DYNAMODB_ENDPOINT),
    ordersTableName:
      readText(process.env.ORDERS_TABLE_NAME) ?? DEFAULT_TABLE_NAME,
    ordersStatusCreatedAtIndex:
      readText(process.env.ORDERS_STATUS_CREATED_AT_INDEX) ??
      DEFAULT_STATUS_INDEX,
    orderCursorSecret,
  };
}

/**
 * El arranque HTTP no debe depender de servicios externos ni de un archivo de
 * entorno completo. Si falta el secreto se usa uno efímero del proceso; nunca
 * se escribe una credencial fija en el código.
 */
function loadRuntimeConfig(): EnvConfig {
  if (readText(process.env.ORDER_CURSOR_SECRET) === undefined) {
    process.env.ORDER_CURSOR_SECRET = randomBytes(32).toString('base64url');
    console.warn(
      '[orders-api] ORDER_CURSOR_SECRET no está definido; se generó un secreto efímero para este proceso.',
    );
  }

  try {
    return loadConfig();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(
      `[orders-api] No fue posible cargar la configuración validada (${message}); se usarán valores locales.`,
    );
    return fallbackConfig();
  }
}

function parseOrderStatus(value: string | undefined): OrderStatus | undefined {
  const normalized = readText(value)?.toUpperCase();
  if (normalized === undefined) {
    return undefined;
  }

  const status = ORDER_STATUS_VALUES.find((candidate) => candidate === normalized);
  if (status === undefined) {
    throw new ValidationError('El estado de la orden no es válido.', [
      {
        field: 'status',
        message: `El estado debe ser uno de: ${ORDER_STATUS_VALUES.join(', ')}.`,
      },
    ]);
  }

  return status;
}

function normalizeLimit(value: number | undefined): number {
  if (value === undefined) {
    return 20;
  }

  if (!Number.isSafeInteger(value) || value < 1) {
    throw new ValidationError('El límite de paginación no es válido.', [
      {
        field: 'limit',
        message: 'El límite debe ser un entero positivo.',
      },
    ]);
  }

  return Math.min(value, 100);
}

function normalizeOrderListQuery(query: ListOrdersRequest): OrderListCriteria {
  return {
    status: parseOrderStatus(query.status),
    customerId: readText(query.customerId),
    limit: normalizeLimit(query.limit),
    cursor: readText(query.cursor),
  };
}

function selectOrderReadStrategy(
  criteria: OrderListCriteria,
): OrderReadStrategy {
  return criteria.status !== undefined
    ? OrderReadStrategy.STATUS_CREATED_AT_INDEX
    : OrderReadStrategy.BOUNDED_SCAN;
}

function parseOrderReadStrategy(value: string): OrderReadStrategy {
  if (
    value === OrderReadStrategy.STATUS_CREATED_AT_INDEX ||
    value === OrderReadStrategy.BOUNDED_SCAN
  ) {
    return value;
  }

  throw new InvalidCursorError('El cursor contiene una estrategia desconocida.');
}

function buildCursorFilters(criteria: OrderListCriteria): {
  status?: string;
  customerId?: string;
} {
  const filters: { status?: string; customerId?: string } = {};

  if (criteria.status !== undefined) {
    filters.status = criteria.status;
  }
  if (criteria.customerId !== undefined) {
    filters.customerId = criteria.customerId;
  }

  return filters;
}

/**
 * Adaptador de composición para la política de consulta. Mantiene la política
 * fuera de los casos de uso y permite que OrderService reciba únicamente el
 * puerto que necesita.
 */
function createOrderListQueryPolicy(
  cursorCodec: OrderCursorCodec,
): OrderListQueryPolicy {
  return {
    normalize: normalizeOrderListQuery,
    selectStrategy: selectOrderReadStrategy,
    createCursor(
      criteria: OrderListCriteria,
      lastEvaluatedKey: Record<string, unknown>,
      strategy?: OrderReadStrategy,
    ): string {
      return cursorCodec.create({
        strategy: strategy ?? selectOrderReadStrategy(criteria),
        filters: buildCursorFilters(criteria),
        lastEvaluatedKey,
      });
    },
    readCursor(
      cursor: string,
      criteria: OrderListCriteria,
    ): OrderCursorPosition {
      const payload = cursorCodec.decode(
        cursor,
        buildCursorFilters(criteria),
      );
      const strategy = parseOrderReadStrategy(payload.strategy);

      if (strategy !== selectOrderReadStrategy(criteria)) {
        throw new InvalidCursorError(
          'El cursor no corresponde a la estrategia de la consulta actual.',
        );
      }

      return {
        strategy,
        lastEvaluatedKey: payload.lastEvaluatedKey,
      };
    },
  };
}

export function createApplicationContext(): OrdersApplicationContext {
  const config = loadRuntimeConfig();
  const clients = createDynamoDbClients(config);
  const repository = new DynamoOrderRepository(
    clients.documentClient,
    config.ordersTableName,
  );
  const cursorCodec = new OrderCursorCodec({
    secret: config.orderCursorSecret,
  });
  const queryPolicy = createOrderListQueryPolicy(cursorCodec);
  const orderListQuery = new OrderListQuery(queryPolicy, cursorCodec);
  const orders: Orders = new OrderService(repository, orderListQuery);
  const errorMapper: OrderErrorHttpMapper = new OrderErrorMapper();
  const app = createApp({ orders, errorMapper });

  return {
    app,
    config,
    repository,
    orders,
    queryPolicy,
    orderListQuery,
    errorMapper,
  };
}

export const createServer = createApplicationContext;
export const buildApplication = createApplicationContext;

function normalizeListenPort(value: number, fallback: number): number {
  return Number.isInteger(value) && value >= 0 && value <= 65535
    ? value
    : fallback;
}

function readListeningPort(server: HttpServer, fallback: number): number {
  const address = server.address();
  return address !== null && typeof address === 'object'
    ? address.port
    : fallback;
}

function createCloseHandler(server: HttpServer): () => Promise<void> {
  let closePromise: Promise<void> | undefined;

  return () => {
    if (closePromise !== undefined) {
      return closePromise;
    }

    closePromise = new Promise<void>((resolve, reject) => {
      if (!server.listening) {
        resolve();
        return;
      }

      server.close((error?: Error) => {
        if (error !== undefined) {
          reject(error);
          return;
        }
        resolve();
      });
    });

    return closePromise;
  };
}

export async function startServer(
  portOverride?: number,
): Promise<RunningOrdersServer> {
  const context = createApplicationContext();
  const requestedPort = normalizeListenPort(
    portOverride ?? context.config.port,
    context.config.port,
  );
  const host = readText(process.env.HOST) ?? '0.0.0.0';
  const server = createNodeHttpServer(context.app);

  server.listen(requestedPort, host);

  await new Promise<void>((resolve, reject) => {
    function onError(error: Error): void {
      server.removeListener('listening', onListening);
      reject(error);
    }

    function onListening(): void {
      server.removeListener('error', onError);
      resolve();
    }

    server.once('error', onError);
    server.once('listening', onListening);
  });

  const port = readListeningPort(server, requestedPort);
  const close = createCloseHandler(server);

  server.on('error', (error: Error) => {
    console.error(`[orders-api] Error del servidor HTTP: ${error.message}`);
  });
  console.info(
    `[orders-api] API de órdenes escuchando en http://${host}:${port}`,
  );

  return {
    ...context,
    server,
    port,
    close,
  };
}

function reportFatalStartupError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[orders-api] No fue posible iniciar el servidor: ${message}`);
  process.exitCode = 1;
}

export async function runCli(): Promise<void> {
  const running = await startServer();
  let stopping = false;

  const shutdown = (signal: string): void => {
    if (stopping) {
      return;
    }

    stopping = true;
    console.info(`[orders-api] ${signal} recibido; cerrando el servidor HTTP.`);

    void running
      .close()
      .then(() => {
        process.exitCode = 0;
      })
      .catch((error: unknown) => {
        reportFatalStartupError(error);
      });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

if (require.main === module) {
  void runCli().catch(reportFatalStartupError);
}

export default startServer;

// === ARCHIVO: app/src/main.ts ===
#!/usr/bin/env node

import { runCli } from './server';

export { runCli };
export { createApp, buildApp, createApplication } from './app';
export {
  buildApplication,
  createApplicationContext,
  createServer,
  startServer,
} from './server';
export type { AppDependencies, CreateAppOptions } from './app';
export type {
  OrdersApplicationContext,
  RunningOrdersServer,
} from './server';

function reportFatalError(error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[orders-api] Fallo el arranque: ${message}`);
  process.exitCode = 1;
}

if (require.main === module) {
  void runCli().catch(reportFatalError);
}

// === ARCHIVO: app/src/acceptance/f2.test.ts ===
import { request, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../app';
import { OrderService } from '../application/orders/OrderService';
import { InMemoryOrderRepository } from '../testing/InMemoryOrderRepository';

type App = ReturnType<typeof createApp>;

function listen(app: App): Promise<Server> {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => resolve(server));
  });
}

function send(
  server: Server,
  method: string,
  path: string,
  body?: unknown,
): Promise<{ status: number; body: any }> {
  const address = server.address() as AddressInfo;
  const payload = body === undefined ? undefined : JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const req = request(
      {
        host: '127.0.0.1',
        port: address.port,
        path,
        method,
        headers:
          payload === undefined
            ? {}
            : {
                'content-type': 'application/json',
                'content-length': Buffer.byteLength(payload),
              },
      },
      (res) => {
        let raw = '';
        res.setEncoding('utf8');
        res.on('data', (chunk: string) => {
          raw += chunk;
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode ?? 0,
            body: raw.length > 0 ? JSON.parse(raw) : undefined,
          });
        });
      },
    );
    req.on('error', reject);
    if (payload !== undefined) {
      req.write(payload);
    }
    req.end();
  });
}

function validOrder(orderId?: string) {
  return {
    ...(orderId === undefined ? {} : { orderId }),
    customerId: 'customer-1',
    items: [{ productId: 'product-1', quantity: 2, unitPriceInCents: 500 }],
  };
}

describe('API REST de órdenes (fase 2)', () => {
  let server: Server;

  beforeEach(async () => {
    server = await listen(createApp(new OrderService(new InMemoryOrderRepository())));
  });

  afterEach(
    () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  it('Crea una orden y devuelve 201 con el total calculado', async () => {
    const response = await send(server, 'POST', '/orders', validOrder());

    expect(response.status).toBe(201);
    expect(typeof response.body.orderId).toBe('string');
    expect(response.body.totalInCents).toBe(1000);
    expect(response.body.items[0].subtotalInCents).toBe(1000);
  });

// === ARCHIVO: app/src/acceptance/f3.test.ts ===
// Pruebas de aceptación de la fase 3: pruebas y optimización de la API REST de órdenes.
// Se ejercitan únicamente a través de la API pública del servicio de órdenes y del
// repositorio en memoria, sin red, sin DynamoDB real y sin reloj real.
import { OrderService } from '../application/orders/OrderService';
import { InMemoryOrderRepository } from '../testing/InMemoryOrderRepository';
import { OrderNotFoundError, ValidationError } from '../domain/orders/errors';
import type { CreateOrderInput, UpdateOrderInput } from '../domain/orders/Order';

const validOrderInput = (customerId = 'cliente-42'): CreateOrderInput => ({
  orderId: undefined,
  customerId,
  items: [
    { productId: 'producto-1', quantity: 2, unitPriceInCents: 1500 },
    { productId: 'producto-2', quantity: 1, unitPriceInCents: 990 },
  ],
});

const buildService = (): { service: OrderService; repository: InMemoryOrderRepository } => {
  const repository = new InMemoryOrderRepository();
  const service = new OrderService(repository);
  return { service, repository };
};

describe('Fase 3 — pruebas y optimización de la API REST de órdenes', () => {
  it('Crea una orden con total calculado y versión inicial', async () => {
    const { service } = buildService();

    const order = await service.createOrder(validOrderInput());

    expect(order.customerId).toBe('cliente-42');
    expect(order.totalInCents).toBe(2 * 1500 + 990);
    expect(order.version).toBe(1);
    expect(order.status).toBe('PENDING');
  });

  it('Rechaza crear una orden sin ítems con un error de validación', async () => {
    const { service } = buildService();

    await expect(
      service.createOrder({ orderId: undefined, customerId: 'cliente-42', items: [] }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('Devuelve OrderNotFoundError al consultar una orden inexistente', async () => {
    const { service } = buildService();

    await expect(service.getOrder('orden-inexistente')).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it('Incrementa la versión al actualizar el estado de una orden', async () => {
    const { service } = buildService();
    const created = await service.createOrder(validOrderInput());

    const updateInput: UpdateOrderInput = { version: created.version, status: 'CONFIRMED' };
    const updated = await service.updateOrder(created.orderId, updateInput);

    expect(updated.status).toBe('CONFIRMED');
    expect(updated.version).toBe(created.version + 1);
  });

  it('Rechaza una transición de estado no permitida desde un estado terminal', async () => {
    const { service } = buildService();
    const created = await service.createOrder(validOrderInput());
    const confirmed = await service.updateOrder(created.orderId, {
      version: created.version,
      status: 'CONFIRMED',
    });
    const shipped = await service.updateOrder(confirmed.orderId, {
      version: confirmed.version,
      status: 'SHIPPED',
    });
    const delivered = await service.updateOrder(shipped.orderId, {
      version: shipped.version,
      status: 'DELIVERED',
    });

    await expect(
      service.updateOrder(delivered.orderId, { version: delivered.version, status: 'PENDING' }),
    ).rejects.toThrow();
  });

  it('Elimina una orden existente y luego reporta que no existe', async () => {
    const { service } = buildService();
    const created = await service.createOrder(validOrderInput());

    await service.deleteOrder(created.orderId, created.version);

    await expect(service.getOrder(created.orderId)).rejects.toBeInstanceOf(OrderNotFoundError);
  });

  it('Pagina el listado respetando el límite y devuelve un cursor cuando hay más resultados', async () => {
    const { service } = buildService();
    await service.createOrder(validOrderInput('cliente-1'));
    await service.createOrder(validOrderInput('cliente-2'));
    await service.createOrder(validOrderInput('cliente-3'));

    const page = await service.listOrders({ limit: 2 });

    expect(page.items).toHaveLength(2);
    expect(page.limit).toBe(2);
    expect(page.nextCursor).toBeDefined();
  });

  it('Aplica el límite predeterminado de 20 cuando no se indica limit', async () => {
    const { service } = buildService();
    await service.createOrder(validOrderInput());

    const page = await service.listOrders({});

    expect(page.limit).toBe(20);
    expect(page.items.length).toBeLessThanOrEqual(20);
  });
});

// === ARCHIVO: infra/versions.tf ===
terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "= 5.100.0"
    }
  }
}

// === ARCHIVO: infra/providers.tf ===
provider "aws" {
  region = "us-east-1"
}

// === ARCHIVO: infra/variables.tf ===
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

// === ARCHIVO: infra/modules/orders-table/main.tf ===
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

// === ARCHIVO: infra/modules/orders-table/variables.tf ===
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

// === ARCHIVO: infra/modules/orders-table/outputs.tf ===
# Salidas del módulo: identifican la tabla creada y la política IAM de acceso.
# La raíz las reexpone para que otros componentes (API, tareas o pipelines)
# consuman nombres y ARN sin recalcularlos.

output "table_name" {
  description = "Nombre físico de la tabla de órdenes."
  value       = aws_dynamodb_table.orders.name
}

output "table_arn" {
  description = "ARN de la tabla de órdenes, útil para políticas y permisos de otros componentes."
  value       = aws_dynamodb_table.orders.arn
}

output "table_id" {
  description = "Identificador de la tabla según el provider; normalmente coincide con el nombre físico."
  value       = aws_dynamodb_table.orders.id
}

output "status_index_name" {
  description = "Nombre efectivo del GSI por estado y fecha de creación."
  value       = var.status_index_name
}

output "access_policy_arn" {
  description = "ARN de la política IAM de mínimo privilegio para el CRUD y las consultas de la tabla."
  value       = aws_iam_policy.orders_access.arn
}

output "access_policy_name" {
  description = "Nombre de la política IAM creada, para adjuntarla a roles de ejecución."
  value       = aws_iam_policy.orders_access.name
}

output "access_policy_json" {
  description = "Documento JSON de la política, expuesto para verificación y auditoría."
  value       = data.aws_iam_policy_document.orders_access.json
}

// === ARCHIVO: infra/modules/orders-table/iam.tf ===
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

// === ARCHIVO: infra/environments/dev/terraform.tfvars ===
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

// === ARCHIVO: infra/terraform.tfvars.example ===
# Ejemplo de configuración para la composición raíz de órdenes.
#
# Puede utilizarse directamente:
#   terraform plan -var-file=terraform.tfvars.example
#
# O copiarse para mantener valores locales no versionados:
#   cp terraform.tfvars.example terraform.tfvars
#
# No incluyas access keys, secret keys, tokens ni perfiles con credenciales.
# La autenticación debe resolverse por el entorno de ejecución, AWS_PROFILE,
# AWS SSO o un rol de IAM.

# Prefijo lógico del sistema y nombre del entorno desplegado.
project_name = "orders-crud"
environment  = "dev"

# Región de referencia. El provider incluido en esta composición usa us-east-1.
aws_region = "us-east-1"

# Nombre base de la tabla e índice para consultar por estado y fecha.
# La fecha createdAt se almacena como ISO 8601 UTC para conservar el orden
# lexicográfico cronológico dentro del GSI.
table_name        = "orders"
status_index_name = "status-createdAt-index"

# Vacío para AWS. Para un emulador local compatible puede usarse, por ejemplo,
# "http://localhost:8000", siempre que la composición del provider lo habilite.
dynamodb_endpoint = ""

# Controles de durabilidad, cifrado y protección contra borrado.
# En producción se recomienda activar las tres opciones.
enable_point_in_time_recovery = true
enable_server_side_encryption = true
deletion_protection_enabled   = false

# Nombre del atributo numérico de expiración. La cadena vacía desactiva TTL.
ttl_attribute_name = ""

# Etiquetas adicionales para gobierno, costos y operación.
tags = {
  Project     = "orders-crud"
  Environment = "dev"
  ManagedBy   = "Terraform"
  Owner       = "platform-team"
  CostCenter  = "engineering"
}

// === ARCHIVO: infra/README.md ===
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

// === ARCHIVO: infra/main.tf ===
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

// === ARCHIVO: infra/outputs.tf ===
# Estas salidas forman el contrato de infraestructura para los componentes que
# necesiten conectar la API o sus roles de ejecución con la tabla de órdenes.

output "table_name" {
  description = "Nombre físico de la tabla DynamoDB de órdenes."
  value       = module.orders_table.table_name
}

output "table_arn" {
  description = "ARN de la tabla, útil para permisos, observabilidad e integraciones."
  value       = module.orders_table.table_arn
}

output "table_id" {
  description = "Identificador asignado por AWS a la tabla de órdenes."
  value       = module.orders_table.table_id
}

output "status_index_name" {
  description = "Nombre del índice que permite consultar órdenes por estado y fecha."
  value       = module.orders_table.status_index_name
}

output "access_policy_arn" {
  description = "ARN de la política IAM de acceso acotado a la tabla y su índice."
  value       = module.orders_table.access_policy_arn
}

output "access_policy_name" {
  description = "Nombre de la política IAM que puede adjuntarse a un rol de ejecución."
  value       = module.orders_table.access_policy_name
}

// === ARCHIVO: infra/modules/orders-table/tests/orders_table.tftest.hcl ===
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

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  dynamodb-local:
    image: "amazon/dynamodb-local:2.5.2"
    command: ["-jar","DynamoDBLocal.jar","-sharedDb","-inMemory"]
    ports:
      - "127.0.0.1:8000:8000"
    healthcheck:
      test: ["CMD-SHELL","bash -c ':> /dev/tcp/127.0.0.1/8000' || exit 1"]
      interval: 10s
      timeout: 5s
      retries: 10
      start_period: 5s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| DynamoDB Local | `amazon/dynamodb-local:2.5.2` | 8000 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.

Tablas de DynamoDB: `orders` (pk `id`).


// === ARCHIVO: infra-local/dynamodb/create-tables.sh ===
#!/usr/bin/env bash
# Crea las tablas en DynamoDB Local (idempotente). Credenciales dummy: DynamoDB Local no valida firmas.
set -euo pipefail

export AWS_ACCESS_KEY_ID=local
export AWS_SECRET_ACCESS_KEY=local
export AWS_REGION=us-east-1
ENDPOINT="${DYNAMODB_ENDPOINT:-http://localhost:8000}"

create_table() {
  local name="$1" pk="$2" sk="${3:-}"
  if aws dynamodb describe-table --table-name "$name" --endpoint-url "$ENDPOINT" >/dev/null 2>&1; then
    echo "Tabla $name ya existe"
    return
  fi
  local attrs="AttributeName=$pk,AttributeType=S"
  local keys="AttributeName=$pk,KeyType=HASH"
  if [ -n "$sk" ]; then
    attrs="$attrs AttributeName=$sk,AttributeType=S"
    keys="$keys AttributeName=$sk,KeyType=RANGE"
  fi
  # shellcheck disable=SC2086
  aws dynamodb create-table --table-name "$name" --attribute-definitions $attrs --key-schema $keys \
    --billing-mode PAY_PER_REQUEST --endpoint-url "$ENDPOINT" >/dev/null
  echo "Tabla $name creada"
}

create_table "orders" "id"

```
