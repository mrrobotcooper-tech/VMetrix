# 📬 Cómo entregar el challenge (paso a paso)

Esta guía cierra los últimos entregables opcionales de presentación: **PDF/Word del bug report**, **Excel/Google Sheet de casos de prueba** y **repo GitHub**.

---

## 1. Bug Report en PDF / Word

El archivo fuente es [`bug-report/BUG-REPORT.md`](./bug-report/BUG-REPORT.md). Tenés 3 opciones:

### Opción A — Pandoc (la más profesional)

```bash
sudo apt install pandoc wkhtmltopdf          # una sola vez
cd docs/bug-report

pandoc BUG-REPORT.md -o BUG-REPORT.pdf \
  --pdf-engine=wkhtmltopdf \
  --metadata title="Bug Report — SauceDemo" \
  --toc --toc-depth=2 \
  --variable=geometry:margin=2cm
```

Para Word:

```bash
pandoc BUG-REPORT.md -o BUG-REPORT.docx --reference-doc=""
```

### Opción B — VS Code con la extensión "Markdown PDF"

1. Abrir `docs/bug-report/BUG-REPORT.md` en VS Code.
2. Instalar la extensión **Markdown PDF** (`yzane.markdown-pdf`).
3. Click derecho → **Markdown PDF: Export (pdf)**.
4. Se genera `BUG-REPORT.pdf` al lado del `.md`.

### Opción C — Google Docs (rápida)

1. Abrir Google Docs.
2. **Archivo → Importar** → pegar el contenido del `.md`.
3. **Archivo → Descargar → Documento PDF / Word**.

---

## 2. Casos de prueba en Excel / Google Sheet

Los CSV de `docs/test-cases/*.csv` son **importables directamente**:

### Google Sheets

1. Crear una Sheet nueva.
2. **Archivo → Importar → Cargar** y subir `UI-Test-Cases.csv`.
3. Elegir separador `,` y marcar "Convertir texto a números".
4. Repetir con `API-Test-Cases.csv` en una segunda pestaña.

### Excel

1. **Datos → Desde archivo de texto/CSV**.
2. Codificación: UTF-8; delimitador: coma.

### LibreOffice Calc

Simplemente **abrir con doble click** el `.csv` y elegir UTF-8 + coma.

---

## 3. Subir a GitHub

> **Nota:** El repo Git ya está inicializado con el commit inicial en la branch `main`. Solo falta crear el remoto y pushear.

### Verificar el estado actual

```bash
cd /home/leo/Escritorio/vmetrix
git log --oneline   # debería mostrar al menos 1 commit
git branch          # debería mostrar * main
```

### Opción A — `gh` CLI (la más rápida)

```bash
# Si no tenés gh instalado: sudo apt install gh
gh auth login   # una sola vez
gh repo create vmetrix-qa-challenge --private --source=. --push
```

### Opción B — Manualmente desde GitHub.com

1. Crear el repo `vmetrix-qa-challenge` en https://github.com/new (puede ser **privado**, recomendado).
2. **No** marcar "Initialize with README" (ya lo tenemos).
3. Conectar y pushear:

```bash
git remote add origin git@github.com:<tu-usuario>/vmetrix-qa-challenge.git
git push -u origin main
```

> Si el repo es privado, compartí acceso read-only con el evaluador/HR de VMetrix (Settings → Manage access → Invite collaborator).

### Verificación post-push

Tras el primer push:

1. **CI/CD se activa solo** — andá al tab "Actions" y verificá que `Quality Gate` corre.
2. **Habilitá Discussions/Issues** si querés sumar trazabilidad de bugs como issues.
3. **Agregá un release tag** para versionar la entrega:
   ```bash
   git tag -a v1.0.0 -m "VMetrix QA Challenge — entrega final"
   git push --tags
   ```

---

## 4. Checklist final de entregables

Antes de enviar el mail con los entregables, validá este checklist:

- [ ] 📦 **Repo GitHub** (público o privado con acceso) con todos los archivos
- [ ] 📖 **README.md** con instrucciones de ejecución (ya incluido)
- [ ] 🐞 **Bug Report** como `.md` **+ PDF o DOCX exportado**
- [ ] 📊 **Test cases** en `.csv` (Excel/Sheet) listos para importar
- [ ] 💼 **Riesgos de negocio** mapeados (`docs/business-risk-coverage.md`)
- [ ] 🔗 **Matriz de trazabilidad** Test↔Req↔Riesgo (`docs/traceability-matrix.md`)
- [ ] 🚀 **Performance testing** (`docs/performance/STRATEGY.md` + scripts k6)
- [ ] 🎭 **Service virtualization** (`tests/ui/mocking.spec.ts`)
- [ ] 🤖 **Tests automatizados** corriendo 100% (ver `docs/execution-report/LAST-RUN.md`)
- [ ] 📈 **Reporte de ejecución** (`reports/html/` + `docs/execution-report/LAST-RUN.md`)
- [ ] 🔁 **CI/CD** configurado (`.github/workflows/ci.yml` — se activa al primer push)
- [ ] 🧠 **Sección IA/LLM** documentada (en README + `docs/prompts/`)
- [ ] 🐳 **Dockerfile** (entregable bonus)

---

## 5. Plantilla de mail de entrega

```text
Asunto: QA Automation Challenge — VMetrix — [Tu nombre]

Hola equipo,

Les comparto mi solución al QA Automation Challenge:

📦 Repositorio: https://github.com/<usuario>/vmetrix-qa-challenge
📖 README: https://github.com/<usuario>/vmetrix-qa-challenge#readme

Entregables en el repo:
• Framework Playwright + TypeScript con Page Object Model
• 10 casos UI diseñados — 6 automatizados (+ 2 specs de mocking)
• 10 casos API diseñados — 6 automatizados
• 6 bugs reportados (docs/bug-report/BUG-REPORT.pdf)
• Matriz de Riesgos de Negocio (lenguaje fintech)
• Matriz de Trazabilidad Test ↔ Requisito ↔ Riesgo
• Estrategia de Performance Testing (k6) ejecutable
• Service virtualization con Playwright route.fulfill
• Reporte de ejecución (docs/execution-report/LAST-RUN.md)
• CI/CD configurado en GitHub Actions
• Dockerfile para ejecución reproducible
• Sección dedicada a uso de LLMs/prompt engineering

Para correr localmente:
  git clone <repo> && cd vmetrix-qa-challenge
  cp .env.example .env
  npm install
  npm test           # 14 tests UI + API en ~10s
  npm run perf:smoke # opcional: requiere k6 instalado
  npm run report

Resultado de la última ejecución: 14/14 tests pasando.

Quedo atento para cualquier feedback y disponible para presentarlo en vivo.

Saludos,
[Tu nombre]
```

---

## 6. Tips finales de presentación

1. **Video demo** (opcional pero suma muchísimo): grabá 2 minutos mostrando `npm test` corriendo + el HTML report abierto + el trace viewer de un test. Podés usar `OBS Studio` o `kazam` en Linux.
2. **Screenshot del HTML report** embebido en el README (opcional).
3. **Ejecutar el pipeline al menos una vez en CI** pusheando a `main` así GitHub Actions corre y queda histórico visible.
