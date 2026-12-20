# AGENTS.md — Buyer Cabinet (test assignment)

A prototype of the order page in a trading company's customer portal: what is happening with the buyer's request,
what was matched, how much it costs, what to do next, and where to download the invoice. Frontend only, on mock data;
a FastAPI backend is an optional extra. Mandatory scope comes first — no polish for its own sake.

The full assignment is in `docs/BRIEF.md` (English translation; the Russian original is `docs/BRIEF.ru.md`). Both a
person and an agent review the work against: completeness of the user scenario and statuses, visual quality,
correctness of data and sums, invoice download, demo availability, code structure, explanation of decisions.

**Language:** code, comments, tests, docs, skills and commit messages are in English. The product UI is in Russian
(the buyer is Russian-speaking) — see the `ui-text-ru` skill.

## Stack

| Layer | What | Why |
|---|---|---|
| Build | Vite | Static SPA, instant dev server, `dist/` deploys to any static host |
| UI | React 19 + TypeScript (`strict`) | Components and type-safe order data |
| Styles | CSS Modules + CSS custom properties in `src/styles/tokens.css` | Own visual language, not a UI-kit default look |
| Icons | `lucide-react` | One set, one stroke weight |
| Data | `src/data/order.json` (copy of the training order) + scenarios in `src/data/scenarios.ts` | No backend needed; money in integer kopecks |
| Lint | oxlint | Comes with the Vite template, fast |
| Tests | Vitest + Testing Library (logic, components), Playwright (end-to-end) | Correct sums and a working invoice button are review criteria |
| Hosting | GitHub Pages via GitHub Actions (primary); VPS for the optional backend | `docs/DEPLOY.md` |
| Backend (opt.) | FastAPI + Pydantic + pytest in `backend/` | `docs/BACKEND.md` |

## Commands

```powershell
npm install          # dependencies
npm run dev          # http://localhost:5173/buyer-cabinet/
npm run build        # typecheck + build into dist/
npm run preview      # serve dist/ locally
npm test             # Vitest
npm run test:e2e     # Playwright (builds and serves dist/ itself)
$env:BASE_URL='https://zerom22.github.io/buyer-cabinet/'; npx playwright test   # e2e against the live site
npm run lint
```

## Layout

```
src/
  data/        order.json, types.ts, parseOrder.ts, scenarios.ts (demo states)
  domain/      pure functions, no React: money, totals, statuses, shipping ETA, plurals
  components/  presentational building blocks (CSS Module next to each component)
  features/    page sections: OrderHeader, NextAction, ProgressSteps, Positions, Totals, Payer, DemoSwitcher
  styles/      tokens.css, base.css
public/        invoice-demo.pdf
e2e/           Playwright
docs/          BRIEF, ARCHITECTURE, STATUSES, DESIGN, DECISIONS, DEPLOY, BACKEND, PLAN
backend/       (optional) FastAPI
```

Details: `docs/ARCHITECTURE.md`.

## Hard rules

1. **Data comes only from `order.json`.** Prices, quantities, names, lead times and payer details are never invented
   or rounded. Demo scenarios change statuses and field visibility only (`docs/STATUSES.md`), never numbers.
2. **Money is integer kopecks** all the way to output; formatting goes through one function, `formatMoney` in
   `src/domain/money.ts` (`Intl.NumberFormat('ru-RU')`, non-breaking spaces, «₽»). The total is computed from items
   and asserted in tests against `totalKopecks` = 13 178 600 and the PDF (131 786,00 руб.).
3. **An unmatched item is neither 0 ₽ nor an error.** No `0`, `NaN` or empty cell in its price and sum columns.
4. **Order processing and payment are two separate tracks.** Never merge them into one stepper.
5. **The "Скачать счёт" button downloads the real PDF** (`public/invoice-demo.pdf`), honouring Vite's `base`.
6. **Training data is labelled as such**: the invoice is not payable, the details are fictional. No real bank details
   and no "pay" button pretending to pay.
7. **Phone is a first-class target**: no horizontal scroll at 320 px; long product names wrap instead of truncating.
8. **No new dependency without a reason** recorded in `docs/DECISIONS.md`.

## Which skill to load (`.claude/skills/`)

| Task | Skill |
|---|---|
| Palette, type, layout, "does this look AI-templated" | `design-direction` |
| Component markup, states, accessibility, responsive table → cards | `ui-build` |
| Any Russian UI copy | `ui-text-ru` |
| Statuses, transitions, money, totals, the unmatched item | `order-domain` |
| Code structure, new modules, types, scenarios | `frontend-architecture` |
| Tests, browser checks, screenshots | `verify-ui` |
| Publishing to GitHub Pages / VPS | `deploy` |
| FastAPI backend (only after the mandatory part ships) | `backend-fastapi` |
| Commit messages, staging, pushing | `git-commits` |
| Before submitting, before saying "done" | `submission-check` |

## Definition of done

- `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` are green;
- the page was checked in a browser at 375 and 1440 px, with the keyboard (Tab / Enter), in every demo state;
- decision changes are recorded in `docs/DECISIONS.md`; run or publish changes in `README.md`.

## Git

Branch `main`, small meaningful commits in Conventional Commits format (`git-commits` skill). Commits carry only the
repository owner's authorship: **no `Co-Authored-By` trailers or AI attribution**. Secrets, VPS keys and `.env` never
enter the repository. The sibling folders `../Материалы` and `../Скиллы` are internal and not part of the repo.
