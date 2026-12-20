---
name: ui-text
description: How to write the Russian text on the page, including statuses, the next step, labels and notes about the sum and the unmatched item. Use for any change to text the user sees, and before calling it done.
---

# UI text (Russian)

The reader is a buyer or an accountant at the buying company. They read quickly, often on a phone, and do not know
the supplier's systems. The tone is that of a real supplier's portal: neutral, official and short. Address the reader
as «вы» only when they must act («Оплатите счёт»); otherwise describe the order.

## Words

One thing, one word, everywhere:

| Use | Not |
|---|---|
| заявка (before payment), заказ (after), also in the page heading | ордер, запрос |
| позиция | строка, SKU |
| В заявке: … (the buyer's wording) | Вы просили, исходная номенклатура |
| подбор, в подборе, Идёт подбор товара | не обработано, ошибка, нет в наличии |
| Покупатель (company details) | Плательщик, Клиент |
| счёт | инвойс |
| сумма счёта | итог, total |
| срок отгрузки | ETA |
| арт. | SKU |

Status labels match `src/domain/status.ts` exactly. A button and any text that mentions it use the same words:
«Скачать счёт (PDF)».

## Rules

1. **Point first.** Say what to do or what happened, then the details.
2. **Short.** Remove every word that does not change the meaning. Write one idea per sentence, under 20 words.
3. **Concrete.** Use numbers and the invoice number: «№ 7–10», «9 из 10 позиций», not «некоторые позиции».
4. **Impersonal, about the order:** «Сборка начнётся после оплаты», «Счёт придёт на …», not «Сборку начнём»,
   «Пришлём».
5. **Built from data, for any order.** Never write a sentence for one item or one order. Lists of items must stay
   short for 1 item and for 50: numbers with ranges, then a count.
6. **Invent nothing.** Shipping times, dates and contacts come only from the data.
7. **No notes about demo or sample data** on the page. The README says it.

## By kind

- **Button:** a verb and an object, up to three words.
- **Heading of the next step:** the answer itself. «Оплатите счёт № …» when the buyer must act, and what is
  happening otherwise («Идёт подбор товаров»).
- **Line under the sum:** which items it leaves out: «Без учёта позиций в подборе: № 10».
- **Empty state:** when it will appear: «Счёт появится после подбора товаров.», not «Нет данных».

## Remove

- Officialese: «является», «осуществляется», «данный», «в случае если» (→ «если»), «необходимо» (→ «нужно»),
  «произвести оплату» (→ «оплатить»), «в настоящее время» (→ «сейчас»).
- «Пожалуйста», «к сожалению», «успешно», exclamation marks, emoji.
- Signs of machine text: triplets for rhythm, «не просто X, а Y», «важно отметить», a trailing «…, обеспечивая …»,
  praise words («удобный», «прозрачный»), synonyms for variety.

## Typography

- Use «ёлочки» quotes and the letter ё.
- Use one dash per sentence at most.
- Write numbers as digits.
- Put a non-breaking space between a number and its unit (`8 шт.`, `131 786 ₽`) and after «№».
- Plurals go through `domain/plural.ts`: 1 позиция, 2 позиции, 5 позиций.

Based on the site-text writing guide from the author's other project. Its ideas come from MohamedAbdallah-14/unslop
and jalaalrd/anti-ai-slop-writing (MIT).
