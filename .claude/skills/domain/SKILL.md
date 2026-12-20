---
name: domain
description: Order rules, covering statuses and transitions, demo states, money in kopecks, the sum and its note, and the unmatched item. Use when changing src/data or src/domain, or anything that shows statuses, prices or sums.
---

# Order domain

Statuses and their reasons are in `docs/STATUSES.md`. This skill has the rules the code must keep.

## Data

- `order.json` is the only source of names, quantities, prices, shipping times and buyer details. Nothing is made up
  or rounded.
- `parseOrder` checks the file. If you add a field, check it there too.
- A demo state (`data/scenarios.ts`) changes statuses only: stage, payment, which items are matched and whether the
  invoice exists. Prices and names never change. A test checks this.

## Money

- Whole kopecks everywhere. Divide by 100 only in `formatMoney`.
- Format only with `formatMoney` and `formatQuantity`. They use non-breaking spaces, so «₽» and «шт.» stay on the
  line with their number.
- The sum covers matched items. For the sample order it is 13 178 600 kopecks (131 786 ₽), the same as the PDF. A
  test pins this number.

## The unmatched item

- Never `0 ₽`, `NaN`, an empty cell or red.
- In place of the product: «Идёт подбор товара» with a clock icon.
- In place of the price: «Не входит в счёт» after invoicing, «Цена уточняется» before.
- The line under the sum lists the items left out with `formatItemIds`: «№ 10», «№ 2, 5, 7–10», or a count for
  long lists. Never name one item in a sentence: the text must work for any order.

## Statuses

- Two tracks, stage and payment. Do not merge them into one chain.
- `invoiced → assembling` only when payment is `paid`.
- The next step (`getNextStep`) is the first block on the page. Only `needsPayment` uses the accent colour.

## Tests

Every rule above has a test in `src/domain/*.test.ts` or `src/data/*.test.ts`. Change a rule, change its test.
