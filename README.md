# Buyer Cabinet — order № 853933

**Demo:** https://zerom22.github.io/buyer-cabinet/ — opens over HTTPS, no sign-in.

**States:**
[received](https://zerom22.github.io/buyer-cabinet/?state=received) ·
[matching](https://zerom22.github.io/buyer-cabinet/?state=matching) ·
[invoiced](https://zerom22.github.io/buyer-cabinet/?state=invoiced) (default, matches the training data) ·
[assembling](https://zerom22.github.io/buyer-cabinet/?state=assembling) ·
[shipped](https://zerom22.github.io/buyer-cabinet/?state=shipped)

This is a frontend prototype of a trading company's customer portal page for one order. It shows what is happening
with the request, what was matched for each requested item, how much it costs, what the buyer has to do next and where
to download the invoice. The UI is in Russian. All data is fictional training data, and the invoice is not payable.

## What is shown (buyer scenario)

The page answers the buyer's questions in the order they ask them.

1. **Do I need to do anything?** The first block's heading is the answer itself: «Оплатите счёт DEMO-853933» with
   the amount, a primary «Скачать счёт (PDF)» button and a note on bank transfer timing, or «От вас ничего не нужно:
   мы подбираем товары». If an item is still being matched after invoicing, the block says so and that it will be
   invoiced separately.
2. **What is happening?** The header shows the request number, the buyer, and two separate badges: the processing
   stage and the payment status. «Ход заявки» is a five-step stepper (done / current / upcoming, with the invoice
   number and "9 из 10 подобрано" under the steps). Below it, a 10-segment bar shows matched vs pending items.
3. **How much?** «Итого по счёту: 9 из 10 позиций — 131 786 ₽» comes with the reason it may grow: item 10 is still
   being matched and will come as a separate invoice. Before the invoice exists the sum is labelled «Предварительно».
   The block also shows the payment status and a secondary invoice download, so the PDF stays reachable after payment.
4. **What exactly?** Each line item shows the buyer's own wording (small, grey) above the supplier product we
   offer, joined by an elbow connector. Both texts are labelled for screen readers. The item also shows the SKU,
   quantity and unit, price, line total and shipping lead time. Long names wrap in full and are never truncated.
   Wide screens get a table with a total row; narrower screens get cards («8 шт. × 2 038 ₽», sum on the right).
5. **Who is the payer?** Organisation, INN, KPP, address and e-mail, with a calm note that the details are training
   data.

**Item 10 (pending)** is neither free nor an error. Under the request it says «Подбираем товар» with a clock icon, and
where the price would be: «Не входит в итог и счёт». There is no «0 ₽», no dash and no red. Quantity and unit are
shown because they are part of the buyer's request.

**Demo states.** A strip above the cabinet, visually separate from it, switches between five states. Each state has
its own link (`?state=…`), and the browser's Back button works. The data for every state is derived from the training
`order.json`. In `matching`, items 1–6 are shown as matched.

## Statuses and transitions

Request processing and payment are **two independent tracks**. An invoice can be issued while an item is still being
matched, and the training order is exactly that case. A single "matching → payment → shipping" chain cannot show it.

| Processing stage | Buyer sees | Who acts |
|---|---|---|
| `received` | Заявка получена | company |
| `matching` | Подбираем товары | company |
| `invoiced` | Счёт выставлен | **buyer — pay the invoice** |
| `assembling` | Собираем заказ | company |
| `shipped` | Заказ отгружен | — |

- **Payment:** `not_invoiced` (Счёт ещё не выставлен) → `awaiting` (Ожидает оплаты) → `paid` (Оплачено).
- **Item status:** `matched` / `pending`.
- The only link between the tracks: **`invoiced → assembling` requires `paid`.** Matching an item can continue at any
  stage; it gets its own invoice.
- There is deliberately no "payment is being checked" status. The company does not know about a transfer until the
  money arrives, so the `awaiting` state explains that a bank transfer takes 1–3 business days.
- `cancelled` exists in the model but not in the demo.

Full model, transitions, the «what we need from you» table and the reasoning: [`docs/STATUSES.md`](docs/STATUSES.md).

## Stack and why

| Technology | Purpose | Rejected, and why |
|---|---|---|
| Vite + React 19 + TypeScript (strict) | Static single-page app; typed order data | Next.js: no SSR, routing or server needed for one page |
| CSS Modules + CSS custom properties | Own visual language, no UI-kit look, no runtime cost | Tailwind + shadcn/ui: fast, but the result looks stock |
| Golos Text (self-hosted via Fontsource) | Strong Cyrillic, «₽» glyph, tabular figures | System fonts: inconsistent digits and «₽» across platforms |
| lucide-react | A few icons (download, check, clock) | Icon fonts |
| Vitest + Testing Library | Sums, statuses, data validation, components | Jest: more setup alongside Vite |
| Playwright + axe-core | States, PDF download, layout 320–1440 px, WCAG 2.2 AA, keyboard; also run against the live site | Cypress: file downloads and several device projects need extra setup |
| GitHub Pages + GitHub Actions | Reproducible publishing from the repository, HTTPS, no cold starts | Free PaaS tiers (cold starts); a VPS (needs a domain and certificates — kept as a fallback) |
| oxlint | Linting | ESLint: slower and needs more config for the same rules |

No router and no state manager: the only state is the selected demo scenario, and it lives in the URL. Money is held
as integer kopecks and formatted with `Intl.NumberFormat('ru-RU')`. All decisions with the alternatives considered:
[`docs/DECISIONS.md`](docs/DECISIONS.md).

## Code structure

```
src/
  data/        order.json (training data), types, parseOrder (runtime validation), scenarios (5 demo states), assets
  domain/      pure functions: money, plural, eta, totals, status — no React, fully unit-tested
  features/    page sections: OrderHeader, NextAction, ProgressSteps, Totals, Payer, Positions, DemoSwitcher
  components/  shared parts: Badge, ButtonLink, Panel
  styles/      tokens.css (palette, type scale, spacing), base.css
e2e/           Playwright specs: states, layout, a11y and keyboard
docs/          brief, statuses, architecture, design, decisions, deploy, backend
public/        invoice-demo.pdf
```

Data flow: `order.json` → `parseOrder` (checks line total = price × quantity, the order total = the sum of lines, that
pending items have no price, and unique ids; a data typo fails a test, not the screen) → `getOrder(state)` → `domain/*`
turns the order into view text (labels, captions, next action) → `features/*` render it.

The components do not compute business rules; they display what `domain/` returns. Details:
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Visual system and review notes: [`docs/DESIGN.md`](docs/DESIGN.md).

## Run locally

Requires Node.js 22.12+ (developed on 26; CI uses the current LTS).

```powershell
npm ci
npm run dev        # http://localhost:5173/buyer-cabinet/
```

```powershell
npm run build      # typecheck + production build into dist/
npm run preview    # serve dist/ at http://localhost:4173/buyer-cabinet/
```

## Tests

```powershell
npm run lint
npm test           # Vitest: 76 unit and component tests
npm run test:e2e   # Playwright: builds and serves dist/, desktop and Pixel 7 projects
```

- **Unit tests:**
  - money formatting with non-breaking spaces;
  - Russian plurals;
  - lead time («5–7 рабочих дней после оплаты» — the longest across items);
  - totals and their captions for 0, 1 and several pending items;
  - steps, payment and the next action for every state;
  - `order.json` validation, including rejected malformed data.
- **Component tests:**
  - every state renders;
  - the invoice link has the right `href` and `download` name;
  - item 10 never reads «0 ₽» or `NaN`;
  - the switcher updates the URL.
- **E2E (78 tests, 3 desktop-only keyboard tests skipped on mobile):**
  - every state by its link;
  - both invoice buttons save a real PDF (`%PDF-`, served as `application/pdf`), and there are no invoice buttons
    before invoicing;
  - no horizontal scroll at 320/375/768/1024/1440 px in every state;
  - block order on phone and desktop, table vs cards;
  - axe-core WCAG 2.2 A/AA in every state;
  - skip link, keyboard switching and a visible focus ring;
  - no console errors and no 4xx/5xx requests.

The same suite runs against the published site:

```powershell
$env:BASE_URL='https://zerom22.github.io/buyer-cabinet/'; npx playwright test
```

## Publishing

GitHub Pages via GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)). Every push to `main`
runs these jobs:

1. **build:** `npm ci` → lint → unit tests → e2e (which also produces `dist/`) → upload `dist/` as the Pages artifact.
2. **deploy:** `actions/deploy-pages`.
3. **verify-live:** the e2e suite against the deployed URL, in a clean browser context (no cookies, no sign-in).

Pull requests run the build job without deploying.

To reproduce on your own fork:

1. Fork the repository, or push it to a new repository.
2. Settings → Pages → Source: **GitHub Actions** (or `gh api -X POST repos/{owner}/{repo}/pages -f build_type=workflow`).
3. If the repository is not named `buyer-cabinet`, set the base path in the workflow's build step:
   `env: VITE_BASE: /<repo-name>/` (Vite's `base`; the invoice URL is built from it).
4. Push to `main`. The site appears at `https://<owner>.github.io/<repo-name>/`.

For a site at a domain root (e.g. a VPS behind nginx), build with `VITE_BASE=/` and serve `dist/` as static files.
Details and pitfalls: [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Backend

The brief does not require one, and the prototype reads static JSON. A proposed server architecture is in
[`docs/BACKEND.md`](docs/BACKEND.md):

- the accounting system stays the source of truth;
- a buyer-facing layer stores a read-optimised projection of each order in PostgreSQL, with status history and
  several invoices per order;
- the layer serves it through FastAPI with the same `Order` shape the frontend uses;
- invoices are served via short-lived signed S3 URLs;
- every request checks that the user belongs to the order's organisation (404 rather than 403, because order numbers
  are guessable);
- an authenticated sync endpoint ingests updates from the accounting system.

## Prototype limitations

- No authentication and no server: one training order from static JSON; anyone with the link sees it.
- The demo states are derived from one data file. The stages have no dates, and there are no manager contacts or
  delivery tracking, because the data has none and the UI does not invent them.
- Item 10 stays "being matched" in every demo state. The separate invoice for it is only described, not modelled.
- One static training PDF serves as the invoice in every invoiced state. It is not generated from the data.
- No online payment, on purpose: payment is a bank transfer against the invoice.
- `cancelled` is in the status model but not in the demo.
- Russian UI only; no dark theme.

## AI usage

The project was built with Claude Code (an AI coding agent) working under my direction, stage by stage
([`docs/PLAN.md`](docs/PLAN.md)).

**What the AI did:**
- analysed the brief and drafted the documentation (statuses, architecture, design, decisions);
- wrote the code, the unit and e2e tests, and the CI workflow;
- ran the checks: contrast calculations, a font file check for tabular figures, screenshots at 320–1440 px, axe scans.

**What I decided and checked myself:**
- the stack and the hosting, chosen from the options the AI proposed with their trade-offs;
- the stage plan, with a review of each stage before the next one started;
- the rules for the repository: English for code, docs and commits; Conventional Commits; my own authorship.

**How AI mistakes were caught:**
- the money invariants from the data (line totals and the 131 786 ₽ total) are enforced by a validator and by tests,
  not by trusting generated code;
- a contrast check rejected the first accent colour (4.08:1) before it shipped;
- the e2e suite runs against the published site after every deploy.

Instructions for AI agents working on the repository are in [`AGENTS.md`](AGENTS.md) and `.claude/skills/`.
