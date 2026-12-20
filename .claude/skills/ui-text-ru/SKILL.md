---
name: ui-text-ru
description: How to write the cabinet's Russian UI copy — statuses, "what we need from you", labels, explanations of the total and the unmatched item. Use for any change to user-facing strings and before saying the copy is done.
---

# Russian UI copy

The UI is in Russian; this skill is in English, with Russian examples. The reader is a procurement specialist or
accountant at the buying company: reads on the go, often on a phone, knows nothing about the accounting system.
Address the reader as «вы», evenly and to the point.

## Glossary (one thing — one word everywhere)

| Use | Avoid |
|---|---|
| заявка — before payment; заказ — after payment («Собираем заказ», «Заказ отгружен») | ордер, запрос; «заказ» before payment |
| позиция | строка, товар, SKU |
| «Вы просили» / «Мы предлагаем» | исходная номенклатура, аналог |
| подбираем товар, в подборе | не обработано, pending, ошибка, нет в наличии |
| счёт | инвойс |
| итог | total |
| срок отгрузки | ETA |
| артикул поставщика | SKU |

Stage and status labels match `docs/STATUSES.md` letter for letter. A button's label and any mention of it in text
are identical: «Скачать счёт (PDF)».

## Core rules

1. **Point first.** What to do or what happened, then details.
2. **Short while the meaning survives.** Long lines only where there is something to explain (the total, item 10).
3. **Concrete.** Numbers, invoice number, item name: «Позиция 10 — Тройник DN160/110 45°, 4 шт.», not
   «некоторые позиции».
4. **Someone acts**: «Мы подбираем товар», «Выставим отдельным счётом», not «будет выставлено».
5. **Invent nothing.** Lead times, dates, phone numbers, percentages — only from the data. No data — no claim.
6. **State uncertainty plainly**: «Итог может вырасти: позиция 10 ещё в подборе. Её стоимость добавится отдельным
   счётом». No «возможно», «как правило».

## By string type

- **Button** — verb + object, up to three words: «Скачать счёт (PDF)». Not «ОК», «Подробнее», «Перейти».
- **Status** — what the company is doing or the order's state: «Подбираем товары», «Счёт выставлен».
- **"What we need"** — the heading answers the question: «Оплатите счёт DEMO-853933» or «От вас ничего не нужно: мы подбираем
  товары». The second line says why and what comes next.
- **Total caption** — what is included, what is not and why, what happens next.
- **Training-data note** — one calm sentence: «Учебные данные: реквизиты вымышленные, счёт не для оплаты».

## Remove bureaucratese and machine-text tells

- «является», «осуществляется», «данный», «в случае если» → «если», «необходимо» → «нужно», «произвести оплату» →
  «оплатить», «в настоящее время» → «сейчас», «с целью» → «чтобы».
- No «пожалуйста», «к сожалению», «успешно», exclamation marks, «упс», emoji.
- Machine-text tells: triplets for rhythm; «не просто X, а Y»; «важно отметить», «стоит учесть»; a trailing
  participle clause «…, обеспечивая …»; evaluations instead of facts («удобный», «прозрачный»); synonyms for variety;
  list items all the same length and shape.

## Typography

«Guillemets», the letter ё, spaced em dash (one per sentence), «…» as a single character, numbers as digits.
Non-breaking space between a number and its unit (`8 шт.`, `131 786 ₽`), after «№», in «ИНН 0000000000». Plural
forms via `Intl.PluralRules('ru')`: 1 позиция, 2 позиции, 5 позиций, 21 позиция.

## Before "done"

Point first · no bureaucratese · one thing — one word · facts checked against `order.json` · plural forms · no
invented lead times or contacts · button and its mention match.

Sources: the owner's own site-text skill (Russian part), the writing section of anthropics/skills frontend-design
(Apache-2.0).
