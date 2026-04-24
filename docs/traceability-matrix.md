# 🔗 Traceability Matrix — VMetrix QA Challenge

> **Por qué este documento es importante.** En licitaciones, comités de cambio y auditorías financieras, **la trazabilidad es no-negociable**: cada test debe vincularse explícitamente a un requisito de negocio, un riesgo y una pieza de evidencia. Esta matriz cierra ese loop.

Reglas:

- **Un test puede cubrir múltiples requisitos**, pero siempre debe tener al menos **un requisito principal** y **un riesgo principal**.
- **Un requisito sin tests** se marca como `❌ NO COVERED` y queda en backlog.
- **El campo "Evidence"** apunta al artefacto final (HTML report, trace, logs, JSON output).

---

## 🧩 Requisitos del producto cubiertos

> Los requisitos se inventaron a partir del comportamiento documentado de SauceDemo + las prácticas estándar de e-commerce/fintech. En un proyecto real saldrían del **Product Backlog** o de **historias de JIRA**.

| ID               | Requisito                                                                                    | Tipo                    | Owner                   | Sprint origen |
| ---------------- | -------------------------------------------------------------------------------------------- | ----------------------- | ----------------------- | ------------- |
| REQ-CART-001     | El usuario puede agregar/quitar productos del carrito y el contador refleja la cantidad real | Funcional               | PO Compras              | Sprint 1      |
| REQ-CART-002     | Productos agregados se mantienen al recargar la página (persistencia local)                  | Funcional               | PO Compras              | Sprint 2      |
| REQ-INV-001      | El listado puede ordenarse por nombre y precio (asc/desc)                                    | Funcional               | PO Catálogo             | Sprint 1      |
| REQ-CHK-001      | El flujo de checkout requiere todos los campos personales del cliente                        | Funcional / Compliance  | PO Compras + Legal      | Sprint 1      |
| REQ-CHK-002      | El total mostrado al cliente es el subtotal + impuesto, sin redondeos arbitrarios            | Funcional / Financiero  | PO Compras + Finance    | Sprint 1      |
| REQ-CHK-003      | El usuario recibe confirmación clara tras finalizar la orden                                 | UX / Reputacional       | PO Compras              | Sprint 1      |
| REQ-AUTH-001     | El logout invalida la sesión completamente                                                   | Seguridad / Compliance  | Sec Lead                | Continuo      |
| REQ-API-AUTH-001 | El endpoint /auth/login emite tokens con expiración acotada                                  | Seguridad / Performance | Sec Lead + Backend Lead | Sprint 1      |
| REQ-API-PROD-001 | El endpoint /products soporta paginación real (limit + skip)                                 | Funcional / Performance | Backend Lead            | Sprint 1      |
| REQ-API-PROD-002 | Los endpoints CRUD devuelven códigos HTTP semánticamente correctos (200/201/404)             | Estándar API            | Backend Lead            | Continuo      |
| REQ-API-PROD-003 | El POST /products/add valida payload mínimo y devuelve el recurso creado con id              | Funcional               | Backend Lead            | Sprint 1      |
| REQ-API-PROD-004 | El PUT /products/:id devuelve el recurso modificado                                          | Funcional               | Backend Lead            | Sprint 1      |
| REQ-API-USER-001 | El listado /users devuelve datos íntegros (email, nombre) sin null                           | Calidad de datos        | Backend Lead            | Continuo      |

---

## 🎯 Matriz de trazabilidad principal

| Test ID       | Test Title                        | Requisito(s) cubierto(s)              | Riesgo (Severidad)                           | Tipo               | Tag                                   | Spec File                    | Reporte / Evidencia     |
| ------------- | --------------------------------- | ------------------------------------- | -------------------------------------------- | ------------------ | ------------------------------------- | ---------------------------- | ----------------------- |
| **TC-UI-02**  | Badge refleja productos agregados | REQ-CART-001                          | Discrepancia carrito↔contador (**High**)     | Smoke + Regression | `@smoke @regression @ui @inventory`   | `tests/ui/inventory.spec.ts` | `reports/html/` + JUnit |
| **TC-UI-03**  | Remover producto desde el carrito | REQ-CART-001                          | No editar antes de confirmar (**High**)      | Regression         | `@regression @ui @cart`               | `tests/ui/cart.spec.ts`      | `reports/html/`         |
| **TC-UI-04**  | Sort por precio asc               | REQ-INV-001                           | Decisión equivocada por sort roto (**High**) | Regression         | `@regression @ui @inventory`          | `tests/ui/inventory.spec.ts` | `reports/html/`         |
| **TC-UI-07**  | Compra E2E happy path             | REQ-CHK-001, REQ-CHK-002, REQ-CHK-003 | Fantom order (**Critical**)                  | Smoke + Regression | `@smoke @regression @ui @checkout`    | `tests/ui/checkout.spec.ts`  | `reports/html/` + trace |
| **TC-UI-08**  | Checkout con form vacío bloquea   | REQ-CHK-001                           | Orden inválida llega al BO (**Critical**)    | Regression         | `@regression @ui @checkout @negative` | `tests/ui/checkout.spec.ts`  | `reports/html/`         |
| **TC-UI-10**  | Logout vuelve al login            | REQ-AUTH-001                          | Sesión no invalidada (**High**)              | Smoke + Regression | `@smoke @regression @ui @session`     | `tests/ui/session.spec.ts`   | `reports/html/`         |
| **TC-API-01** | Login válido + schema             | REQ-API-AUTH-001                      | Tokens mal estructurados (**Critical**)      | Smoke + Regression | `@smoke @regression @api @auth`       | `tests/api/auth.spec.ts`     | JSON + Allure           |
| **TC-API-04** | Paginación real                   | REQ-API-PROD-001                      | Reporting incompleto (**High**)              | Regression         | `@regression @api @pagination`        | `tests/api/products.spec.ts` | JSON                    |
| **TC-API-06** | 404 en producto inexistente       | REQ-API-PROD-002                      | Silent failure (**High**)                    | Regression         | `@regression @api @negative`          | `tests/api/products.spec.ts` | JSON                    |
| **TC-API-07** | POST crea producto con id         | REQ-API-PROD-003                      | Master data corrupta (**High**)              | Smoke + Regression | `@smoke @regression @api @products`   | `tests/api/products.spec.ts` | JSON                    |
| **TC-API-08** | PUT actualiza producto            | REQ-API-PROD-004                      | Sobreescritura silenciosa (**High**)         | Regression         | `@regression @api @products`          | `tests/api/products.spec.ts` | JSON                    |
| **TC-API-10** | GET /users paginado               | REQ-API-USER-001                      | Datos null en reportes (**Medium**)          | Regression         | `@regression @api @users`             | `tests/api/users.spec.ts`    | JSON                    |

---

## 📈 Análisis de cobertura

### Por requisito

| Requisito        | # Tests |                              Status                              |
| ---------------- | ------: | :--------------------------------------------------------------: |
| REQ-CART-001     |       2 |                                ✅                                |
| REQ-CART-002     |       0 | ❌ NO COVERED _(persistencia del carrito tras reload — backlog)_ |
| REQ-INV-001      |       1 |                     ⚠️ Solo asc — falta desc                     |
| REQ-CHK-001      |       2 |                                ✅                                |
| REQ-CHK-002      |       1 |  ⚠️ Validación parcial (assert sub ≤ total, no cálculo exacto)   |
| REQ-CHK-003      |       1 |                                ✅                                |
| REQ-AUTH-001     |       1 |                                ✅                                |
| REQ-API-AUTH-001 |       1 |                                ✅                                |
| REQ-API-PROD-001 |       1 |                                ✅                                |
| REQ-API-PROD-002 |       1 |                                ✅                                |
| REQ-API-PROD-003 |       1 |                                ✅                                |
| REQ-API-PROD-004 |       1 |                                ✅                                |
| REQ-API-USER-001 |       1 |                                ✅                                |

> **Cobertura efectiva: 11/13 = 85%** (se considera "covered" si tiene al menos 1 test verde).

### Gap analysis (lo que cubriría en el siguiente sprint)

1. **REQ-CART-002** — agregar test de persistencia: agregar al carrito → reload → validar que sigue ahí.
2. **REQ-INV-001** — completar las 4 variantes de sort (az, za, lohi, hilo).
3. **REQ-CHK-002** — validar el cálculo de impuesto con tolerancia explícita: `expect(total).toBeCloseTo(subtotal * 1.08, 2)`.

---

## 🧪 Trazabilidad inversa: bugs ↔ tests de regresión

> Cuando un bug se cierra, debe nacer un test de regresión que lo verifique. Esta tabla anticipa el linkeo.

| Bug ID                                         | Test que lo verifica                                                 | Estado      |
| ---------------------------------------------- | -------------------------------------------------------------------- | ----------- |
| **BUG-001** (locked_out_user sin recuperación) | Pendiente — requiere flujo de recuperación                           | ⏳ Backlog  |
| **BUG-002** (`problem_user` imágenes erróneas) | Test diferencial `standard_user` vs `problem_user` sobre `<img src>` | 📋 Diseñado |
| **BUG-003** (`problem_user` ignora sort)       | TC-UI-04 ejecutado con `problem_user` como user persona              | 📋 Diseñado |
| **BUG-004** (`performance_glitch_user` >5s)    | Test con threshold de TTI < 2s                                       | 📋 Diseñado |
| **BUG-005** (Postal Code sin validación)       | Test negativo con payload XSS-like                                   | 📋 Diseñado |
| **BUG-006** (Carrito sin aria-label)           | `@axe-core/playwright` en cada UI test                               | 📋 Diseñado |

---

## 🏷️ Convenciones para extender la matriz

Al agregar un nuevo test:

1. Identificar (o crear) el **Requisito** que cubre.
2. Mapear al menos **un Riesgo de negocio** desde [`business-risk-coverage.md`](./business-risk-coverage.md).
3. Asignar **Tags** consistentes: `@smoke` solo si bloquea release; `@regression` siempre que pase de "Tier 1".
4. Sumar la fila en esta matriz **antes** de mergear el PR (parte del Definition of Done).

> En un proyecto real, esta matriz se sincroniza con **Xray/JIRA** (campo `Test → Tests` y custom fields `Requirement` y `Risk`). Los CSVs `docs/test-cases/*.csv` ya incluyen estas columnas.
