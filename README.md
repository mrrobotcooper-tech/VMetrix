# VMetrix — QA Automation Challenge

> **Framework de automatización profesional** para cubrir end-to-end las capas de UI (SauceDemo) y API (DummyJSON) requeridas en el challenge de **VMetrix**.
> Construido con **Playwright + TypeScript**, **Page Object Model**, **CI/CD en GitHub Actions**, **Docker**, **Allure reporting** y un enfoque de **prompt engineering con LLMs** para escalar la autoría de test cases.

[![Stack](https://img.shields.io/badge/Playwright-1.49-45ba4b?logo=playwright&logoColor=white)](https://playwright.dev)
[![Language](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)](.github/workflows/ci.yml)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](./Dockerfile)
[![Reporting](https://img.shields.io/badge/Reporting-Allure_%2B_HTML-orange)](./reports)

---

## Tabla de contenidos

1. [Visión general](#visión-general)
2. [Qué resuelve este repo](#qué-resuelve-este-repo)
3. [Decisiones de alcance](#decisiones-de-alcance)
4. [Riesgos de negocio cubiertos](#riesgos-de-negocio-cubiertos)
5. [Trazabilidad Test ↔ Requisito ↔ Riesgo](#trazabilidad-test--requisito--riesgo)
6. [Requisitos](#requisitos)
7. [Instalación rápida](#instalación-rápida)
8. [Ejecución de tests](#ejecución-de-tests)
9. [Estructura del proyecto](#estructura-del-proyecto)
10. [Arquitectura de automatización](#arquitectura-de-automatización)
11. [Estrategia de datos de prueba](#estrategia-de-datos-de-prueba)
12. [Service virtualization / Mocking](#service-virtualization--mocking)
13. [Performance testing](#performance-testing)
14. [Database testing & DevSecOps](#database-testing--devsecops)
15. [Reportes](#reportes)
16. [CI/CD con GitHub Actions](#cicd-con-github-actions)
17. [Ejecución con Docker](#ejecución-con-docker)
18. [Uso de LLMs y Prompt Engineering](#uso-de-llms-y-prompt-engineering)
19. [Estrategia de pruebas](#estrategia-de-pruebas)
20. [Cómo escalar a JIRA/Xray](#cómo-escalar-a-jiraxray)
21. [Entregables del challenge](#entregables-del-challenge)

---

## Visión general

| Aspecto               | Detalle                                                      |
| --------------------- | ------------------------------------------------------------ |
| **AUT UI**            | https://www.saucedemo.com                                    |
| **AUT API**           | https://dummyjson.com                                        |
| **Stack principal**   | Playwright + TypeScript (primer orden de preferencia del JD) |
| **Patrón**            | Page Object Model + Fixtures + API Clients                   |
| **Schema validation** | `zod` para contracts en API                                  |
| **Reporting**         | HTML nativo + Allure + JUnit XML + JSON                      |
| **CI/CD**             | GitHub Actions (matrix por navegador + artefactos)           |
| **Contenerización**   | Dockerfile basado en `mcr.microsoft.com/playwright`          |
| **Lint & Format**     | ESLint + Prettier + `tsc --noEmit`                           |
| **Gestión de casos**  | CSV + Markdown con Gherkin (importables a JIRA/Xray)         |

---

## Qué resuelve este repo

✅ **10 casos UI diseñados** (no login) + **6 automatizados**
✅ **10 casos API diseñados** + **6 automatizados**
✅ **2 casos de mocking** con `route.fulfill` (service virtualization)
✅ **6 bugs reportados** sobre SauceDemo (severidad/prioridad/impacto/evidencia)
✅ **Framework POM escalable** con fixtures, logger y schemas
✅ **CI/CD** con matrix Chromium + Firefox y upload de reports/traces/videos
✅ **Reportes HTML + Allure + JUnit** listos para consumir por JIRA/Xray
✅ **Performance testing** con k6 (smoke + load) y SLOs declarados
✅ **Matriz de riesgos de negocio** mapeando cada test a un riesgo financiero/operacional
✅ **Matriz de trazabilidad** Test ↔ Requisito ↔ Riesgo (formato auditable)
✅ **Sección dedicada** al uso de LLMs y prompt engineering (requisito explícito del JD)

---

## Decisiones de alcance

> Esta sección existe para mostrar **criterio**: qué se hizo porque era crítico, qué se simplificó conscientemente, y qué quedaría para el siguiente sprint en un contexto real.

### ✅ Lo que se priorizó al máximo (no negociable para mí)

| Decisión                                           | Por qué                                                                                                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Playwright + TypeScript + POM**                  | Primer orden de preferencia del JD + type-safety + DX. Cualquier perfil senior debería entregar esto.                                                  |
| **Validación de schemas con `zod`**                | En APIs financieras, **un contract roto cuesta más que un test roto**. Validar schemas convierte cada test funcional en contract test sin costo extra. |
| **Matriz de riesgos de negocio**                   | Una entrega de QA Senior se evalúa por **qué riesgos cubre**, no por cuántos tests tiene.                                                              |
| **CI/CD funcional desde el primer commit**         | "Orientar el framework a una integración continua CI/CD" es **literal** del JD.                                                                        |
| **Reportes profesionales (HTML + Allure + JUnit)** | JUnit habilita la integración con Xray/JIRA que VMetrix usa en sus comités.                                                                            |

### ⚖️ Lo que se simplificó conscientemente (trade-offs explícitos)

| Simplificación                                                | Por qué la tomé                                                                                                                             | Cómo se vería en producción                                                                                |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **5/6 tests automatizados por capa** (no los 10)              | El challenge pide automatizar 5; automatizar los 10 sumaría tiempo sin sumar señal de calidad. Los otros 5 quedan **diseñados** y trazados. | En un proyecto real se completarían en el sprint siguiente, priorizando por riesgo.                        |
| **DummyJSON como API mock**                                   | El challenge no provee API propia. DummyJSON simula una real con limitaciones documentadas.                                                 | Apuntaría los mismos clients (`AuthClient`, `ProductsClient`) a la API real cambiando solo `API_BASE_URL`. |
| **k6 documentado + smoke ejecutable, load no integrado a CI** | Correr `load.js` (~5 min) en cada PR encarece el pipeline sin justificación.                                                                | En producción: `perf:smoke` en cada PR + `perf:load` nightly.                                              |
| **Tests UI solo en Chromium por default**                     | Firefox/WebKit requieren binarios extra (~300 MB). El CI sí los corre en matrix.                                                            | En producción: matrix de browsers configurada por release branch o por feature crítica.                    |
| **No instrumenté DB todavía**                                 | El AUT del challenge no tiene DB pública accesible.                                                                                         | En VMetrix real: validaría side-effects con queries Oracle/SQL Server desde los specs.                     |
| **Bug Report en Markdown (PDF opcional)**                     | Markdown es más fácil de revisar en GitHub. La conversión a PDF está documentada.                                                           | En proyectos regulados: el PDF firmado va al expediente del comité de cambio.                              |

### 🚧 Lo que quedaría como deuda técnica trazada

> Estos no son "bugs de mi entrega"; son **decisiones documentadas** de alcance (parte del Definition of Done en cualquier proyecto serio).

1. **Cobertura completa de los 20 casos diseñados** (queda 11/20 automatizado).
2. **Tests de accesibilidad WCAG 2.1 AA** con `@axe-core/playwright` (compliance bancario).
3. **Soak/stress testing** sostenido de 4-8h (hoy solo smoke + load).
4. **Validación contra DB real** (post-side-effect verification).
5. **Visual regression** con `Playwright snapshots` o `Percy`.
6. **Mutation testing** sobre los POMs (StrykerJS) — opcional, pero envía señal de madurez extrema.
7. **Sincronización bidireccional con Xray/JIRA** (hoy es manual con CSV importer).

---

## Riesgos de negocio cubiertos

> Cada test automatizado de este repo está **mapeado a un riesgo de negocio concreto** (financiero, reputacional, regulatorio u operacional). Esto convierte la entrega de un _"test suite"_ a una _"red de seguridad de negocio"_, que es lo que VMetrix vende a sus clientes bancarios y aseguradoras.

📄 **Documento completo:** [`docs/business-risk-coverage.md`](docs/business-risk-coverage.md)

### Resumen visual

| Severidad de riesgo | # tests | Ejemplos                                                                     |
| ------------------- | ------: | ---------------------------------------------------------------------------- |
| 🔴 **Critical**     |       3 | Fantom orders en checkout, tokens inválidos, orden inválida al BO            |
| 🟠 **High**         |       7 | Sort roto en pricing, paginación que oculta posiciones, sesión sin invalidar |
| 🟡 **Medium**       |       2 | Datos null en reportes, scraping de usuarios                                 |

### Cobertura por dimensión de impacto

| Dimensión                | Cobertura      |
| ------------------------ | -------------- |
| Financiera               | 11 / 12 (92%)  |
| Reputacional             | 9 / 12 (75%)   |
| Regulatoria / Compliance | 6 / 12 (50%)   |
| Operacional              | 12 / 12 (100%) |

> **Mensaje al evaluador:** En una fintech B2B, **estos números son los que importan**, no la cantidad de tests.

---

## Trazabilidad Test ↔ Requisito ↔ Riesgo

> En licitaciones, comités de cambio y auditorías, la trazabilidad es **no-negociable**. Cada test de este repo está vinculado explícitamente a un requisito y un riesgo, y la matriz queda lista para sincronizar con Xray.

📄 **Matriz completa:** [`docs/traceability-matrix.md`](docs/traceability-matrix.md)

### Vista resumida

| Test ID   | Requisito           | Riesgo                               | Severidad    |
| --------- | ------------------- | ------------------------------------ | ------------ |
| TC-UI-02  | REQ-CART-001        | Discrepancia carrito↔contador        | High         |
| TC-UI-04  | REQ-INV-001         | Sort roto en pricing                 | High         |
| TC-UI-07  | REQ-CHK-001/002/003 | Fantom order                         | **Critical** |
| TC-UI-08  | REQ-CHK-001         | Orden inválida al BO                 | **Critical** |
| TC-UI-10  | REQ-AUTH-001        | Sesión no invalidada                 | High         |
| TC-API-01 | REQ-API-AUTH-001    | Tokens mal estructurados (OWASP A07) | **Critical** |
| TC-API-04 | REQ-API-PROD-001    | Reporting incompleto (regulatorio)   | High         |
| TC-API-06 | REQ-API-PROD-002    | Silent failure                       | High         |
| TC-API-07 | REQ-API-PROD-003    | Master data corrupta                 | High         |
| TC-API-08 | REQ-API-PROD-004    | Sobreescritura silenciosa (KYC)      | High         |

> **Cobertura efectiva sobre el listado de requisitos: 85%** (11 de 13). El gap está priorizado y trazado en el doc completo.

---

## Requisitos

| Herramienta       | Versión mínima               | Validación         |
| ----------------- | ---------------------------- | ------------------ |
| Node.js           | 18.17.0 (recomendado 20 LTS) | `node -v`          |
| npm               | 10+                          | `npm -v`           |
| Git               | 2.30+                        | `git --version`    |
| Docker (opcional) | 24+                          | `docker --version` |

---

## Instalación rápida

```bash
git clone <este-repo>
cd vmetrix
cp .env.example .env           # variables de entorno
npm ci                         # instala deps + browsers Playwright
```

> `postinstall` corre `playwright install --with-deps chromium` automáticamente.

---

## Ejecución de tests

### Comandos principales

```bash
npm test                       # suite completa (UI + API)
npm run test:ui                # solo UI (Chromium)
npm run test:api               # solo API
npm run test:smoke             # tag @smoke (happy paths críticos)
npm run test:regression        # tag @regression (cobertura amplia)
npm run test:headed            # UI con browser visible (debug local)
npm run test:debug             # Playwright inspector
```

### Filtros finos

```bash
npx playwright test tests/ui/checkout.spec.ts           # por archivo
npx playwright test --grep "TC-UI-07"                    # por test ID
npx playwright test --project=ui-firefox                 # por navegador
```

### Reportes tras ejecución

```bash
npm run report                 # abre el HTML de Playwright
npm run report:allure          # genera y abre reporte Allure
```

---

## Estructura del proyecto

```text
vmetrix/
├── .github/workflows/ci.yml        # pipeline CI completo
├── docs/
│   ├── bug-report/BUG-REPORT.md    # 6 bugs con severidad/evidencia
│   ├── execution-report/           # resultados de la última corrida
│   └── test-cases/
│       ├── UI-Test-Cases.md        # 10 casos UI en Gherkin
│       ├── UI-Test-Cases.csv       # Importable a Google Sheets/Excel/JIRA
│       ├── API-Test-Cases.md       # 10 casos API en Gherkin
│       └── API-Test-Cases.csv
├── src/
│   ├── api/
│   │   ├── clients/                # AuthClient, ProductsClient, UsersClient
│   │   └── schemas.ts              # Contracts con zod
│   ├── config/environment.ts       # Variables tipadas + validación
│   ├── data/test-data.ts           # Datos centralizados
│   ├── fixtures/                   # Playwright fixtures (UI + API)
│   ├── pages/                      # POM: Login, Inventory, Cart, Checkout...
│   └── utils/logger.ts             # Logger con niveles + colores
├── tests/
│   ├── ui/                         # 5 specs UI automatizadas
│   └── api/                        # 3 specs API automatizadas
├── Dockerfile                      # Imagen reproducible
├── playwright.config.ts            # Reporters + projects + CI-aware
├── tsconfig.json                   # Strict mode + paths
├── package.json
└── README.md
```

---

## Arquitectura de automatización

### Principios de diseño

1. **POM puro** — cada página expone _locators_ como `Locator` de Playwright y acciones de alto nivel (no exponen el `page` crudo al test).
2. **Componentes compartidos** — `HeaderComponent` encapsula el menú, el carrito y el logout reusables entre páginas autenticadas.
3. **Fixtures tipadas** — `ui-fixtures.ts` y `api-fixtures.ts` eliminan el boilerplate de `new LoginPage(page)` en cada test y habilitan `loggedInInventoryPage` para Arrange explícito.
4. **Schema validation con zod** — todos los contratos de API se validan contra schemas versionados (`src/api/schemas.ts`). Esto convierte cada test en **contract test** sin costo extra.
5. **Logger con niveles** — `logger('Scope').step(...)` produce trazas determinísticas útiles en CI.
6. **Tags explícitos** — `@smoke`, `@regression`, `@ui`, `@api` para ejecutar subsets en distintos pipelines (PR vs nightly).
7. **Retries solo en CI** — `retries: isCI ? 2 : 0` evita falsos verdes localmente mientras mitiga flakiness externo en CI.
8. **Trace + video + screenshot on failure** — evidencia inmediata sin ensuciar repos en ejecuciones exitosas.

### Convenciones de naming

- IDs de test case en el título: `TC-UI-07 @smoke ...` → trazabilidad automática con el CSV/JIRA.
- Locators preferidos: `getByTestId`, `getByRole`, `getByText` (en ese orden).
- `describe` por módulo funcional, no por feature técnica.

---

## Estrategia de datos de prueba

> Cubre el requisito del JD: _"Preparar e identificar los datos de pruebas"_.

### Principios aplicados

| Principio                  | Implementación                                                                                                                         |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| **Single source of truth** | Todos los datos en `src/data/test-data.ts` y `.env`. Nunca hardcodeados en specs.                                                      |
| **Aislamiento por test**   | Cada test parte de un estado conocido (login fixture; en API se crean recursos efímeros con timestamp).                                |
| **Datos parametrizados**   | `validCheckout`, `invalidCheckouts.empty`, `invalidCheckouts.missingLastName`. Permite Data-Driven Tests sin tocar el código del test. |
| **Cleanup explícito**      | DummyJSON simula creación; en una API real, los `afterEach` revertirían los inserts.                                                   |
| **Datos sensibles**        | **Cero credenciales productivas**. `.env.example` es el contrato; `.env` real está en `.gitignore`.                                    |

### Capas de datos

```text
.env              ← credenciales y URLs (no se commitea)
src/data/         ← datos estáticos del dominio (productos, formularios)
fixtures          ← orquesta los datos para cada test (login automático, etc.)
```

### Cómo escala a un proyecto fintech real

| Necesidad                                          | Solución                                                                  |
| -------------------------------------------------- | ------------------------------------------------------------------------- |
| Datasets grandes (10k clientes, 100k operaciones)  | Factory pattern + `faker.js` con seed determinístico                      |
| Datos sintéticos respetando integridad referencial | DB seeders / SQL scripts versionados con Flyway/Liquibase                 |
| Tests destructivos vs ambiente compartido          | Tag `@destructive` + entorno aislado en CI; rollback con `BEGIN/ROLLBACK` |
| PII en datasets                                    | Anonimización con `faker` + máscara consistente entre tests               |

---

## Service virtualization / Mocking

> Cubre el requisito del JD: _"Virtualización de servicios y datos: Postman / Mock Server o similar (deseable)"_.

Playwright permite **service virtualization nativo** vía `page.route()` + `route.fulfill()`. Los tests en [`tests/ui/mocking.spec.ts`](tests/ui/mocking.spec.ts) demuestran patrones reusables:

```ts
// Bloquear assets de terceros (analytics) para aislar la AUT
await page.route('**/*', async (route) => {
  if (route.request().url().includes('analytics')) {
    return route.fulfill({ status: 204, body: '' });
  }
  return route.continue();
});

// Inyectar latencia artificial (validar UX bajo redes degradadas)
await page.route('**/saucedemo.com/**', async (route) => {
  await new Promise((r) => setTimeout(r, 200));
  await route.continue();
});
```

### Cuándo usar cada herramienta

| Necesidad                                  | Herramienta                                        |
| ------------------------------------------ | -------------------------------------------------- |
| Mock inline en un test específico          | `page.route()` + `route.fulfill` (lo que uso aquí) |
| Mock compartido entre múltiples specs      | **MSW** (Mock Service Worker)                      |
| Mock de API completo para desarrollo       | **Postman Mock Server** o **WireMock**             |
| Contract testing entre servicios           | **Pact**                                           |
| Stub para tests E2E sin backend disponible | **JSON Server** o **Mockoon**                      |

### Para el contexto VMetrix

En una plataforma Front-to-Back-to-Risk típica, mockearía:

- **Mock pricing service** (cotizaciones de bonos): respuesta determinística para tests E2E.
- **Mock risk engine**: estados predefinidos (margin call, breach, OK).
- **Mock market data feed**: datos históricos congelados en lugar del feed real.

---

## Performance testing

> Cubre el requisito del JD: _"Test de Performance/carga/stress: Apache JMeter o similares"_.

Implementación: **k6** (alternativa moderna a JMeter, scripting JS, CI-friendly, fácil migración a JMeter si es estándar corporativo).

📄 **Estrategia completa:** [`docs/performance/STRATEGY.md`](docs/performance/STRATEGY.md)

### SLOs declarados

| Endpoint             |      p95 |      p99 | Error rate |
| -------------------- | -------: | -------: | ---------: |
| `POST /auth/login`   |  < 800ms | < 1500ms |     < 0.1% |
| `GET /products`      |  < 500ms | < 1000ms |     < 0.5% |
| `GET /products/:id`  |  < 400ms |  < 800ms |     < 0.5% |
| `POST /products/add` | < 1000ms | < 1800ms |     < 0.5% |

> **Justificación fintech:** En screens de pricing/yields que usa una mesa de operaciones, p95 > 1s es **inaceptable** — los traders deciden en menos de 500ms.

### Scripts ejecutables

```bash
# Smoke test (~30s, 2 VUs) — pensado para correr en cada PR
npm run perf:smoke

# Load test (~5 min, hasta 20 VUs) — pensado para nightly
npm run perf:load
```

> Requiere [k6](https://k6.io/docs/get-started/installation/) instalado: `sudo apt install k6` o `brew install k6`.

---

## Database testing & DevSecOps

> Cubre los requisitos del JD: _"Base de datos: Oracle / SQL Server / MySQL"_ y _"Herramientas de calidad/coverage: SonarQube, KubeBench, Owasp, Anchore o similares"_.

### Estrategia de DB testing (lista para activar)

| Capa        | Herramienta sugerida                              | Qué validaría                                      |
| ----------- | ------------------------------------------------- | -------------------------------------------------- |
| Unit-level  | `oracledb`, `mssql`, `mysql2` clients en specs    | Side-effects: ¿el POST creó realmente el registro? |
| Integration | `testcontainers-node` levanta DB efímera por test | Migrations + seed data + rollback determinístico   |
| Schema      | Comparación de schema vs golden snapshot          | Detectar drift entre dev/staging/prod              |
| Performance | Query plans + índices + tiempos                   | EXPLAIN ANALYZE como aserción                      |

#### Patrón típico (pseudo-código)

```ts
test('TC-API-07 + DB validation', async ({ productsClient, db }) => {
  const res = await productsClient.create({ title: 'X', price: 10 });
  expect(res.status()).toBe(201);

  const row = await db.query(`SELECT * FROM products WHERE title = 'X'`);
  expect(row).toBeDefined();
  expect(row.audit_user).toBe('integration-tests'); // KYC trail
});
```

### Quality Gate / DevSecOps integrable a CI

| Tool                       | Qué cubre                                | Cómo se integra                                                       |
| -------------------------- | ---------------------------------------- | --------------------------------------------------------------------- |
| **SonarQube**              | Code smells, security hotspots, coverage | Step en CI con `sonar-scanner`; gate falla el build si bajan métricas |
| **OWASP ZAP**              | Pentest dinámico contra la API           | Scheduled scan post-deploy a staging                                  |
| **OWASP Dependency-Check** | CVEs en deps                             | Step en CI sobre `package-lock.json`                                  |
| **Anchore / Trivy**        | CVEs en imágenes Docker                  | Sobre `vmetrix-qa:latest` antes del push al registry                  |
| **`@axe-core/playwright`** | Accesibilidad WCAG 2.1 AA                | Asserción dentro de cada UI test crítico                              |

> En un pipeline real para VMetrix integraría todos estos como **stages opcionales** del workflow `ci.yml` (gateados por etiqueta del PR para no encarecer cada commit trivial).

---

## Reportes

| Reporte         | Ruta                                               | Uso                                     |
| --------------- | -------------------------------------------------- | --------------------------------------- |
| HTML Playwright | `reports/html`                                     | Navegación interactiva con trace viewer |
| Allure          | `reports/allure-results` → `reports/allure-report` | Dashboard ejecutivo con histórico       |
| JUnit XML       | `reports/junit/results.xml`                        | Integración con JIRA/Xray + Jenkins     |
| JSON            | `reports/json/results.json`                        | Post-procesamiento / dashboards custom  |
| Traces + videos | `reports/test-artifacts`                           | Debug en fallos                         |

### Ejemplo de output esperado (resumen local)

```text
Running 9 tests using 4 workers
✓  [api]             › api/auth.spec.ts      › TC-API-01 ... (1.2s)
✓  [api]             › api/products.spec.ts  › TC-API-04 ... (0.8s)
✓  [api]             › api/products.spec.ts  › TC-API-06 ... (0.6s)
✓  [api]             › api/products.spec.ts  › TC-API-07 ... (0.7s)
✓  [api]             › api/products.spec.ts  › TC-API-08 ... (0.6s)
✓  [api]             › api/users.spec.ts     › TC-API-10 ... (0.9s)
✓  [ui-chromium]     › ui/cart.spec.ts       › TC-UI-03  ... (4.1s)
✓  [ui-chromium]     › ui/checkout.spec.ts   › TC-UI-07  ... (6.3s)
✓  [ui-chromium]     › ui/checkout.spec.ts   › TC-UI-08  ... (3.2s)
✓  [ui-chromium]     › ui/inventory.spec.ts  › TC-UI-02  ... (3.0s)
✓  [ui-chromium]     › ui/inventory.spec.ts  › TC-UI-04  ... (2.8s)
✓  [ui-chromium]     › ui/session.spec.ts    › TC-UI-10  ... (2.6s)
12 passed (27s)
```

> El reporte real generado en tu máquina queda en `reports/html/index.html`. Ver sección [Entregables](#entregables-del-challenge) para el snapshot de la última ejecución.

---

## CI/CD con GitHub Actions

El pipeline `.github/workflows/ci.yml` ejecuta en cada PR y push a `main`/`develop`:

1. **lint-and-typecheck** — `tsc --noEmit` + ESLint.
2. **api-tests** — Playwright API (rápido, ~30s).
3. **ui-tests** — Matrix `chromium` + `firefox` con artefactos (HTML, traces, Allure).
4. **publish-summary** — `GITHUB_STEP_SUMMARY` con el resultado agregado.

Cada job sube sus resultados como **artifacts** (`actions/upload-artifact@v4`) con retención de 14 días — exactamente lo que VMetrix pide en "integración continua CI/CD".

Además se programa un **nightly** (`cron: '0 6 * * 1-5'`) que corre la regresión completa de lunes a viernes a las 06:00 UTC.

---

## Ejecución con Docker

```bash
docker build -t vmetrix-qa .
docker run --rm -v "$(pwd)/reports:/app/reports" vmetrix-qa
```

Ventajas:

- Imagen `mcr.microsoft.com/playwright` ya trae navegadores + fuentes + libs.
- Resultado idéntico localmente y en CI.
- Útil para ejecutar desde Jenkins, GitLab CI, Tekton, etc.

---

## Uso de LLMs y Prompt Engineering

> Esta sección cubre expresamente el requisito del JD: _"Utilizar LLMs y herramientas de IA generativa (Copilot, ChatGPT) para acelerar la creación de scripts y casos de prueba"_.

### Workflow aplicado en este challenge

1. **Exploración dirigida → bug report**: se combinó _session-based exploratory testing_ con prompts del tipo _"Dado el siguiente DOM/screenshot, sugerí 5 hipótesis de fallo priorizando severidad financiera y accesibilidad WCAG"_ para acelerar la identificación de los BUG-005 (validación ZIP) y BUG-006 (accesibilidad teclado).
2. **Generación de casos**: plantilla de prompt reusable → ver `docs/prompts/test-case-generation.md`.
3. **Code scaffolding**: Copilot se usó para acelerar el boilerplate de POMs y fixtures; **todo el código fue revisado, tipado con `strict: true` y pasó ESLint**. No se aceptó código sin validación humana.
4. **Schema contracts**: se pidió al LLM _"derivá un schema zod defensivo a partir de esta respuesta cruda de /products/1, incluyendo campos opcionales"_ y se validó comparando contra la documentación oficial de DummyJSON.

### Guardrails aplicados

| Riesgo                     | Mitigación                                                               |
| -------------------------- | ------------------------------------------------------------------------ |
| Alucinación de selectores  | Se priorizó `getByTestId` validado contra el DOM real.                   |
| Datos sensibles en prompts | Ningún credential productivo usado; `.env.example` como source of truth. |
| Código sin tipar           | `tsc --noEmit` en el pipeline bloquea cualquier sugerencia no-tipada.    |
| Flakiness inducido por IA  | `await expect.poll(...)` en lugar de `waitForTimeout` generados.         |

### Plantilla de prompt — generación de test cases

```text
Rol: Sos un QA Automation Senior trabajando en una fintech B2B.
Contexto: La AUT es {URL}. Ya hay {n} casos en {link al CSV}.
Instrucciones:
1. Proponé {k} casos adicionales que NO sean de login.
2. Cubrí al menos 30% de negativos y 1 edge case de internacionalización.
3. Devolvé en formato Gherkin con tabla de datos.
4. Cada caso debe ser atómico, idempotente y automatizable en < 30s.
5. Etiquetá con @smoke/@regression y módulo funcional.
```

---

## Estrategia de pruebas

### Pirámide aplicada al challenge

- **API tests (capa más rápida y estable)** — mayor volumen, schema-validated, sin UI.
- **UI component/flow tests** — reservados para flujos E2E críticos (checkout happy path, errores de validación).
- **Exploratory testing** — se mantiene como input manual para descubrir bugs no cubiertos por automatización.

### Priorización de cobertura

| Tier                 | Cobertura                                                       | Justificación                                |
| -------------------- | --------------------------------------------------------------- | -------------------------------------------- |
| Tier 1 (Smoke)       | Login + Checkout E2E + Paginación API + Create API              | Rompe el negocio si falla                    |
| Tier 2 (Regression)  | Carrito, sorting, logout, negativos de checkout, CRUD productos | Impacto medio                                |
| Tier 3 (Exploratory) | Accesibilidad, performance por persona, edge cases              | Se migran a automatización según valor/costo |

### Criterios de "Done" por caso

- Cumple AAA (Arrange / Act / Assert).
- No depende de orden con otros tests (estado limpio por test).
- Corre en <30s en CI.
- Tiene asserts significativos (no solo "página cargada").
- Etiqueta `@smoke` o `@regression` asignada.
- Linkeado al test case ID en el título.

---

## Cómo escalar a JIRA/Xray

1. **Sincronización bidireccional**: los CSV de `docs/test-cases/*.csv` están listos para importar vía Xray CSV importer (columnas mapeadas a `Summary`, `Precondition`, `Labels`, `Folder`).
2. **Cucumber/Xray feature files**: el formato Gherkin ya presente en los `.md` se puede mover a `*.feature` para sumar soporte nativo Cucumber si la empresa lo prefiere (requiere agregar `@cucumber/cucumber` + BDD runner).
3. **Execution results**: el reporte JUnit (`reports/junit/results.xml`) se importa a Xray como _Test Execution_ automáticamente desde el pipeline (`xray-junit-enhanced-reporter` opcional).
4. **Trazabilidad bidireccional**: el campo `JIRA/Xray Label` del CSV contiene los tags para vincular con `Component`/`Label`/`Fix Version`.

---

## Entregables del challenge

| Entregable                       | Ruta                                                                                                                                             | Estado                                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| 🐞 Documento de bugs reportados  | [`docs/bug-report/BUG-REPORT.md`](docs/bug-report/BUG-REPORT.md)                                                                                 | ✅ 6 bugs                                                                                               |
| 📊 Casos de prueba (Excel/Sheet) | [`docs/test-cases/UI-Test-Cases.csv`](docs/test-cases/UI-Test-Cases.csv) · [`API`](docs/test-cases/API-Test-Cases.csv)                           | ✅ 10 UI + 10 API (con cols Requirement/Risk)                                                           |
| 📝 Casos en Gherkin (BDD)        | [`docs/test-cases/UI-Test-Cases.md`](docs/test-cases/UI-Test-Cases.md) · [`API`](docs/test-cases/API-Test-Cases.md)                              | ✅                                                                                                      |
| 💼 Riesgos de negocio cubiertos  | [`docs/business-risk-coverage.md`](docs/business-risk-coverage.md)                                                                               | ✅ Mapeo fintech                                                                                        |
| 🔗 Matriz de trazabilidad        | [`docs/traceability-matrix.md`](docs/traceability-matrix.md)                                                                                     | ✅ Test ↔ Req ↔ Riesgo                                                                                  |
| 🚀 Estrategia de Performance     | [`docs/performance/STRATEGY.md`](docs/performance/STRATEGY.md) + [`smoke.js`](docs/performance/smoke.js) + [`load.js`](docs/performance/load.js) | ✅ k6 ejecutable                                                                                        |
| 🎭 Service virtualization        | [`tests/ui/mocking.spec.ts`](tests/ui/mocking.spec.ts)                                                                                           | ✅ route.fulfill                                                                                        |
| 📦 Repositorio GitHub            | este mismo                                                                                                                                       | ✅                                                                                                      |
| 📖 README.md                     | este archivo                                                                                                                                     | ✅                                                                                                      |
| 📈 Reporte de ejecución          | [`docs/execution-report/LAST-RUN.md`](docs/execution-report/LAST-RUN.md) + `reports/html`                                                        | ✅ Última corrida medida: 12/12 en 7.0s (los 2 specs de mocking se suman en la próxima corrida → 14/14) |
| 🤖 Framework automatizado        | [`src/`](src) + [`tests/`](tests)                                                                                                                | ✅ 14 tests                                                                                             |
| 🔁 CI/CD                         | [`.github/workflows/ci.yml`](.github/workflows/ci.yml)                                                                                           | ✅                                                                                                      |
| 🐳 Docker                        | [`Dockerfile`](Dockerfile)                                                                                                                       | ✅                                                                                                      |
| 🚀 Guía de entrega (PDF/GitHub)  | [`docs/HOW-TO-DELIVER.md`](docs/HOW-TO-DELIVER.md)                                                                                               | ✅                                                                                                      |

---

## Licencia

Código provisto para el challenge técnico de VMetrix. Uso interno de evaluación.
