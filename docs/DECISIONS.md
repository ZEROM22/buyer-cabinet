# Decisions

Each entry says what was decided, why, and what was not chosen.

## 1. Vite, React and TypeScript, no server rendering

One page with static data. A Vite build is a set of static files that any host can serve over HTTPS. Next.js was
not chosen: there is nothing to render on a server and no routing.

## 2. CSS Modules and CSS variables, no UI kit

All colours and sizes are variables in one file, and each component has its own CSS module. This gives full control
over the look and adds no dependencies. Tailwind with shadcn/ui was not chosen because the result looks like every
other site built with it.

## 3. Money in whole kopecks

The data is already in kopecks. Decimal roubles in JavaScript lead to rounding errors, so the code adds whole
numbers and divides by 100 only when printing.

## 4. Processing and payment are two tracks

See [STATUSES.md](STATUSES.md). One combined chain breaks on a partial invoice (9 of 10 items), and the sample order
is exactly that.

## 5. Demo states in the URL, with a strip above the page

Each state has its own link and can be shared. The strip looks different from the page, so nobody takes it for part
of the product. A switcher without links was not chosen because a state could not be shared.

## 6. The invoice is a static PDF with a download link

The button is a plain `<a href download>`, so it works without JavaScript. iOS Safari may open the PDF in its viewer
instead, where it can still be saved.

## 7. GitHub Pages

Code and demo live in one place. Every push deploys, and HTTPS is free. Free app hosting tiers fall asleep and wake
slowly, so they were not chosen.

## 8. No made-up data

The data has no stage dates, manager contacts or online payment. The page does not invent them: there are no fake
dates, phone numbers or a "Pay online" button.

## 9. The first block's heading is the answer

The heading says what to do («Оплатите счёт № DEMO-853933») or what is happening («Идёт подбор товаров»). A label
such as "What we need from you" above it would add a line and say nothing new.

## 10. The buyer's wording is shown under the matched product

The supplier often names a product differently from the buyer. Each item shows the product first and «В заявке: …»
under it in small grey text. Column headers such as "You asked / We offer" were not chosen because they read like
chat. «В заявке» is the term used in procurement. An earlier version put the wording on top with a connecting line;
it pushed the product name off the baseline of the other columns.

## 11. A table and a separate card list

From 960 px the items are a real table, and below that they are a list of cards. Both are rendered, and CSS shows
one. At 768 px the six-column table left the name column too narrow to read.

## 12. Few dependencies

- **Runtime:** React, React DOM and the Golos Text font.
- **Icons:** the page needs three, so they are inline SVG paths copied from Lucide instead of a package.
- **Tests:** axe-core is the one dependency added only for tests, because it catches accessibility issues that are
  easy to miss by eye.

## 13. Browser tests run against the live site

After each deploy, CI runs the same Playwright tests against the published URL. This checks the real host: the page
opens without sign-in, and the PDF downloads.

## 14. Golos Text, a dark header and one accent colour

Golos Text has good Cyrillic, the «₽» sign and digits of equal width. The accent is the orange of outdoor sewer
pipes, and only the pay button and the pay block use it. The first orange, `#D4561C`, failed the contrast check
with white text (4.08:1), so it was darkened to `#C24E18`. Details are in [DESIGN.md](DESIGN.md).

## 15. Items left out of the sum are listed by number, not by name

A sentence such as «Позиция 10 (Тройник…) ещё в подборе, её выставим отдельным счётом» works for one item and breaks
for fifty. The sum shows one line built from the data: «Без учёта позиций в подборе: № 10», ranges for runs, and a
count for long lists. A filter above the items shows exactly which ones they are.

## 16. Impersonal, neutral text

Text describes the order, not the supplier's team: «Сборка начнётся после оплаты», «Счёт придёт на …», not
«Сборку начнём», «Пришлём». It reads the same whoever is behind the order, as in a real portal. The section with the
company details is «Покупатель», the term on Russian invoices, not «Плательщик».

## 17. The demo strip stays on top

The strip is sticky, so states can be switched from anywhere on the page. On phones it is one low row with a native
list of states: a row of five links would scroll sideways and hide most of them.

The switch «Данные: Файл | API» on the right links each version to the other one in the same state. The other
version's address comes from `VITE_OTHER_VERSION_URL` at build time; without it the strip only names the source.
