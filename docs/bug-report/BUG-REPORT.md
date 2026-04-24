# 🐞 Bug Report — SauceDemo (https://www.saucedemo.com)

> **Autor:** QA Automation Analyst — Candidato VMetrix
> **Fecha:** Abril 2026
> **Ambiente:** Chromium 131 — Ubuntu 24 — Resolución 1440x900
> **Build bajo prueba:** v2025.11 (producción)
> **Técnica de exploración:** Exploratory Testing por _user persona_ + negative testing sobre formularios y listados. Se usaron los 6 usuarios documentados en la pantalla de login:
> `standard_user`, `locked_out_user`, `problem_user`, `performance_glitch_user`, `error_user`, `visual_user`.

---

## Resumen ejecutivo

| ID      | Severidad    | Prioridad | Módulo                | Título                                                                                    | Status |
| ------- | ------------ | --------- | --------------------- | ----------------------------------------------------------------------------------------- | ------ |
| BUG-001 | **Critical** | **P1**    | Authentication        | `locked_out_user` no puede iniciar sesión y no existe mecanismo de desbloqueo             | Open   |
| BUG-002 | **High**     | **P1**    | Inventory / UX        | `problem_user` muestra la misma imagen incorrecta para todos los productos                | Open   |
| BUG-003 | **High**     | **P2**    | Inventory / Sorting   | `problem_user` ignora el criterio de ordenamiento (el dropdown no reordena la lista)      | Open   |
| BUG-004 | **Medium**   | **P2**    | Performance           | `performance_glitch_user` tarda >5s en cargar la página de inventario                     | Open   |
| BUG-005 | **Medium**   | **P3**    | Checkout / Validation | El campo `Postal Code` del checkout acepta cualquier cadena y no valida formato           | Open   |
| BUG-006 | **Low**      | **P3**    | Inventory / UX        | El icono del carrito no es un enlace accesible por teclado (faltan `role` y `aria-label`) | Open   |

---

## BUG-001 — `locked_out_user` no puede iniciar sesión y no existe mecanismo de desbloqueo

- **Severidad:** Critical — **Prioridad:** P1
- **Componente:** Autenticación / Gestión de cuentas
- **URL:** `/` (pantalla de login)

**Precondiciones**

- Acceder a https://www.saucedemo.com con credenciales `locked_out_user / secret_sauce` tal como se anuncia en la propia página de login.

**Pasos para reproducir**

1. Abrir https://www.saucedemo.com.
2. Ingresar `Username: locked_out_user`.
3. Ingresar `Password: secret_sauce`.
4. Click en el botón **Login**.

**Resultado actual**

- Aparece el mensaje `Epic sadface: Sorry, this user has been locked out.` y se bloquea el acceso.
- **No existe** un link de recuperación, ni contacto con soporte, ni un proceso de desbloqueo.

**Resultado esperado**

- Ofrecer al usuario un flujo de recuperación (forgot password / contactar a un administrador) **o**, si el bloqueo es deliberado para QA, dejar un mensaje claro con el motivo y el canal de desbloqueo.

**Impacto de negocio**

- Usuarios legítimos bloqueados quedan sin canal de recuperación. En una fintech como VMetrix esto podría traducirse en clientes sin acceso a sus portafolios.

**Evidencia**

- Captura: `docs/bug-report/evidence/bug-001-locked-out.png` _(placeholder para incluir durante la ejecución)_.

---

## BUG-002 — `problem_user` muestra la misma imagen incorrecta para todos los productos

- **Severidad:** High — **Prioridad:** P1
- **Componente:** Inventory / Assets estáticos
- **URL:** `/inventory.html`

**Precondiciones**

- Login como `problem_user / secret_sauce`.

**Pasos para reproducir**

1. Iniciar sesión como `problem_user`.
2. Observar la grilla de productos.

**Resultado actual**

- Los 6 productos muestran la **misma imagen** (la de un perro) en lugar del thumbnail real del producto.

**Resultado esperado**

- Cada producto debe renderizar su thumbnail correspondiente según `src` del `img`.

**Impacto de negocio**

- En un e-commerce real esto destruye la tasa de conversión y puede implicar confusión legal (publicidad engañosa).

**Evidencia**

- Captura: `docs/bug-report/evidence/bug-002-problem-user-images.png`.

---

## BUG-003 — `problem_user` ignora el criterio de ordenamiento

- **Severidad:** High — **Prioridad:** P2
- **Componente:** Inventory / Sorting dropdown
- **URL:** `/inventory.html`

**Precondiciones**

- Login como `problem_user / secret_sauce`.

**Pasos para reproducir**

1. Login como `problem_user`.
2. Abrir el dropdown de ordenamiento.
3. Seleccionar `Price (low to high)`.
4. Leer los precios renderizados.

**Resultado actual**

- La lista de productos **no se reordena**; los precios siguen en el orden original (no ascendente).

**Resultado esperado**

- Los precios deben estar ordenados de menor a mayor tras seleccionar `Price (low to high)`.

**Impacto de negocio**

- Inutiliza una funcionalidad clave de descubrimiento de producto.

**Evidencia**

- Captura: `docs/bug-report/evidence/bug-003-sort-broken.png`.

---

## BUG-004 — `performance_glitch_user` con tiempos de carga excesivos

- **Severidad:** Medium — **Prioridad:** P2
- **Componente:** Performance
- **URL:** `/inventory.html`

**Precondiciones**

- Login como `performance_glitch_user / secret_sauce`.

**Pasos para reproducir**

1. Abrir DevTools → Network → _Disable cache_.
2. Login como `performance_glitch_user`.
3. Medir el tiempo entre el submit y la visibilidad del primer `.inventory_item`.

**Resultado actual**

- La página de inventario tarda **>5s** en cargar para este usuario, mientras que `standard_user` tarda <1s en el mismo ambiente.

**Resultado esperado**

- Tiempo de carga del inventario **< 2s p95** según SLOs típicos de front-end fintech.

**Impacto de negocio**

- En una Front-to-Back-to-Risk plataforma, una latencia de este orden afecta la toma de decisiones operativa. Debe auditarse si existen condiciones reales que disparen este path lento (ej. feature flags, cohortes específicas de usuarios).

**Evidencia**

- Captura: `docs/bug-report/evidence/bug-004-perf-glitch.png`.
- Timing: Playwright `page.evaluate(() => performance.timing.loadEventEnd - performance.timing.navigationStart)`.

---

## BUG-005 — El campo `Postal Code` del checkout no valida formato

- **Severidad:** Medium — **Prioridad:** P3
- **Componente:** Checkout — Step One
- **URL:** `/checkout-step-one.html`

**Precondiciones**

- Login como `standard_user`, al menos un producto en el carrito, navegar al checkout step one.

**Pasos para reproducir**

1. Agregar un producto al carrito.
2. Ir a `Checkout: Your Information`.
3. Completar con:
   - `First Name`: "Ada"
   - `Last Name`: "Lovelace"
   - `Postal Code`: `"!!!not a code!!! <script>alert(1)</script>"`
4. Click en **Continue**.

**Resultado actual**

- El sistema **acepta** cualquier cadena (incluso texto libre o caracteres especiales) y avanza al paso 2 sin advertencia.

**Resultado esperado**

- Validar formato según país (ej. regex mínima `^[A-Za-z0-9\s\-]{3,10}$`) y rechazar caracteres HTML / potenciales payloads XSS.

**Impacto de negocio**

- Riesgo de datos de envío inválidos, rechazo de órdenes en el carrier y **superficie de XSS** si estos datos se renderizan sin escape en otras pantallas (ej. confirmación de orden).

**Evidencia**

- Captura: `docs/bug-report/evidence/bug-005-zip-validation.png`.

---

## BUG-006 — El icono del carrito no es accesible por teclado

- **Severidad:** Low — **Prioridad:** P3
- **Componente:** Accesibilidad / Header global
- **URL:** global (todas las páginas autenticadas)

**Precondiciones**

- Login como `standard_user`.

**Pasos para reproducir**

1. Desde `/inventory.html`, usar `Tab` para navegar por los elementos interactivos.
2. Intentar focalizar el icono del carrito.

**Resultado actual**

- El elemento `.shopping_cart_link` es un `<a>` sin `aria-label`; al inspeccionar con lector de pantalla se anuncia como `"link"` sin descripción. El foco visual tampoco es claro.

**Resultado esperado**

- El icono debe tener `aria-label="Open cart (N items)"` dinámico y un ring de focus visible (WCAG 2.1 — 2.4.7 Focus Visible).

**Impacto**

- Incumple estándares de accesibilidad exigidos en regulaciones financieras (WCAG 2.1 AA típicamente requerido por compliance bancario).

---

## Proceso de triage sugerido

1. **Ejecutar smoke suite** (`npm run test:smoke`) tras cada fix para validar no-regresión en los 4 flujos críticos.
2. **Linkear cada bug en JIRA/Xray** a su test case correspondiente (campo `links` → `is verified by`).
3. **Automatizar regresión**: los bugs 002, 003 y 004 pueden convertirse directamente en test cases comparativos entre `standard_user` vs el usuario afectado.
