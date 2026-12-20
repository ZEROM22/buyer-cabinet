# Buyer Cabinet

A customer portal page for a B2B order: what was matched, what it costs, what to do next and where to get the
invoice. The UI is in Russian; all data is made up.

- **Demo:** https://zerom22.github.io/buyer-cabinet/
- **Demo with data from the API:** https://zerom22.github.io/buyer-cabinet/with-api/
- **API docs:** https://api.135-148-148-113.sslip.io/docs

The strip at the top switches between five demo states of the order. Each state has its own link (`?state=…`).

## Features

- Order stage and payment shown separately: an invoice can be issued while some items are still being matched.
- The first block says what to do now, with the main button «Скачать счёт (PDF)» when payment is due.
- Each item shows the matched product, the buyer's wording, quantity, price, line total and shipping time.
- The sum covers matched items and lists the ones left out; a filter shows them in the list.
- All text is built from the data, so the page works for any number of items.
- A table on wide screens and cards on phones, from 320 px.

## Two versions

The same page is built twice:

| Version | Data | Server |
|---|---|---|
| `/buyer-cabinet/` | `order.json` bundled into the page | none, GitHub Pages only |
| `/buyer-cabinet/with-api/` | `GET /api/orders/{number}?state=…` and the PDF from the FastAPI backend | the API in Docker behind Caddy |

`VITE_API_URL` at build time switches the version; `VITE_OTHER_VERSION_URL` adds the «Файл | API» switch between
them. The API version shows loading and error states and opens any
order by `?order=<number>`.

## Stack

React 19, TypeScript, Vite, CSS Modules · Vitest, Testing Library, Playwright, axe-core · FastAPI, Pydantic, pytest
· GitHub Actions, GitHub Pages, Docker, Caddy.

## Run locally

Node.js 22.12+ and Python 3.11+.

```powershell
npm ci
npm run dev                  # http://localhost:5173/buyer-cabinet/
```

With the API:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements-dev.txt
.venv\Scripts\uvicorn app.main:app --port 8010
# in another terminal, from the repository root:
$env:VITE_API_URL='http://localhost:8010'; npm run dev
```

## Tests

```powershell
npm run lint
npm test                     # unit and component tests
npm run test:e2e             # browser tests on a desktop and a phone screen
cd backend; .venv\Scripts\python -m pytest
```

On every push CI runs all tests, deploys both versions to GitHub Pages and runs the browser tests against both live
versions.

## Docs

- [Statuses](docs/STATUSES.md): stages, payment and what the buyer sees in each state
- [Architecture](docs/ARCHITECTURE.md): data flow and code layout
- [Design](docs/DESIGN.md): tokens, layout, text rules
- [Decisions](docs/DECISIONS.md): what was chosen and why
- [Backend](docs/BACKEND.md) and [Deploy](docs/DEPLOY.md): the API and how to run it on a server

## AI assistance

Built with Claude Code as a coding assistant. I set the goals, chose the stack and reviewed each step; Claude Code
wrote most of the code, tests and docs. Rules for AI agents are in [AGENTS.md](AGENTS.md) and `.claude/skills/`.
