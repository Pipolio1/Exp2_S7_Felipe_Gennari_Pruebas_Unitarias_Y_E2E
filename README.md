# Agencia de Viajes — Semana 7

Aplicación React de una **agencia de viajes** con una suite completa de
**calidad de código**: pruebas unitarias con **Jest + React Testing Library**,
respuestas mock con **MSW**, linting con **oxlint** y pruebas **End-to-End con
Cypress**. La app integra una **API REST** mock para listar destinos y una
**API GraphQL** mock para consultar vuelos y hoteles de cada destino, con
navegación implementada con **React Router**.

**Demo en vivo:** https://pipolio1.github.io/Exp2_S7_Felipe_Gennari_Pruebas_Unitarias_Y_E2E/

## Características

- **API REST mock** (`GET /api/destinos`): lista los destinos disponibles con país,
  descripción y actividades populares.
- **API GraphQL mock** (`POST /graphql`, operación `GetDestinoDetalle`): una sola
  consulta devuelve los vuelos y hoteles del destino seleccionado, con precios y
  disponibilidad, fechas de salida y regreso para los vuelos y fechas de entrada
  y salida (período de disponibilidad) para los hoteles — el cliente define los
  campos exactos que necesita, evitando over-fetching y múltiples solicitudes.
- **Flujo de planificación**: el usuario elige un destino en la portada (o en la
  barra de navegación) y luego alterna entre las pestañas **Vuelos** y **Hoteles**.
- Navegación con React Router: home con destinos, vista por destino y página 404.
- Manejo de estado con `useState`/`useEffect` (hook `useFetch` y pestañas),
  indicador de carga en cada petición y estados vacíos (p. ej. Sídney).
- Manejo de errores: códigos HTTP en REST y campo `errors` en GraphQL, con
  mensajes claros, botón de reintento (oculto cuando el destino no existe) y
  opción de volver al inicio.
- Optimización: caché en memoria con expiración (5 min), deduplicación de
  peticiones en curso, invalidación al reintentar y `AbortController` para
  cancelar peticiones obsoletas.
- Interfaz responsiva: media queries para pantallas pequeñas (< 640px).

## Requisitos

- Node.js 18+

## Ejecutar en desarrollo

```bash
npm install
npm run dev
```

Abrir http://localhost:5173/Exp2_S7_Felipe_Gennari_Pruebas_Unitarias_Y_E2E/

## Build de producción

```bash
npm run build
```

## Desplegar en GitHub Pages

```bash
npm run deploy
```

Publica `dist/` en la rama `gh-pages`. Los mocks de MSW también funcionan en
producción, por lo que la demo responde las solicitudes REST y GraphQL sin
backend.

## Linting

El proyecto usa **oxlint** para mantener el código limpio y consistente:
detecta errores, variables sin usar y patrones problemáticos antes de ejecutar
el código (reglas en `.oxlintrc.json`).

```bash
npm run lint
```

## Pruebas unitarias con Jest + React Testing Library

La aplicación incluye pruebas unitarias con **Jest** y **React Testing Library**,
y respuestas mock con **MSW** (`setupServer` de `msw/node`) que cubren todas las
integraciones con el backend: la API REST (`GET /api/destinos`) y la API GraphQL
(`POST /graphql`, operación `GetDestinoDetalle`).

```bash
npm test              # ejecuta las pruebas
npm run test:coverage # ejecuta las pruebas con reporte de cobertura
```

Cobertura actual: **100% de sentencias, funciones, líneas y ramas**
(53 pruebas en 14 suites; el mínimo exigido es 60% en las tres primeras
métricas). El umbral mínimo (60%) está configurado en `jest.config.cjs`,
por lo que la cobertura se verifica en cada ejecución.

Las pruebas están organizadas en carpetas `__tests__/` junto a cada módulo:

- `services/__tests__/`: caché en memoria (TTL, invalidación, deduplicación),
  API REST (éxito, 404, 500, JSON inválido, error de red y cancelación con
  `AbortError`) y API GraphQL (éxito, destino inexistente → 404 desde el
  campo `errors`, error HTTP, JSON inválido, red y cancelación).
- `mocks/__tests__/handlers.test.js`: los handlers reales de MSW sin
  overrides — el catálogo REST, el detalle GraphQL de un destino, el
  destino inexistente y el fallo 500 aleatorio (con `Math.random` controlado).
- `hooks/__tests__/useFetch.test.jsx`: estados de carga/error/datos, reintento
  con invalidación, compartición de peticiones en curso y cancelación al
  desmontar.
- `components/__tests__/`: tarjetas de destino/vuelo/hotel, spinner, mensaje de
  error (reintento oculto ante 404) y barra de navegación (incluido el enlace
  activo según la ruta).
- `pages/__tests__/`: portada (carga, catálogo, error + reintento), detalle de
  destino (alternar pestañas Vuelos/Hoteles, estado vacío de Sídney, destino
  inexistente) y página 404, además de las rutas de `App`.
- `main.test.jsx`: el arranque de la aplicación — montaje cuando el worker de
  MSW inicia bien y aviso de error cuando no logra registrarse.

Los escenarios se controlan con `server.use()` en cada prueba, lo que las hace
deterministas a pesar del fallo 500 aleatorio que simula el mock de GraphQL.

## Pruebas E2E con Cypress

La aplicación incluye pruebas **End-to-End** con **Cypress**, que validan los
flujos completos del usuario contra el dev server de Vite con los mocks de MSW
activos en el navegador (sin backend real).

```bash
npm run test:e2e      # levanta el dev server, espera y corre Cypress headless
npm run test:e2e:open # igual, pero abre la interfaz interactiva de Cypress
```

Ambos comandos usan `start-server-and-test`: levantan Vite con
`vite --mode e2e`, esperan a que responda y luego ejecutan Cypress. No hace
falta abrir dos terminales.

**Determinismo:** el mock de GraphQL simula un fallo 500 aleatorio (~10%) que
haría frágiles las pruebas E2E. En modo `e2e` ese fallo se desactiva
(`import.meta.env.MODE` en `src/mocks/handlers.js`); en desarrollo normal y en
las pruebas unitarias sigue activo.

Las 6 pruebas (`cypress/e2e/`) cubren los flujos principales:

- `home.cy.js`: carga del catálogo REST — spinner, título y las 6 tarjetas de
  destino, junto a los enlaces del navbar.
- `destino.cy.js`: navegación a París con sus vuelos, alternancia entre las
  pestañas Vuelos/Hoteles sin nueva carga (datos en caché) y estado vacío de
  Sídney.
- `errores.cy.js`: destino inexistente (error 404 de GraphQL, sin botón de
  reintento y con "Volver al inicio") y página 404 para rutas desconocidas.

## Pruebas en distintos navegadores

La aplicación fue probada en **Google Chrome**, **Mozilla Firefox** y
**Microsoft Edge** (versiones actuales), verificando:

- Carga de destinos (REST) y detalle de vuelos/hoteles (GraphQL) sin errores.
- Navegación fluida entre rutas, incluida la página 404 y el botón de reintento.
- Diseño responsivo con el modo de dispositivo de las DevTools (móvil y escritorio).
- Compatibilidad del Service Worker de MSW (requiere HTTPS o localhost, condición
  cumplida en desarrollo y en GitHub Pages).

## Estructura

```
src/
├── mocks/        # MSW: datos, handlers REST y GraphQL, worker
├── services/     # api.js (REST), graphql.js (GraphQL), cache.js (caché)
├── hooks/        # useFetch: estados de carga/error, caché y reintento
├── components/   # Navbar, DestinoCard, VueloCard, HotelCard,
│                 # LoadingSpinner, ErrorMessage
└── pages/        # HomePage, DestinoPage, NotFoundPage

cypress/
└── e2e/          # Pruebas E2E: home.cy.js, destino.cy.js, errores.cy.js
```
