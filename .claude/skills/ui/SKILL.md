---
name: ui
description: Look and build of the page. Covers tokens, layout, components, states, accessibility, phone layout and the patterns to avoid. Use for any change in src/components, src/features or src/styles, and before calling UI work done.
---

# UI

Read `docs/DESIGN.md` first. It holds the palette, type, layout and the reasons behind them.

## Rules

- **Tokens only.** Colours, sizes, spacing and radii come from `src/styles/tokens.css`. A new colour is a new token,
  named by its role (`--text-muted`, not `--grey-2`).
- **A CSS module next to each component.** Global CSS is only `tokens.css` and `base.css`.
- **Semantics.** Navigation and downloads are `<a href>`, actions are `<button>`. A section is
  `<section aria-labelledby>` (use `Panel`). Items are a real `<table>` with `th scope`.
- **State is never colour alone.** A badge has text, and the current step also has a marker and hidden text.
- **One main button per screen.** The accent colour is only for that button and the pay block.
- **Hover only for real pointers:** `@media (hover: hover) and (pointer: fine)`.
- **Focus:** a visible `:focus-visible` ring on every link and button.
- **Motion:** only colour transitions of about 160 ms; `prefers-reduced-motion` turns them off.

## Phone

- No sideways scroll at 320 px.
- Long product names wrap and are never cut with an ellipsis.
- Touch targets are at least 44 px high (`--control-height`).
- Below 960 px items are cards, and from 960 px they are a table. Check both.

## Avoid

- Shadows on cards, cards inside cards, every block looking the same.
- A thick coloured stripe on one side of a block.
- Small uppercase labels above headings.
- Gradients, glow, glass, emoji as icons, decorative icons.
- Fake data: dates, contacts or numbers that are not in `order.json`.
- Empty states that only say "no data". Say what will appear and when.

## Icons

Only `components/Icon`. It holds three inline SVG paths from Lucide (ISC license). To add one, copy its path from
lucide.dev into `PATHS`. Do not add an icon package.

## Before "done"

Check the page in a browser at 375 and 1440 px in all five states (`?state=`), then once with the keyboard: Tab,
Enter, the skip link. Then run `npm run test:e2e`.
