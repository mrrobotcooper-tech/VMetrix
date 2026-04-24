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

```bash
cd /home/leo/Escritorio/vmetrix

git init
git add .
git commit -m "feat(qa): VMetrix QA Automation Challenge - framework + tests + docs"

git branch -M main

# Crear el repo primero en GitHub (puede ser privado y compartirse con el evaluador)
git remote add origin git@github.com:<tu-usuario>/vmetrix-qa-challenge.git
git push -u origin main
```

> Si el repo es privado, compartí acceso read-only al evaluador/HR de VMetrix.

### Alternativa: usar `gh` CLI

```bash
gh repo create vmetrix-qa-challenge --private --source=. --push
```

---

## 4. Checklist final de entregables

Antes de enviar el mail con los entregables, validá este checklist:

- [ ] 📦 **Repo GitHub** (público o privado con acceso) con todos los archivos
- [ ] 📖 **README.md** con instrucciones de ejecución (ya incluido)
- [ ] 🐞 **Bug Report** como `.md` **+ PDF o DOCX exportado**
- [ ] 📊 **Test cases** en `.csv` (Excel/Sheet) listos para importar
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
• 10 casos UI diseñados (docs/test-cases/UI-Test-Cases.csv) — 6 automatizados
• 10 casos API diseñados (docs/test-cases/API-Test-Cases.csv) — 6 automatizados
• 6 bugs reportados (docs/bug-report/BUG-REPORT.pdf)
• Reporte de ejecución (docs/execution-report/LAST-RUN.md)
• CI/CD configurado en GitHub Actions
• Dockerfile para ejecución reproducible
• Sección dedicada a uso de LLMs/prompt engineering

Para correr localmente:
  git clone <repo> && cd vmetrix-qa-challenge
  cp .env.example .env
  npm install
  npm test
  npm run report

Resultado de la última ejecución: 12/12 tests pasando en 7s.

Quedo atento para cualquier feedback y disponible para presentarlo en vivo.

Saludos,
[Tu nombre]
```

---

## 6. Tips finales de presentación

1. **Video demo** (opcional pero suma muchísimo): grabá 2 minutos mostrando `npm test` corriendo + el HTML report abierto + el trace viewer de un test. Podés usar `OBS Studio` o `kazam` en Linux.
2. **Screenshot del HTML report** embebido en el README (opcional).
3. **Ejecutar el pipeline al menos una vez en CI** pusheando a `main` así GitHub Actions corre y queda histórico visible.
