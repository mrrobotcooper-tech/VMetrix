# 💼 Business Risk Coverage — VMetrix QA Challenge

> **Por qué este documento existe.** En una Fintech B2B, un test no se justifica por _"prueba la funcionalidad X"_ sino por _"protege contra el riesgo de negocio Y"_. Este mapeo conecta cada caso automatizado con un riesgo financiero/operacional concreto, el área de negocio impactada y el costo estimado del fallo en producción.
>
> Este documento está pensado para ser leído por un comité de calidad, un Product Owner y un Risk Officer — no solo por desarrolladores.

---

## 🎯 Marco de evaluación de riesgo

Cada test se mapea contra cuatro ejes que típicamente se usan en sistemas críticos financieros:

| Eje                      | Descripción                                                           |
| ------------------------ | --------------------------------------------------------------------- |
| **Impacto financiero**   | ¿Cuánto puede perder/dejar de cobrar la institución si falla?         |
| **Impacto reputacional** | ¿Compromete la confianza del cliente final (banco, AFP, aseguradora)? |
| **Impacto regulatorio**  | ¿Activa requisitos de auditoría, MAE, SBS, CMF u otros entes?         |
| **Impacto operacional**  | ¿Bloquea operaciones diarias (front-office, mesa, riesgo, tesorería)? |

> Las severidades **Critical/High/Medium/Low** consideran la combinación de los cuatro ejes y el efecto blast-radius del fallo.

---

## 📊 Matriz UI — Riesgos cubiertos

| Test ID      | Riesgo de negocio                                                    | Severidad    | Impacto financiero                               | Impacto reputacional                         | Por qué importa en una fintech                                                                                               |
| ------------ | -------------------------------------------------------------------- | ------------ | ------------------------------------------------ | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **TC-UI-02** | Discrepancia entre productos seleccionados y el contador del carrito | High         | Medio (ventas perdidas / orders no consolidadas) | Alto (cliente pierde confianza en el conteo) | En sistemas Front-to-Back, una **discrepancia entre lo agregado y lo confirmado** es el patrón típico de errores de booking. |
| **TC-UI-03** | El usuario no puede modificar una orden antes de confirmarla         | High         | Medio (rollback manual)                          | Medio                                        | En tesorería se traduce en **trades que no pueden modificarse** → pérdida operativa.                                         |
| **TC-UI-04** | Listados con orden incorrecto inducen decisiones equivocadas         | High         | **Alto** (compras a precio erróneo)              | Alto                                         | Aplica directo a **screens de pricing/yields**: un sort roto en un grid de bonos vale millones.                              |
| **TC-UI-07** | Compra que parece exitosa pero no se completa (fantom orders)        | **Critical** | **Muy alto**                                     | **Muy alto**                                 | El happy path E2E es el equivalente al **trade booking**: si no funciona se cae todo el flujo crítico.                       |
| **TC-UI-08** | Envío de orden con datos obligatorios incompletos                    | **Critical** | **Alto** (cancelación / reproceso manual)        | Alto                                         | Validar campos del front evita órdenes inválidas que llegan al **back office** y disparan exceptions costosas.               |
| **TC-UI-10** | Sesión que persiste tras logout (riesgo de seguridad)                | High         | Medio (fraude potencial)                         | **Alto** (regulatorio)                       | En sistemas con **información de portafolios sensible**, un logout que no invalida sesión es un finding de **auditoría**.    |

## 🔌 Matriz API — Riesgos cubiertos

| Test ID       | Riesgo de negocio                                                            | Severidad    | Impacto financiero               | Impacto regulatorio               | Por qué importa en una fintech                                                                                  |
| ------------- | ---------------------------------------------------------------------------- | ------------ | -------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **TC-API-01** | Tokens inválidos / mal estructurados causan accesos rotos o tokens leakeados | **Critical** | **Muy alto**                     | **Muy alto**                      | OWASP A07. Tokens mal firmados o sin expiración son **finding crítico** en pentests bancarios.                  |
| **TC-API-04** | Paginación rota oculta registros (ej. operaciones, posiciones)               | High         | Alto (reporting incompleto)      | **Alto** (reportería SBS/CMF/MAE) | Si una API de **posiciones** entrega 100 cuando hay 150, el riesgo está mal calculado → margin call equivocado. |
| **TC-API-06** | API responde 200 OK con body vacío en vez de 404 → silent failure            | High         | Medio                            | Medio                             | Un 200 con datos faltantes en una API de **valuación** lleva a **reportes con NaN** o ceros.                    |
| **TC-API-07** | Endpoint de creación acepta payloads inválidos sin validación                | High         | Alto (corrupción de master data) | Alto (auditoría)                  | En instrumentos financieros, **crear un bono con ISIN inválido** corrompe el master de la institución.          |
| **TC-API-08** | Update parcial sobreescribe campos no enviados (PUT vs PATCH)                | High         | Medio                            | Medio                             | Un PUT sin merge en **datos de cliente** puede borrar info regulatoria (KYC).                                   |
| **TC-API-10** | Listado de usuarios sin paginación / con límite incorrecto                   | Medium       | Bajo                             | Medio (LGPD/GDPR si exfiltra)     | Endpoints de usuarios sin límites son vector típico de **scraping** y violación de privacidad.                  |

---

## 🧮 Resumen agregado

| Severidad de riesgo | # tests |                   % cobertura |
| ------------------- | ------: | ----------------------------: |
| Critical            |       3 |                           25% |
| High                |       7 |                           58% |
| Medium              |       2 |                           17% |
| **Total cubierto**  |  **12** | **100% de los automatizados** |

### Clasificación por dimensión de impacto

| Dimensión                | Tests cubriendo |
| ------------------------ | --------------- |
| Financiera               | 11 / 12 (92%)   |
| Reputacional             | 9 / 12 (75%)    |
| Regulatoria / Compliance | 6 / 12 (50%)    |
| Operacional              | 12 / 12 (100%)  |

---

## 🛡️ Riesgos identificados pero NO cubiertos en este challenge

Para mantener el alcance del challenge razonable, los siguientes riesgos quedaron documentados pero **fuera de la automatización entregada**. En un proyecto real serían el siguiente sprint de QA Automation.

| Riesgo                                                  | Cobertura sugerida                                  | Esfuerzo estimado |
| ------------------------------------------------------- | --------------------------------------------------- | ----------------- |
| Performance bajo carga (peak de mercado)                | Suite k6/JMeter — `docs/performance/STRATEGY.md`    | 2-3 días          |
| Inyección SQL en endpoints de búsqueda                  | OWASP ZAP integrado en CI                           | 1 día             |
| Pérdida de datos en concurrencia (race conditions)      | Tests de concurrencia con `Promise.all` + DB checks | 2 días            |
| Compatibilidad legacy IE11 (algunos clientes bancarios) | Matrix Playwright con `chrome:legacy-mode`          | 1 día             |
| Validación contra base de datos productiva (sombra)     | Conectores Oracle/SQL Server + queries de assertion | 3 días            |
| Accesibilidad WCAG 2.1 AA (compliance bancario)         | `@axe-core/playwright` integrado en cada UI test    | 1 día             |

---

## 📌 Cómo se conecta esto con el rol de QA en VMetrix

El JD de VMetrix dice textualmente:

> _"Tu trabajo será clave para garantizar entregas continuas de valor a clientes, **reduciendo errores productivos** y **elevando el estándar de calidad** del software."_

Este documento **operacionaliza** esa frase: cada riesgo cubierto es un error productivo evitado. Cada riesgo no cubierto es deuda técnica trazable y priorizada.
