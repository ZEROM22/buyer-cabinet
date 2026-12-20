# Architecture

A single-page app built in two versions:

- **static** (default): the data is a JSON file bundled into the build, and the invoice is a PDF in `public/`. No
  server is needed;
- **with the API** (`VITE_API_URL` set at build time): the page loads the order for each demo state and the invoice
  from the FastAPI app in `backend/` (see [BACKEND.md](BACKEND.md)).

Both versions share all components and domain functions; only `data/useOrder.ts` and the invoice link differ.

## Data flow

```
order.json → parseOrder → getOrder(state) ┐
                                           ├→ useOrder → domain/* → features/* → components/*
API → fetchOrder → parseApiOrder ──────────┘
```

1. `data/parseOrder.ts` checks `order.json` and returns typed data. It throws if:
   - a line total is not price × quantity;
   - the order total is not the sum of the lines;
   - an unmatched item has a price;
   - two items share an id.
2. `data/scenarios.ts` builds the order for a demo state. It changes statuses only.
   With the API, `data/api.ts` fetches that order instead and `parseApiOrder` checks it with the same item rules.
   `data/useOrder.ts` picks the source, keeps the previous order on screen while the next one loads and reports
   errors; `App.tsx` shows «Загрузка заявки…» or «Не удалось загрузить заявку.» with «Повторить».
3. `domain/` holds plain functions with no React. They turn the order into what the page shows: labels, the sum and
   its note, the steps and the next step. All business rules live here, and unit tests cover them.
4. `features/` are the page sections. They show what `domain/` returns and compute nothing themselves.
5. `components/` are small shared parts: Badge, ButtonLink, Panel with PanelTitle, Icon.
6. Secondary text uses one global class, `.muted` in `styles/base.css`. CSS modules reuse it with
   `composes: muted from global`.

## Files

```
src/
  App.tsx              page layout, the demo state, the document title
  data/
    order.json         the sample order
    types.ts           Stage, Payment, OrderItem (matched | pending), Order
    parseOrder.ts      checks order.json
    scenarios.ts       demo states, getOrder(state)
    api.ts             the API address and fetchOrder
    useOrder.ts        the order for a state, from the API or order.json
    assets.ts          invoice link: the API, or a static file under Vite's BASE_URL
  domain/
    money.ts           formatMoney: whole kopecks → "131 786 ₽"
    plural.ts          Russian plural forms
    eta.ts             shipping time text, the longest one in the order
    totals.ts          the sum, its label and note
    status.ts          labels, steps, the next step, the page title
  features/            OrderHeader, NextAction, ProgressSteps, Totals, Buyer, Positions, DemoSwitcher,
                       InvoiceLink (the PDF button used in two sections)
  components/          Badge, ButtonLink, Panel and PanelTitle, Icon
  styles/              tokens.css, base.css
e2e/                   Playwright tests
```

## Choices in the code

- **No router and no state library.** The only state is the demo state. It lives in the URL (`?state=`), so each
  state has a link and the Back button works.
- **Money stays in whole kopecks.** It is divided by 100 only when printed, in `formatMoney`.
- **The invoice link uses `BASE_URL`.** On GitHub Pages the site lives under `/buyer-cabinet/`, so a path that
  starts at the root would miss the file.
- **Table and cards are two pieces of markup.** CSS shows the table from 960 px and the cards below that. Turning
  table rows into cards with CSS breaks the table for screen readers.
- **On phones the blocks are reordered by importance.** The page grid uses `display: contents` on the column
  wrappers and `order` on the blocks.

## Tests

| Level | Tool | What |
|---|---|---|
| Unit | Vitest | The parser, money, plurals, shipping time, the sum, steps, the next step |
| Component | Testing Library | Every state renders, invoice links, no «0 ₽», the demo strip |
| Browser | Playwright | States, PDF download, layout from 320 to 1440 px, axe checks, keyboard, console errors |
| API | pytest | Endpoints, demo states, rejected broken data |
