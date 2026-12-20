---
name: testing
description: How to test, with unit and component tests in Vitest, browser tests in Playwright (states, PDF, layout, axe, keyboard) and a manual check in a browser. Use after any change, before committing and before calling work done.
---

# Testing

## Order

1. `npm run lint`, `npm test`, `npm run build`.
2. `npm run test:e2e`. Playwright builds and serves `dist/` itself, on a desktop and a phone (Pixel 7).
3. Look at the page in a browser: `npm run dev`, then open `http://localhost:5173/buyer-cabinet/?state=…` at 375
   and 1440 px.

## Writing browser tests

- Select by role and text, such as `getByRole('link', { name: 'Скачать счёт (PDF)' })`. CSS module class names are
  hashed.
- Wait with `expect(…).toBeVisible()`, never with `waitForTimeout`.
- Shared helpers are in `e2e/fixtures.ts`.
- The tests run from `./` against `baseURL`, so the same tests work locally and against the live site:
  `$env:BASE_URL='https://zerom22.github.io/buyer-cabinet/'; npx playwright test`.

## What must stay covered

- Every state opens by its link, and the demo strip marks it: a link on wide screens, the list on phones.
  Browser tests pick states with `pickState` and check them with `expectState`.
- Both download buttons save a real PDF (`%PDF-`), and the server sends `application/pdf`.
- Item 10 never shows `0 ₽`, `NaN`, `null` or an empty price.
- No sideways scroll from 320 to 1440 px.
- The block order on a phone and on a desktop, and the switch from table to cards.
- axe finds no WCAG 2.2 A/AA issues in any state.
- Keyboard: the skip link comes first, the demo strip works with Enter, and every link shows a focus ring.
- No console errors and no failed requests.

## Manual check

- The page reads in this order: action, status, sum, items.
- Long names (items 1, 2 and 6) wrap fully.
- Numbers align right, and «₽» stays next to its number.

Based on the webapp-testing ideas in anthropics/skills (Apache-2.0): look before you act, wait for the page and use
descriptive selectors.
