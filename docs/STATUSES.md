# Order statuses from the buyer's point of view

The assignment does not prescribe a status chain. This document defines the model, the transitions, the demo states
and the reasoning. It is the source of truth for `src/domain/status.ts` and for the README "Statuses" section.
Buyer-facing labels are Russian (the UI language); codes and explanations are English.

## What the buyer wants from a status

On the order page the buyer looks for answers to four questions, in this order:

1. **Do I need to do anything?** — the main question; its answer sits above everything else.
2. **What is happening now?** — the current stage in plain words, not an internal accounting code.
3. **What is done and what comes next?** — past and upcoming stages.
4. **How much and when?** — the sum, what it includes, the shipping lead time.

That is why the page opens with a "what we need from you" block, not with the stepper. Its heading is the answer
itself — «Оплатите счёт DEMO-853933» or «От вас ничего не нужно: мы подбираем товары» — so it needs no label above it. The stepper
answers question 3.

## Two independent tracks

Request processing and payment are different processes with different actors (the company's manager vs the buyer's
accounting) and they run in parallel: an invoice can be issued while one item is still being matched. A single
stepper ("Matching → Payment → Shipping") breaks on the very first partial case — which is exactly the training
order. So the UI shows:

- **a processing stepper** — linear; the company moves through the stages;
- **a separate payment status** — a badge and a line in the totals block, next to the invoice button;
- **a status per line item** — matched or still being matched.

### Track 1. Processing (`ProcessingStage`)

| Code | Buyer sees (RU) | Meaning | Who acts now |
|---|---|---|---|
| `received` | Заявка получена | The request is in the system; matching has not started | Company |
| `matching` | Подбираем товары | The manager is sourcing items from suppliers; progress "K of N matched" | Company |
| `invoiced` | Счёт выставлен | Prices for matched items are fixed and the invoice is ready | **Buyer** — pay |
| `assembling` | Собираем заказ | Payment received; goods are reserved and assembled | Company |
| `shipped` | Заказ отгружен | The order has been handed to delivery | — |
| `cancelled` | Заявка отменена | Off the linear track; model only, not shown in the demo | — |

The stepper has 5 steps: Получена → Подбор → Счёт → Сборка → Отгрузка (short titles fit five columns). Each step is done, current or
upcoming. The current step is marked not only by colour but by text and icon, and by `aria-current="step"`.

### Track 2. Payment (`PaymentStatus`)

| Code | Buyer sees (RU) | When |
|---|---|---|
| `not_invoiced` | Счёт ещё не выставлен | Stages `received`, `matching` |
| `awaiting` | Ожидает оплаты | Invoice issued, money not received (`paymentStatus: "unpaid"` in `order.json`) |
| `paid` | Оплачено | Money received |

There is deliberately no "checking the payment" status. The company does not know a transfer was sent until the money
arrives, and an "I have paid" button would be a dummy in a prototype. Instead, the `awaiting` state carries a hint:
a bank transfer takes 1–3 business days and the status changes once the money arrives.

### Line items (`ItemStatus`, from the data)

| Code | Buyer sees |
|---|---|
| `matched` | Matched: supplier product, SKU, price, line total, lead time |
| `pending` | "Подбираем товар" (matching in progress) instead of price and sum, plus a note that the item is excluded from the total and the invoice |

## Transitions

```
received ──► matching ──► invoiced ──► assembling ──► shipped
   │            │            │  ▲
   └────────────┴────────────┴──┼──► cancelled   (before shipping)
                                │
              payment: awaiting ─► paid   (required for invoiced → assembling)
```

- `received → matching` — a manager picked the request up.
- `matching → invoiced` — all items are matched **or** the manager invoiced the matched ones so as not to hold the
  order up. The remaining items keep being matched and get a separate invoice. This is the training order: invoice
  DEMO-853933 covers 9 items; item 10 is "not included in the invoice or the total".
- `invoiced → assembling` — only when payment is `paid`. This is the only link between the tracks.
- `assembling → shipped` — handed to delivery.
- Any stage before `shipped` → `cancelled`.

Matching item 10 continues independently of the order stage, so after `matching` an item can still be "being
matched" at any stage. That is a normal state, not an error.

## "Что от вас нужно" — derived from both tracks

| Stage + payment | Block heading (RU) | Action |
|---|---|---|
| `received` | От вас ничего не нужно: заявка принята | "We will source the items and email buyer@example.com when the invoice is ready" |
| `matching` | От вас ничего не нужно: мы подбираем товары | "We will email buyer@example.com when the invoice is ready" |
| `invoiced` + `awaiting` | Оплатите счёт DEMO-853933 | "Скачать счёт (PDF)" button, 131 786 ₽, "training, not payable" note |
| `invoiced` + `paid` | От вас ничего не нужно: оплата получена | Not a demo state: payment moves the order to `assembling` |
| `assembling` + `paid` | От вас ничего не нужно: собираем заказ | Lead time: up to 5–7 business days after payment (the longest across items) |
| `shipped` | От вас ничего не нужно: заказ отгружен | "The order has been handed to delivery" |

If any item is still being matched after the invoice was issued, the block has a second line: "Ещё в подборе:
позиция 10 — Тройник DN160/110 45°, 4 шт. Выставим её отдельным счётом после подбора. Оплачивать её сейчас не
нужно." (the last sentence only while payment is awaited). Before the invoice exists the note is not shown: pending
items will simply be part of the first invoice.

## Total and the unmatched item

- The total includes matched items only: **131 786 ₽ for 9 of 10 items**.
- A caption explains the total is not final and why: item 10 is still being matched; its cost will come as a separate
  invoice.
- Item 10's row never shows "0 ₽", a bare "—" or error red. Under the buyer's request it says "Подбираем товар" with a
  clock icon; price and sum are replaced by "Не входит в итог и счёт" (after invoicing) or "Цена появится после
  подбора" (before). Quantity and unit are shown like any other row — they are part of the buyer's request.
- Before the invoice exists (`matching`), the sum of matched items is labelled "Предварительно" (preliminary) with a
  note that prices are fixed in the invoice.

## Demo states

The "Демо: состояние заявки" switcher is visually separate from the cabinet itself, and the chosen state is written to
the URL (`?state=…`), so every state has its own link — handy for people and for the reviewing agent. An unknown value
falls back to the default.

| `?state=` | Stage | Payment | Items | Invoice | Why show it |
|---|---|---|---|---|---|
| `received` | `received` | `not_invoiced` | all 10 being matched, no prices | no | The very start: request accepted, no total yet |
| `matching` | `matching` | `not_invoiced` | 1–6 matched, 7–10 being matched | no | Matching progress, preliminary sum |
| `invoiced` (**default**) | `invoiced` | `awaiting` | 9 matched, 10 being matched | yes | **Exactly the training data**; buyer action required |
| `assembling` | `assembling` | `paid` | 9 matched, 10 being matched | yes, paid | How the UI changes after payment |
| `shipped` | `shipped` | `paid` | 9 shipped, 10 being matched | yes, paid | End of the main path |

Scenario rules (`src/data/scenarios.ts`):

- a scenario is a pure function `(baseOrder) => Order`; it changes statuses only and hides supplier fields of items
  being matched; prices, quantities and names come from `order.json` unchanged;
- the data has no dates, so the UI shows no invented stage dates;
- the data has no manager contacts, so `cancelled` is not demoed: without a contact it would be a dead end.

## Why (short version for the README)

- **The buyer's action above the status**: people open the cabinet to find out whether they need to do something.
- **Payment separate from processing**: they are different processes, and a partial invoice cannot be explained
  otherwise.
- **Stage names describe what the company does, not system codes**: "Подбираем товары", not "В обработке".
- **5 stages, not 10**: internal steps (price approval with the supplier, reservation) do not matter to the buyer.
- **The unmatched item is visible but not in the total or the invoice**: screen, PDF and money agree.
