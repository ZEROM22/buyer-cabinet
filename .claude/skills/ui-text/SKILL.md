---
name: ui-text
description: How to write the Russian text on the page, including statuses, the next step, labels and notes about the sum and the unmatched item. Use for any change to text the user sees, and before calling it done.
---

# UI text (Russian)

The reader is a buyer or an accountant at the buying company. They read quickly, often on a phone, and do not know
the supplier's systems. The tone is that of a real supplier's portal: polite, official and short. Address the reader
as «вы».

## Words

One thing, one word, everywhere:

| Use | Not |
|---|---|
| заявка (before payment), заказ (after) | ордер, запрос |
| позиция | строка, SKU |
| В заявке: … (the buyer's wording) | Вы просили, исходная номенклатура |
| подбор, в подборе, Подбираем товар | не обработано, ошибка, нет в наличии |
| счёт | инвойс |
| сумма счёта | итог, total |
| срок отгрузки | ETA |
| арт. | SKU |

Status labels match `src/domain/status.ts` exactly. A button and any text that mentions it use the same words:
«Скачать счёт (PDF)».

## Rules

1. **Point first.** Say what to do or what happened, then the details.
2. **Short.** Remove every word that does not change the meaning. Write one idea per sentence, under 20 words.
3. **Concrete.** Use numbers, the invoice number and the item: «Позиция 10 (Тройник DN160/110 45°, 4 шт.)», not
   «некоторые позиции».
4. **Active voice, the supplier acts:** «Выставим отдельным счётом», not «будет выставлен».
5. **Invent nothing.** Shipping times, dates and contacts come only from the data.
6. **Plain uncertainty.** «Общая сумма заявки может вырасти», without «как правило» or «возможно, в некоторых
   случаях».

## By kind

- **Button:** a verb and an object, up to three words.
- **Heading of the next step:** the answer itself. «Оплатите счёт № …» when the buyer must act, and what the
  supplier is doing otherwise («Подбираем товары»).
- **Note under the sum:** what is in it, what is not and why.
- **Empty state:** when it will appear: «Счёт появится после подбора товаров.», not «Нет данных».
- **Sample data note:** one quiet sentence: «Демонстрационный счёт, не для оплаты.»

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
