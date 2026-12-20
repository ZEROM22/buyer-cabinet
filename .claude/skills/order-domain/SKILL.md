---
name: order-domain
description: The order domain — order.json data, statuses and transitions, money in kopecks, totals, the unmatched item, shipping lead times, demo scenarios. Use when changing src/data or src/domain, for any number shown on screen, and when checking that sums are correct.
---

# Order, statuses and money

The status model, transitions and demo states live in `docs/STATUSES.md` (source of truth). This skill lists data
facts and the invariants the tests enforce.

## Data

`src/data/order.json` is a copy of `../Материалы/order.json` (same content as `positions.csv`). Never edit it by hand.

- Order `853933`, currency RUB, `paymentStatus: "unpaid"`, `processedCount: 9`, `totalCount: 10`.
- Payer: ООО Учебный покупатель, INN 0000000000, KPP 000000000, «Учебный адрес, дом 0», buyer@example.com,
  `isFictional: true`.
- Invoice: `DEMO-853933`, file `invoice-demo.pdf`, `isTraining: true`. The PDF contains 9 items, total
  **131 786,00 руб.**, and states that item 10 is "not included in the invoice or the total". The PDF has no lead
  times.

## Reference values (for tests and manual checks)

| № | Qty | Price, kop. | Line total, kop. | Lead time |
|---|---|---|---|---|
| 1 | 8 шт. | 203 800 | 1 630 400 | 2–3 business days after payment |
| 2 | 32 шт. | 90 500 | 2 896 000 | 2–3 |
| 3 | 12 шт. | 41 000 | 492 000 | 2–3 |
| 4 | 10 шт. | 45 500 | 455 000 | 2–3 |
| 5 | 6 шт. | 98 000 | 588 000 | 2–3 |
| 6 | 14 шт. | 26 500 | 371 000 | 2–3 |
| 7 | 8 шт. | 19 000 | 152 000 | 2–3 |
| 8 | 10 шт. | 487 000 | 4 870 000 | 5–7 |
| 9 | 2 шт. | 862 100 | 1 724 200 | 5–7 |
| 10 | 4 шт. | — | — | being matched |
| **Total 1–9** | | | **13 178 600** = 131 786 ₽ | |

For the `matching` scenario (items 1–6 matched) the preliminary sum is 6 432 400 kop. = 64 324 ₽.

## Invariants (each one is tested)

1. `lineTotalKopecks === unitPriceKopecks * quantity` for every matched item.
2. Sum of matched `lineTotalKopecks` = `totalKopecks` = 13 178 600.
3. Number of matched items = `processedCount`; all items = `totalCount`.
4. A `pending` item has `null` price, sum, supplier product and lead time; the UI shows «Подбираем товар», never a
   number.
5. Scenarios change statuses only (stage, payment, item `status`), never numbers or names.
6. Unknown `?state=` → default state `invoiced`.

## Money

- Always integer kopecks (`number`, within the safe-integer range). Sums are `reduce` over kopecks.
- Output only through `formatMoney(kopecks)` in `src/domain/money.ts`:
  `Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 0,
  maximumFractionDigits: 2 })` → `131 786 ₽` with non-breaking spaces (`Intl` emits U+00A0 or U+202F — normalise
  spaces in test assertions).
- Kopecks are shown only when non-zero (all training prices are whole roubles).

## Lead times

- Data string: `"2-3 рабочих дня после оплаты"`. On output the range hyphen becomes an en dash:
  «2–3 рабочих дня после оплаты». Words are not changed.
- Order lead time is the longest across matched items: «5–7 рабочих дней после оплаты» (items 8 and 9). The UI says
  it is the maximum and where it comes from.
- After payment (`assembling`) the lead time stays "after payment"; no dates are computed — the payment date is not in
  the data.

## Statuses (summary)

Processing: `received → matching → invoiced → assembling → shipped` (+ `cancelled` in the model only).
Payment: `not_invoiced → awaiting → paid`. `invoiced → assembling` requires `paid`.
Item: `matched` / `pending`. Item 10 stays `pending` in every demo state: it has no price and none may be invented.

## Don't

- Compute totals in floating-point roubles or round anything.
- Show «0 ₽», «NaN ₽», «null» or an empty cell for an item being matched.
- Add VAT: the PDF states no separate VAT is charged.
- Invent dates, phone numbers, manager contacts or real bank details.
