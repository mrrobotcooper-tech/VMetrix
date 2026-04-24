# Prompt engineering — Generación de test cases con LLM

> Plantilla reusable utilizada en este challenge para escalar la producción de casos de prueba respetando la estrategia y calidad definidas por el QA Lead.

---

## 1. Prompt maestro (para ChatGPT / Copilot Chat / Claude)

```text
Rol: Sos un QA Automation Senior en una fintech B2B que entrega software crítico a bancos,
aseguradoras y administradoras de fondos.

Contexto:
- AUT: {URL o descripción}
- Framework objetivo: Playwright + TypeScript + Page Object Model
- Casos ya diseñados: ver {CSV/enlace}
- Restricciones: sin casos de login; 5+ automatizables en <30s en CI.

Tarea:
Diseñá {N} casos de prueba adicionales respetando esta taxonomía:
- 60% funcionales positivos
- 30% funcionales negativos
- 10% no funcionales (accesibilidad / performance / seguridad)

Entregable:
Para cada caso devolver JSON con las claves:
id, title, priority (Critical|High|Medium|Low), category (Positive|Negative),
module, preconditions, steps (array), expected, test_data, tags (array),
is_automatable (bool), estimated_duration_seconds (int).

Reglas:
1. Steps atómicos y en imperativo.
2. Expected medible y verificable sin ambigüedad.
3. Reutilizar los POMs existentes cuando aplique.
4. Preferir locators por test-id, role o text (no CSS frágil).
5. No inventar selectores: si no conocés el DOM, describí al assertion semántica.

Formato de salida:
- Un array JSON válido, sin explicaciones adicionales.
```

---

## 2. Prompt para conversión Gherkin → Playwright spec

```text
Convertí el siguiente caso en un test de Playwright usando los POMs:
- LoginPage, InventoryPage, CartPage, CheckoutStepOnePage, CheckoutStepTwoPage, CheckoutCompletePage

Requisitos:
- Usar la fixture existente `loggedInInventoryPage` cuando el Given incluya login previo.
- Envolver cada step Gherkin en `await test.step(...)`.
- No usar `waitForTimeout`; preferir `expect.poll` o `toBeVisible`.
- Agregar tags @smoke/@regression según prioridad.

Caso:
{pegá el bloque Gherkin}
```

---

## 3. Prompt para derivar schemas desde responses reales

```text
Dado este response JSON crudo de la API DummyJSON:

{pegá response}

Derivá un schema `zod` defensivo:
- Campos obligatorios que aparecen siempre → `z.string()`, `z.number()`, etc.
- Campos que pueden estar ausentes → `.optional()`.
- Strings con formato conocido (email, url, isoDate) → usá validators específicos.
- Números nunca negativos donde aplique → `.nonnegative()`.

Nombre exportado: {Entity}Schema  |  Type: z.infer<typeof {Entity}Schema>
```

---

## 4. Guardrails obligatorios al usar LLM

| Regla                                                                | Motivo                                       |
| -------------------------------------------------------------------- | -------------------------------------------- |
| Toda sugerencia pasa por `tsc --noEmit` y ESLint                     | evita código no tipado o con malas prácticas |
| Ningún credential real en los prompts                                | evita fuga de datos sensibles                |
| Validar selectores contra el DOM real antes de commitear             | evita alucinaciones                          |
| Cada bug hallado con IA se reproduce manualmente antes de reportarlo | evita falsos positivos                       |
| Ningún test se mergea sin pasar los 3 navegadores de la matrix en CI | evita browser-specific flakiness             |

---

## 5. Métricas de adopción recomendadas

Para el QA Lead / Management:

- **% de tests generados asistidos por LLM** (target 60%, manteniendo tasa de review 100%).
- **Tiempo promedio de creación de test case** (target −40% vs baseline manual).
- **Defect Detection Rate** (que no baje: la IA acelera, no reemplaza pensamiento crítico).
- **% de PRs con código generado por IA rechazados en code review** (si sube, revisar guardrails).
