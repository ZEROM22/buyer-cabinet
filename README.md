# Buyer Cabinet — order № 853933

> Draft. Sections marked "TODO" are filled in during implementation (plan: `docs/PLAN.md`; final check: the
> `submission-check` skill).

**Demo:** https://zerom22.github.io/buyer-cabinet/ · **States:** `?state=received` · `matching` · `invoiced` (default) ·
`assembling` · `shipped`

A prototype of a trading company's customer portal page for one order: what is happening with the request, what was
matched for the requested items, how much it costs, what to do next and where to download the invoice. The UI is in
Russian; all data is fictional training data.

## What is shown

TODO: the buyer scenario, section by section.

## Statuses and transitions

Request processing and payment are two independent tracks. Processing: Заявка получена (received) → Подбираем товары
(matching) → Счёт выставлен (invoiced) → Собираем заказ (assembling) → Заказ отгружен (shipped). Payment: Счёт ещё не
выставлен (not invoiced) → Ожидает оплаты (awaiting) → Оплачено (paid). Assembly starts only after payment. A "Что от
вас нужно" (what we need from you) block sits above both.

Model, transitions, demo states and rationale: [`docs/STATUSES.md`](docs/STATUSES.md).

## Stack and why

| Technology | Purpose | Rejected |
|---|---|---|
| Vite + React + TypeScript | Static SPA, type-safe order data | Next.js — no need for SSR or routing |
| CSS Modules + custom properties | Own visual language, few dependencies | Tailwind + shadcn/ui — stock look |
| Vitest, Playwright | Sums, statuses, invoice download, responsive checks | — |
| GitHub Pages + Actions | Reproducible publishing from the repo, HTTPS, no cold starts | Free PaaS tiers with cold starts |

All decisions: [`docs/DECISIONS.md`](docs/DECISIONS.md).

## Code structure

TODO, see [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Run locally

Requires Node.js 20.19+ or 22.12+ (tested on 26).

```powershell
npm install
npm run dev
```

TODO: tests, build, preview.

## Publishing

TODO: reproducible steps, see [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Backend

Proposed server architecture (order storage, API, access control, invoices): [`docs/BACKEND.md`](docs/BACKEND.md).
TODO: what was implemented.

## Prototype limitations

TODO.

## AI usage

TODO.
