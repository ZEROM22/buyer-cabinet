# Order statuses

## What the buyer wants to know

On an order page the buyer looks for answers in this order:

1. Do I need to do anything?
2. What is happening now?
3. What is done, and what comes next?
4. How much, and when will it ship?

So the page opens with the next step, then the stages, then the sum and the items.

## Two tracks

Processing and payment are separate. The supplier works on the order, and the buyer's accounting pays the invoice.
They can overlap: an invoice can be issued while one item is still being matched. One combined chain such as
"matching → payment → shipping" cannot show that, so the page has:

- **stages**: five steps that only the supplier moves forward;
- **payment**: its own badge, next to the sum and the invoice;
- **item status**: matched or still being matched.

### Stages

| Code | Badge | Step | Meaning | Who acts |
|---|---|---|---|---|
| `received` | Заявка принята | Принята | The request is in the system | supplier |
| `matching` | Подбор товаров | Подбор | Managers match items to products | supplier |
| `invoiced` | Счёт выставлен | Счёт | Prices are fixed, the invoice is ready | **buyer pays** |
| `assembling` | Сборка заказа | Сборка | Paid; goods are picked and packed | supplier |
| `shipped` | Заказ отгружен | Отгрузка | Handed to delivery | none |

Step titles are short so that five of them fit in one row. The current step is marked by its shape, by hidden text
for screen readers and by `aria-current="step"`, so colour is never the only signal.

### Payment

| Code | Badge | When |
|---|---|---|
| `not_invoiced` | Счёт не выставлен | Before the invoice |
| `awaiting` | Ожидает оплаты | The invoice is issued and not paid |
| `paid` | Оплачено | The money has arrived |

There is no "checking payment" status. The supplier only learns about a transfer when the money arrives, and an
"I have paid" button would do nothing here. Instead, the next step says that a bank transfer takes 1–3 business days.

### Items

| Code | The buyer sees |
|---|---|
| `matched` | The product, SKU, price, line total and shipping time |
| `pending` | «Идёт подбор товара», and no price |

## Transitions

```
received → matching → invoiced → assembling → shipped
                          │
        payment: awaiting → paid   (needed to go on to assembling)
```

- `matching → invoiced`: every item is matched, or the manager invoices the matched ones so the order does not wait.
  The rest get a separate invoice later. The sample order is this case: the invoice covers 9 of 10 items.
- `invoiced → assembling`: only after payment. This is the one link between the tracks.
- An item can still be matched at any stage. That is normal, not an error.

## The page heading

«Заявка № …» until the invoice is paid, «Заказ № …» after it, matching the glossary: a request becomes an order once
it is paid. The browser tab title follows: «Заказ № 853933 — Заказ отгружен».

## The next step

| State | Heading | Text |
|---|---|---|
| `received` | Заявка принята | «Счёт придёт на {email} после подбора товаров.» |
| `matching` | Идёт подбор товаров | «Счёт придёт на {email} после подбора.» |
| `invoiced`, awaiting | Оплатите счёт № {number} | The amount, «за 9 из 10 позиций» if some are left out, the bank transfer time |
| `invoiced`, paid | Оплата получена | Not a demo state: «Заказ передан в сборку.» |
| `assembling` | Идёт сборка заказа | «Срок отгрузки: …», the longest shipping time among the items |
| `shipped` | Заказ отгружен | «Заказ передан в доставку.» |

All text is built from the data. Nothing names a particular item, so it reads the same for any order.

## The sum and the unmatched item

- The sum covers matched items only: **131 786 ₽ for 9 of 10 items**.
- The line under it lists the items left out: «Без учёта позиций в подборе: № 10». Three or more numbers in a row
  become a range («№ 7–10»). More than five groups become a count («50 из 100»), so a long list never floods the
  page. «Показать» filters the item list down to those items.
- The unmatched item never shows «0 ₽», a bare dash or red. Its quantity is shown, because the buyer asked for it.
  Its price reads «Не входит в счёт» after invoicing and «Цена уточняется» before.
- Before the invoice the sum is called «Предварительная сумма», because prices are fixed only in the invoice.

## Demo states

The `?state=` link and the strip above the page switch between states. Each state is built from `order.json` by
changing statuses only. Names, quantities and prices never change.

| `?state=` | Stage | Payment | Matched | Invoice |
|---|---|---|---|---|
| `received` | received | not_invoiced | 0 of 10 | no |
| `matching` | matching | not_invoiced | 6 of 10 (items 1–6) | no |
| `invoiced` (default) | invoiced | awaiting | 9 of 10 | DEMO-853933 |
| `assembling` | assembling | paid | 9 of 10 | DEMO-853933 |
| `shipped` | shipped | paid | 9 of 10 | DEMO-853933 |

The default state shows `order.json` exactly as it is. An unknown `state` opens the default one.
