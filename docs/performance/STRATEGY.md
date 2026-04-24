# 🚀 Performance Testing Strategy — VMetrix QA Challenge

> **Cobertura del JD:** _"Test de Performance/carga/stress: Apache JMeter o similares"_.
> Esta entrega usa [k6](https://k6.io/) (alternativa moderna a JMeter) por su DX superior, scripting en JavaScript (consistente con el stack del framework), y CI-friendly. La estrategia es **portable a JMeter** para entornos donde sea estándar corporativo.

---

## 🎯 Objetivos

1. **Establecer baselines** de latencia/throughput en endpoints críticos antes de cada release.
2. **Detectar regresiones** de performance por sprint (umbral: +20% sobre baseline).
3. **Validar SLOs/SLAs** comprometidos con clientes (bancos / aseguradoras).
4. **Identificar puntos de saturación** antes de llegar a producción.

---

## 📐 Tipos de prueba a implementar

| Tipo                 | Objetivo                                                          | VUs              | Duración  | Frecuencia          |
| -------------------- | ----------------------------------------------------------------- | ---------------- | --------- | ------------------- |
| **Smoke**            | Verificar que el sistema responde correctamente bajo carga mínima | 1-2              | 1-2 min   | Cada PR             |
| **Load**             | Validar comportamiento bajo carga esperada                        | 10-50            | 10-15 min | Diaria (nightly)    |
| **Stress**           | Encontrar el breaking point                                       | 100-500 (rampa)  | 30-60 min | Pre-release         |
| **Spike**            | Comportamiento ante picos súbitos (p.ej. apertura de mercado)     | 200 instantáneos | 5 min     | Pre-release         |
| **Soak / Endurance** | Validar degradación / memory leaks                                | 30 sostenidos    | 4-8 hs    | Pre-release crítico |

---

## 🎚️ SLOs y thresholds aplicados

| Endpoint             |     p50 |      p95 |      p99 | Error rate | Throughput mínimo |
| -------------------- | ------: | -------: | -------: | ---------: | ----------------: |
| `POST /auth/login`   | < 300ms |  < 800ms | < 1500ms |     < 0.1% |            50 RPS |
| `GET /products`      | < 150ms |  < 500ms | < 1000ms |     < 0.5% |           200 RPS |
| `GET /products/:id`  | < 100ms |  < 400ms |  < 800ms |     < 0.5% |           300 RPS |
| `POST /products/add` | < 300ms | < 1000ms | < 1800ms |     < 0.5% |            30 RPS |
| `GET /users`         | < 200ms |  < 600ms | < 1200ms |     < 0.5% |           150 RPS |

> **Justificación fintech:** Para una plataforma Front-to-Back-to-Risk, p95 > 1s en endpoints de **valuación o pricing** es inaceptable: traders y mesas dependen de respuestas en menos de 500ms para decisiones intraday.

---

## 🧪 Endpoints prioritarios para automatizar

Orden por **impacto financiero** del incumplimiento del SLO:

1. `POST /auth/login` → si se cae, **nadie opera**.
2. `GET /products?limit=...&skip=...` → equivalente a **listar posiciones / portfolio**.
3. `GET /products/:id` → equivalente a **valuación de un instrumento**.
4. `POST /products/add` → equivalente a **booking de operación**.
5. `GET /users` → equivalente a **listar clientes** (lower priority pero compliance-relevant).

---

## 🛠️ Implementación entregada

### `smoke.js` — Smoke test ejecutable

Validación rápida (~30 segundos, 2 VUs) de que los 4 endpoints críticos cumplen los SLOs mínimos. Pensado para correr en cada PR.

```bash
npm run perf:smoke
# o: k6 run docs/performance/smoke.js
```

### `load.js` — Load test ejecutable

Simulación de carga sostenida (~5 min, escalado a 20 VUs) con thresholds estrictos. Pensado para nightly.

```bash
npm run perf:load
```

### Estructura de salida

k6 emite métricas estándar:

- `http_req_duration` (p50, p95, p99)
- `http_req_failed` (error rate)
- `iterations`, `vus`, `vus_max`
- Custom checks por escenario

Los resultados se exportan a JSON y son **integrables con Grafana** para dashboards históricos (visión enterprise). En CI guardo el output como artefacto.

---

## 🔁 Integración con CI/CD

```yaml
# pseudo-step en .github/workflows/ci.yml
performance-smoke:
  runs-on: ubuntu-latest
  steps:
    - uses: grafana/setup-k6-action@v1
    - run: k6 run docs/performance/smoke.js --out json=perf-results.json
    - uses: actions/upload-artifact@v4
      with:
        name: perf-smoke-results
        path: perf-results.json
```

> En este challenge la integración CI quedó documentada (no activa) para no incrementar el tiempo del pipeline en cada PR. En un proyecto real iría como **stage opcional** (manual trigger en PR + automático en `main`).

---

## ↗️ Migración futura a JMeter (si fuera estándar corporativo)

| Concepto k6                        | Equivalente JMeter          |
| ---------------------------------- | --------------------------- |
| `options.stages`                   | Thread Group con ramp-up    |
| `check()`                          | Response Assertion          |
| `Counter`, `Trend`                 | Backend Listener (InfluxDB) |
| `--out json=...`                   | Simple Data Writer + JTL    |
| `executor: 'ramping-arrival-rate'` | Constant Throughput Timer   |

El plan de pruebas de este documento es **agnóstico al runner**: cambiar de k6 a JMeter implica re-implementar los scripts, no la estrategia.

---

## 📊 Sobre Apache JMeter, Locust y Gatling

| Tool                | Stack      | Ventaja                                  | Desventaja                                 |
| ------------------- | ---------- | ---------------------------------------- | ------------------------------------------ |
| **k6 ✅ (elegido)** | JavaScript | DX moderna, integración CI, cloud-native | Requiere binario k6 en runners             |
| **JMeter**          | Java/GUI   | Estándar corporativo, plugins            | XML pesado, GUI-driven, menos Git-friendly |
| **Gatling**         | Scala/DSL  | Reportes HTML excelentes                 | Curva de Scala                             |
| **Locust**          | Python     | Python-friendly, distributed             | Menos features out-of-the-box              |

**Decisión:** k6 por consistencia con el stack JS/TS del framework principal y por su compatibilidad nativa con CI.
