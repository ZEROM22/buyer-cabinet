# Frontend architecture

## Data flow

```
order.json ──► parseOrder ──► scenarios.ts ──► Order (typed order for the selected demo state)
                                   ▲                    │
                    ?state=… ──────┘                    ▼
                                         domain/* (pure functions)
                                         • money: formatMoney, sumKopecks
                                         • totals: total, K of N, is the total final
                                         • status: stepper steps, payment view, "what we need from you"
                                         • eta: order lead time = the longest across matched items
                                                   │
                                                   ▼
                                         features/* (page sections) ──► components/* (shared parts)
```

- One data source: `getOrder(state)` in `src/data/`. Today it reads JSON synchronously. With a backend
  (`docs/BACKEND.md`) it becomes `fetch('/api/orders/853933')` returning the same `Order` type; components do not change.
- `domain/` never imports React. Everything the review grades ("correctness of data and sums", "statuses") lives there
  and is unit-tested.
- Components receive computed values and strings; they do not calculate anything themselves.

## Structure

```
src/
  main.tsx, App.tsx          entry point, reads ?state=, page layout
  data/
    order.json               copy of ../Материалы/order.json, never edited by hand
    types.ts                 Order, OrderItem (MatchedItem | PendingItem), ProcessingStage, PaymentStatus, DemoState
    parseOrder.ts (+ test)   raw JSON → Order with runtime checks
    scenarios.ts (+ test)    DEMO_STATES, getOrder(state), parseDemoState
  domain/
    money.ts (+ test)        kopecks → string; sum
    totals.ts (+ test)
    status.ts (+ test)       steps(order), payment view, nextAction(order)
    eta.ts (+ test)
    plural.ts (+ test)       «позиция / позиции / позиций» via Intl.PluralRules('ru')
  features/
    OrderHeader/             request number, stage and payment badges, payer summary
    NextAction/              "Что от вас нужно" + invoice button
    ProgressSteps/           processing stepper + matching bar
    Positions/               table on desktop, cards on phone
    Totals/                  total, caveat about unmatched items, payment status, invoice
    Payer/                   buyer/payer details
    DemoSwitcher/            demo state switcher (visually separate from the product)
  components/                Badge, Button (incl. as <a>), Money, VisuallyHidden
  styles/  tokens.css, base.css
public/  invoice-demo.pdf
e2e/     PDF download, states, 320/375/1440 widths, keyboard
```

## Code decisions

- **No router.** One page. The demo state is read and written via `URLSearchParams` and `history.replaceState`
  (plus `popstate`). Links to states are plain `<a href="?state=…">`.
- **No state manager.** The only state is the selected demo scenario.
- **Types from data.** `order.json` is passed through a narrow runtime check (`parseOrder`) so a data typo fails in a
  test, not on screen.
- **Invoice link** is built as `` `${import.meta.env.BASE_URL}${invoice.filename}` ``: on GitHub Pages the site lives
  under `/<repo>/`. The JSON field `invoice.url` (`/materials/...`) is not used verbatim — see `docs/DECISIONS.md`.
- **Money** is never converted to roubles before formatting. `formatMoney(13178600)` → `131 786 ₽` (kopecks shown
  only when non-zero, matching the PDF where all amounts are whole).
- **Responsive**: one markup; CSS decides table vs cards. A semantic `<table>`; below 768 px rows become cards via CSS
  Grid with visible labels. If that turns out worse, a separate phone list component is acceptable (record it in
  DECISIONS).

## Tests

| Level | What |
|---|---|
| Unit (Vitest) | sum of 9 lines = 13 178 600 = `totalKopecks`; each line = price × quantity; "131 786 ₽" format; plural forms; stepper and "what we need" for every demo state; unknown `?state` → default |
| Components (Testing Library) | an item being matched never shows "0", "NaN" or an empty price; the invoice button is a link with `download` and the correct `href` |
| E2E (Playwright) | clicking "Скачать счёт" yields a PDF download (`%PDF` header); every `?state=` opens; no horizontal scroll at 320 and 375 px; Tab reaches the invoice button and the switcher |
