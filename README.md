# Buyer Cabinet

A customer portal page for a B2B order. A buyer sends a list of items to a supplier, and the supplier's managers
match each item to a product, price it and issue an invoice. This page shows the buyer how that is going: what was
matched, what it costs, what to do next and where to get the invoice.

**Demo:** https://zerom22.github.io/buyer-cabinet/

**API:** https://api.135-148-148-113.sslip.io/docs

The page has five states, and each one has its own link:
[received](https://zerom22.github.io/buyer-cabinet/?state=received) ·
[matching](https://zerom22.github.io/buyer-cabinet/?state=matching) ·
[invoiced](https://zerom22.github.io/buyer-cabinet/?state=invoiced) ·
[assembling](https://zerom22.github.io/buyer-cabinet/?state=assembling) ·
[shipped](https://zerom22.github.io/buyer-cabinet/?state=shipped)

The UI is in Russian. All data is made up, and the invoice is a sample.

## What the page shows

The page answers the buyer's questions in the order they ask them.

1. **Do I need to do anything?** The first block says it in its heading: «Оплатите счёт № DEMO-853933», or
   what is happening now, such as «Идёт подбор товаров». When payment is due, the block has the main button,
   «Скачать счёт (PDF)».
2. **Where is my order?** The header shows two badges, one for the order stage and one for payment. Below, five
   steps show what is done and what comes next, and a bar shows how many items are matched.
3. **How much?** The sum covers matched items only. A line under it lists the items left out («№ 10», «№ 2, 5,
   7–10») or, for a long list, counts them («50 из 100»). «Показать» filters the item list down to them.
4. **What exactly?** Each item shows the matched product with its SKU, and the buyer's wording under it
   («В заявке: …»). It also shows the quantity, price, line total and shipping time. A filter switches between all,
   matched and pending items. Wide screens show a table, and phones show cards.
5. **Who is the buyer?** The company details.

The demo strip at the top stays on screen while the page scrolls.

An item still being matched says «Идёт подбор товара» and «Не входит в счёт», so it never looks free (0 ₽) or
broken. No text is written for this particular order: every sentence is built from the data, so the page works the
same for 1 item or 100.

## Statuses

Processing and payment are two separate tracks, because an invoice can be issued while one item is still being
matched.

| Stage | Badge | Who acts |
|---|---|---|
| `received` | Заявка принята | supplier |
| `matching` | Подбор товаров | supplier |
| `invoiced` | Счёт выставлен | **buyer pays the invoice** |
| `assembling` | Сборка заказа | supplier |
| `shipped` | Заказ отгружен | none |

Payment has three statuses: `not_invoiced` → `awaiting` → `paid`. The two tracks meet in one place: assembly starts
only after payment. More in [docs/STATUSES.md](docs/STATUSES.md).

## Stack

| Tool | Why | Not chosen |
|---|---|---|
| Vite, React, TypeScript | A static page with typed data | Next.js: no server rendering or routing needed |
| CSS Modules with CSS variables | Own look, no UI kit, no runtime cost | Tailwind with shadcn/ui: looks generic |
| Golos Text font | Good Cyrillic, the «₽» sign, digits of equal width | System fonts: digits and «₽» differ between systems |
| Vitest, Testing Library | Unit and component tests | Jest: more setup next to Vite |
| Playwright, axe-core | Browser tests, PDF download, accessibility | Cypress: downloads and device sizes need more setup |
| GitHub Pages, GitHub Actions | Free HTTPS hosting, deploys on every push | A server: needs a domain and upkeep |
| FastAPI, Pydantic (backend) | A small typed API for the same order | Django: too much for three endpoints |

The page has three runtime dependencies: React, React DOM and the font. The three icons are inline SVG.
More decisions: [docs/DECISIONS.md](docs/DECISIONS.md).

## Code

```
src/
  data/        order.json, types, the parser that checks it, demo states
  domain/      plain functions: money, plurals, shipping time, totals, statuses
  features/    page sections: header, next step, stages, sum, buyer, items, demo strip
  components/  small shared parts: Badge, ButtonLink, Panel, Icon
  styles/      design tokens and base styles
e2e/           browser tests
public/        the sample invoice PDF
backend/       FastAPI app that serves the same order and PDF
deploy/        Docker Compose file and Caddy block for running the API on a server
```

Data flows one way: `order.json` → `parseOrder` (throws if a sum does not add up) → `getOrder(state)` → functions in
`domain/` turn the order into text → components in `features/` show it. Components hold no business rules. More in
[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), design notes in [docs/DESIGN.md](docs/DESIGN.md).

## Run locally

You need Node.js 22.12 or newer.

```powershell
npm ci
npm run dev        # http://localhost:5173/buyer-cabinet/
```

```powershell
npm run build      # type check and build into dist/
npm run preview    # serve dist/ at http://localhost:4173/buyer-cabinet/
```

## Tests

```powershell
npm run lint
npm test           # unit and component tests
npm run test:e2e   # browser tests on a desktop and a phone screen
```

- **Unit tests** cover:
  - money format;
  - Russian plurals;
  - shipping time;
  - the sum and its note;
  - steps and the next step in every state;
  - the data parser, including broken data that it must reject.
- **Browser tests** cover:
  - every state by its link;
  - both download buttons save a real PDF;
  - no sideways scroll from 320 to 1440 px;
  - block order on a phone and on a desktop;
  - axe accessibility checks (WCAG 2.2 AA);
  - keyboard use;
  - no console errors or failed requests.

Backend tests (pytest) cover the endpoints, the demo states and broken data:

```powershell
cd backend; .venv\Scripts\python -m pytest
```

The same browser tests run against the live site after each deploy. To run them yourself:

```powershell
$env:BASE_URL='https://zerom22.github.io/buyer-cabinet/'; npx playwright test
```

## Deploy

[.github/workflows/deploy.yml](.github/workflows/deploy.yml) runs on every push to `main` in four jobs:

1. **build:** lint, unit tests, browser tests and the build.
2. **backend:** pytest for the API.
3. **deploy:** publish to GitHub Pages, once both jobs pass.
4. **verify-live:** browser tests against the live site.

To deploy your own copy:

1. Fork the repository.
2. Go to Settings → Pages → Source and choose **GitHub Actions**.
3. If the repository has another name, set `VITE_BASE: /<repo-name>/` in the build step of the workflow.
4. Push to `main`. The site appears at `https://<owner>.github.io/<repo-name>/`.

To host it at a domain root, build with `VITE_BASE=/` and serve `dist/` as static files. More in
[docs/DEPLOY.md](docs/DEPLOY.md).

## Backend

The page reads static JSON, so it needs no server. `backend/` holds a small FastAPI app that serves the same order:

- `GET /api/orders/853933?state=…` returns the order for a demo state, in the same shape the page uses;
- `GET /api/orders/853933/invoice.pdf` returns the PDF;
- `/docs` has interactive API docs: https://api.135-148-148-113.sslip.io/docs.

Pydantic models check the same sums as the page's parser, so broken data stops the app at startup. To run it:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements-dev.txt
.venv\Scripts\uvicorn app.main:app --reload --port 8010   # http://localhost:8010/docs
```

How to run it on a server in Docker behind Caddy: [docs/DEPLOY.md](docs/DEPLOY.md).
[docs/BACKEND.md](docs/BACKEND.md) also describes how a full backend could work:

- the supplier's accounting system stays the source of truth;
- a small API keeps a copy of each order for buyers, in PostgreSQL;
- each request checks that the user belongs to the buyer's company;
- invoices are served by short-lived links.

## Limitations

- No sign-in. The page reads one order from a JSON file, and the API serves it without access checks.
- The states come from one data file. The data has no stage dates, contacts or tracking, and the page does not
  make them up.
- Item 10 stays unmatched in every state.
- One sample PDF serves as the invoice in every state.
- No online payment: the invoice is paid by bank transfer.
- Russian UI only, light theme only.

## AI assistance

I built this project with Claude Code as a coding assistant. I set the goals and the stage plan. I chose the stack
and hosting, reviewed each stage and made the final calls on design and wording. Claude Code wrote most of the code,
tests and docs to that plan.

Checks that do not rely on trusting generated code:

- the parser rejects data where a sum does not add up;
- tests pin the order total, 131 786 ₽;
- contrast was measured for every colour pair;
- browser tests run against the live site after each deploy.

Rules for AI agents working in this repository are in [AGENTS.md](AGENTS.md) and `.claude/skills/`.
