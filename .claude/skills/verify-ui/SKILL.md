---
name: verify-ui
description: Verifying the cabinet — Vitest unit tests, Playwright e2e (PDF download, demo states, 320–1440 widths, keyboard) and a manual pass in the built-in browser with screenshots. Use after any UI or data change and before publishing.
---

# Verification

## Order

1. `npm run lint` → `npm test` → `npm run build` — fast checks.
2. `npm run test:e2e` — Playwright builds and serves `dist/` itself (`webServer` in `playwright.config.ts`), projects
   `desktop` and `mobile`.
3. Eyes-on check in the built-in browser: `npm run dev`, then `preview_start` / `navigate` to
   `http://localhost:5173/buyer-cabinet/?state=…`, `resize_window` mobile / desktop, screenshots. Reset to
   `preset: desktop` afterwards.

## Reconnaissance before action

Wait for the page to be ready (in Playwright — `await expect(locator).toBeVisible()`, never `waitForTimeout`), look at
a screenshot or the accessibility tree, and only then write selectors. Select by role and text
(`getByRole('link', { name: 'Скачать счёт (PDF)' })`), not by CSS Module classes — they are hashed.

## Required e2e checks

```ts
// e2e/order.spec.ts — sketch
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

const STATES = ['received', 'matching', 'invoiced', 'assembling', 'shipped'];

test('invoice downloads as a PDF', async ({ page }) => {
  await page.goto('./');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: /Скачать счёт/ }).first().click(),
  ]);
  expect(readFileSync((await download.path())!).subarray(0, 4).toString()).toBe('%PDF');
});

for (const state of STATES) {
  test(`state ${state} opens by link`, async ({ page }) => {
    await page.goto(`./?state=${state}`);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('853933');
  });
}

for (const width of [320, 375, 768, 1440]) {
  test(`no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
```

Also:

- the total «131 786 ₽» is visible in `invoiced`; item 10's row has no «0 ₽» or «NaN»;
- Tab from the top of the page reaches the invoice button and the state switcher, with a visible focus ring;
- in `received` and `matching` there is no invoice button, and the page says when the invoice will appear.

`baseURL` in the Playwright config ends with `/` and includes the `base` (`/buyer-cabinet/`), so `./` works both
locally and against the live site: `$env:BASE_URL='https://…/'; npm run test:e2e`.

## Manual checklist

- [ ] 375 and 1440 px in all 5 states: the "action → status → sum → items" hierarchy reads.
- [ ] Long names (items 1, 2, 6) wrap, are not truncated and do not break columns.
- [ ] Item 10 looks neither free nor broken.
- [ ] Numbers right-aligned, thousands separated by spaces, «₽» never detached from the number.
- [ ] Console free of errors and warnings; no 404s in the network tab (fonts, PDF).
- [ ] 200 % zoom: nothing overlaps.

## Against the live site

After a deploy, run the same e2e with the live `BASE_URL` and open the link in a window without being signed in.

Idea source: anthropics/skills — webapp-testing (Apache-2.0): reconnaissance before action, waiting for the page
before inspecting the DOM, descriptive selectors. Ported from Python to `@playwright/test` to keep one toolchain.
