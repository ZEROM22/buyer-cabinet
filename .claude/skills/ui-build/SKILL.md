---
name: ui-build
description: Rules for building the cabinet's components — tokens, semantics, states, accessibility, responsive layout (items table → cards on a phone), long names, motion. Use for any change in src/components, src/features or styles, and before saying the UI is done.
---

# Building the UI

Direction and tokens: `docs/DESIGN.md` (skill `design-direction`). This skill covers implementation.

## Tokens and styles

- Colours, font sizes, spacing, radii and shadows come only from variables in `src/styles/tokens.css`. A new colour
  is a new token named by role (`--text-muted`, not `--grey-2`).
- A CSS Module next to each component. Global CSS is only `tokens.css` and `base.css` (reset, font, focus,
  selection).
- Logical properties (`margin-inline`, `padding-block`); `min-width: 0` on flex and grid children holding text.
- Radii: an inner radius never exceeds the outer one. Depth is either a border or a shadow, not both.

## Semantics and accessibility

- An action is `<button type="button">`; navigation and downloads are `<a href>`. The invoice button is an
  `<a href download>` styled as a button. No `<div onClick>`.
- One `<h1>` (the request number), then `h2` per section, no skipped levels. A "skip to content" link at the top.
- Items on desktop are a real `<table>` with a `<caption>` (may be visually hidden) and `<th scope>`; numbers are
  right-aligned.
- The stepper is an `<ol>`; the current step has `aria-current="step"`; each step's state is also given as text for
  screen readers ("пройден", "сейчас", "впереди").
- Status is never conveyed by colour alone: always text and an icon. Decorative icons are `aria-hidden`; a button
  without text has an `aria-label`.
- A visible focus ring (`:focus-visible`) that nothing covers. `outline: none` without a replacement is forbidden.
- Text contrast ≥ 4.5:1; hover, active and focus increase contrast, never reduce it.
- `prefers-reduced-motion` disables animation.

## States of every block

Default, hover (only under `@media (hover: hover) and (pointer: fine)`), focus, pressed. For data: long content,
item being matched, no invoice yet, paid. Never a bare "Нет данных": always say what will appear here and when.

## Items table → cards

- Desktop (≥ 768 px): columns "№", "Вы просили → Мы предлагаем", "Кол-во", "Цена", "Сумма", "Отгрузка". The name
  column takes the free width; numeric columns size to content; `white-space: nowrap` only on numbers.
- Phone (< 768 px): each row is a card, in order: "Вы просили" (muted) → "Предлагаем" + SKU → "8 шт. × 2 038 ₽" →
  "Сумма 16 304 ₽" (larger) → lead time. Value labels are visible (there is no table header on a phone).
- Item being matched: same place and order; instead of supplier product, price and sum — "Подбираем товар" with a
  clock icon and the note "Не входит в итог и счёт". Never "0 ₽", a bare "—" or red.
- Long names **wrap in full**: no `text-overflow: ellipsis` or `line-clamp` on product names; `overflow-wrap: anywhere`
  as a safety net for long tokens like "DN110×3,2".
- Numbers and units joined with a non-breaking space: `8 шт.`, `131 786 ₽`.

## Phone

- Check 320, 375 and 768 px. No horizontal scroll at 320 px.
- Touch targets ≥ 44×44 px on touch screens, ≥ 24×24 px on desktop. `touch-action: manipulation`.
- `dvh` instead of `vh`; bottom-pinned elements get `padding-bottom: env(safe-area-inset-bottom)`.
- Never disable zoom (`user-scalable=no` is forbidden).

## Motion

Only `transform` and `opacity`, 120–200 ms, `ease-out`. `transition: all` and animating `width`, `height`, `top`,
`left` are forbidden. No section entrance animations on load. Animate only to show what changed (switching the demo
state, expanding).

## Performance and details

- No new dependency without a reason (reason → `docs/DECISIONS.md`).
- Font self-hosted via `@fontsource`, `font-display: swap`, only the needed weights and the Cyrillic subset.
- `<title>` = "Заявка № 853933 — <stage>", `<html lang="ru">`, `<meta name="theme-color">` matching the header.
- Ellipsis is the single character "…"; quotes are «guillemets».

## Before "done"

`npm run lint`, `npm test`, `npm run build`; then the browser (skill `verify-ui`): 375 and 1440 px, every `?state=`,
Tab and Enter to the invoice button and the switcher, screenshots compared with `docs/DESIGN.md`.

Sources (paraphrased and condensed): vercel-labs/web-interface-guidelines (MIT); pbakaus/impeccable —
reference/harden.md, adapt.md (Apache-2.0); the "Must" section of the owner's own ui-design skill.
