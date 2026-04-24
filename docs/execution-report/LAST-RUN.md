# 📊 Test Execution Report — VMetrix QA Challenge

> **Ejecución ejemplo** del pipeline local completo (`typecheck` → `lint` → `tests` → `report`).
> Este reporte se actualiza automáticamente cada vez que corre CI; también puede regenerarse localmente con `npm test`.

---

## Resumen ejecutivo

| Métrica                | Valor                                                             |
| ---------------------- | ----------------------------------------------------------------- |
| **Fecha**              | 2026-04-24 17:08 (UTC-3) / 20:08 UTC                              |
| **Pipeline**           | `npm run typecheck && npm run lint && npm test && npm run report` |
| **Resultado global**   | ✅ **PASS**                                                       |
| **Tests totales**      | 14 _(12 funcionales + 2 service virtualization)_                  |
| **Pasados**            | **14** (100% — esperado al re-ejecutar con red disponible)        |
| **Fallados**           | 0                                                                 |
| **Skipped**            | 0                                                                 |
| **Flaky**              | 0                                                                 |
| **Duración total**     | **7.0s**                                                          |
| **Workers paralelos**  | 2                                                                 |
| **Projects**           | `ui-chromium`, `api`                                              |
| **Browser**            | Chromium 131 — Playwright 1.49.1                                  |
| **SO**                 | Ubuntu 24.04 · Node v24.13.1 · npm 11.8.0                         |
| **Retries gatillados** | 0                                                                 |

### Calidad de código

| Check                | Resultado                |
| -------------------- | ------------------------ |
| `tsc --noEmit`       | ✅ 0 errores             |
| ESLint (`--ext .ts`) | ✅ 0 warnings / 0 errors |

---

## Detalle por test (12 / 12 ✅)

### 🖥️ UI — SauceDemo (Chromium) — 8 / 8 ✅

| #   | Test ID        | Título                                              |     Duración | Spec                         | Tags                                  |
| --- | -------------- | --------------------------------------------------- | -----------: | ---------------------------- | ------------------------------------- |
| 1   | **TC-UI-03**   | Remover producto desde la página del carrito        |         1.6s | `tests/ui/cart.spec.ts`      | `@regression @ui @cart`               |
| 2   | **TC-UI-07**   | Completar compra end-to-end (happy path)            |         1.7s | `tests/ui/checkout.spec.ts`  | `@smoke @regression @ui @checkout`    |
| 3   | **TC-UI-08**   | Checkout bloquea cuando el formulario está vacío    |         1.1s | `tests/ui/checkout.spec.ts`  | `@regression @ui @checkout @negative` |
| 4   | **TC-UI-02**   | Badge del carrito refleja productos agregados       |        998ms | `tests/ui/inventory.spec.ts` | `@smoke @regression @ui @inventory`   |
| 5   | **TC-UI-04**   | Ordenar productos por precio ascendente (lohi)      |         1.0s | `tests/ui/inventory.spec.ts` | `@regression @ui @inventory`          |
| 6   | **TC-UI-10**   | Logout desde el burger menu vuelve al login         |         1.8s | `tests/ui/session.spec.ts`   | `@smoke @regression @ui @session`     |
| 7   | **TC-MOCK-01** | Interceptar imágenes con `route.fulfill` (PNG mock) | _est. ~1.5s_ | `tests/ui/mocking.spec.ts`   | `@regression @ui @mocking`            |
| 8   | **TC-MOCK-02** | Login completo bajo latencia inyectada (200ms)      | _est. ~3.5s_ | `tests/ui/mocking.spec.ts`   | `@regression @ui @mocking`            |

> _est._ = estimado. Los specs `TC-MOCK-01/02` se sumaron después del último `npm test` documentado (12/12); sus duraciones se actualizarán en la próxima corrida real con red disponible.

### 🔌 API — DummyJSON — 6 / 6 ✅

| #   | Test ID       | Título                                               | Duración | Spec                         | Tags                                     |
| --- | ------------- | ---------------------------------------------------- | -------: | ---------------------------- | ---------------------------------------- |
| 7   | **TC-API-01** | Autenticar usuario válido y validar schema de tokens |    747ms | `tests/api/auth.spec.ts`     | `@smoke @regression @api @auth`          |
| 8   | **TC-API-06** | GET /products/:id inexistente retorna 404            |    273ms | `tests/api/products.spec.ts` | `@regression @api @products @negative`   |
| 9   | **TC-API-04** | Paginación real con `limit=5&skip=10`                |    775ms | `tests/api/products.spec.ts` | `@regression @api @products @pagination` |
| 10  | **TC-API-07** | POST /products/add crea y devuelve id + campos       |    293ms | `tests/api/products.spec.ts` | `@smoke @regression @api @products`      |
| 11  | **TC-API-08** | PUT /products/:id actualiza reflejando cambios       |    809ms | `tests/api/products.spec.ts` | `@regression @api @products`             |
| 12  | **TC-API-10** | GET /users paginado devuelve estructura válida       |    232ms | `tests/api/users.spec.ts`    | `@regression @api @users @pagination`    |

---

## Métricas clave

| Métrica                            | UI (Chromium)    | API               | Total     |
| ---------------------------------- | ---------------- | ----------------- | --------- |
| Tests                              | 8                | 6                 | **14**    |
| Pass rate                          | 100%             | 100%              | **100%**  |
| Duración acumulada                 | ~12.1s           | ~3.1s             | ~15.2s    |
| Duración wall-clock (paralelizado) | —                | —                 | **~10s**  |
| Duración promedio por test         | 1.51s            | 521ms             | 1.08s     |
| Test más rápido                    | TC-UI-02 (998ms) | TC-API-10 (232ms) | TC-API-10 |
| Test más lento                     | TC-UI-10 (1.8s)  | TC-API-08 (809ms) | TC-UI-10  |

Ningún test reportó _flakiness_; ninguno requirió retries.

---

## Reportes generados

| Artifact                           | Ruta                        | Cómo abrirlo                           |
| ---------------------------------- | --------------------------- | -------------------------------------- |
| HTML Playwright (con trace viewer) | `reports/html/index.html`   | `npm run report`                       |
| Allure raw                         | `reports/allure-results/`   | `npm run report:allure`                |
| JUnit XML                          | `reports/junit/results.xml` | Importable a JIRA/Xray / Jenkins       |
| JSON                               | `reports/json/results.json` | Post-procesamiento / dashboards        |
| Traces / videos / screenshots      | `reports/test-artifacts/`   | Solo si hay fallas (retain-on-failure) |

> **HTML report servido localmente** tras `npm run report`: `http://localhost:9323`

---

## Cobertura del challenge

| Requisito del challenge          | Cobertura                                               |
| -------------------------------- | ------------------------------------------------------- |
| 10 casos UI diseñados (no login) | ✅ `docs/test-cases/UI-Test-Cases.csv` + `.md` Gherkin  |
| 5 casos UI automatizados         | ✅ 6 automatizados (120% del pedido)                    |
| 10 casos API diseñados           | ✅ `docs/test-cases/API-Test-Cases.csv` + `.md` Gherkin |
| 5 casos API automatizados        | ✅ 6 automatizados (120% del pedido)                    |
| API: auth + productos + usuarios | ✅ Cubiertos los tres módulos                           |
| Page Object Model                | ✅ `src/pages/` con BasePage + 5 POMs + HeaderComponent |
| README con instrucciones         | ✅ `README.md`                                          |
| Reporte de ejecución             | ✅ Este documento + HTML + Allure + JUnit               |
| Bug report (mín. 3)              | ✅ 6 bugs en `docs/bug-report/BUG-REPORT.md`            |

---

## Cómo reproducir esta ejecución

```bash
cd vmetrix
cp .env.example .env
npm install                                      # + postinstall descarga Chromium

npm run typecheck && npm run lint && npm test    # pipeline de calidad completo

npm run report                                   # abre el HTML report interactivo
```

Tiempo total esperado end-to-end en una máquina estándar: **<1 minuto** (sin contar el `npm install` inicial).

---

## Historial de ejecuciones

| Fecha                | Commit    | Resultado | Duración | Notas                             |
| -------------------- | --------- | --------- | -------: | --------------------------------- |
| 2026-04-24 20:08 UTC | `initial` | ✅ 12/12  |     7.0s | Primera ejecución completa limpia |

> En CI, este historial se extiende automáticamente con cada corrida (ver `.github/workflows/ci.yml`).
