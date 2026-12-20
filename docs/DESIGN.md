# Design: direction and tokens (draft)

Status: **draft for the first pass**. Following the `design-direction` skill: plan first, check it against the brief
and against templated defaults, then build. Final token values live in `src/styles/tokens.css`; deviations from this
file are recorded in `docs/DECISIONS.md`.

## What the product is and who reads it

- **Reader**: a procurement specialist or site foreman at an installation company that ordered outdoor sewer parts
  (PVC pipes, bends, tees). Checks on a phone on site and on a desktop in the office, where the invoice goes to
  accounting.
- **Main job of the screen**: find out whether action is needed, verify that what was matched is what was asked for,
  see the sum, download the invoice.
- **Screen type**: a working screen (Operate), not a landing page. It must read as a good order cabinet of its
  category: a clear grid, dense but readable tables, standard controls. Character comes only from type, palette,
  density and one signature move.

## Signature move

**The match: "Вы просили → Мы предлагаем" (You asked for → We offer).** The company's work is matching, so every row
shows the pair: the buyer's requested item, muted, on top; the supplier product with SKU as the main text below. A
thin bracket line on the left ties the pair together — the same idea as a pipe bend, without illustration.

Its continuation is a **10-segment matching bar** in the progress block: one segment per item, matched ones filled,
the item being matched hatched. It is data, not ornament: "9 of 10" reads in a second.

## Palette (4–6 base colours)

| Token | Value | Role |
|---|---|---|
| `--ink` | `#17252E` | Main text and the dark header (blue graphite, like the print on a pipe) |
| `--ground` | `#F2F4F5` | Page background — cool light grey, the colour of grey indoor PVC drainage |
| `--surface` | `#FFFFFF` | Panels |
| `--line` | `#D5DCE1` | Dividers and borders |
| `--accent` | `#D4561C` | The orange of outdoor sewer pipe. **Only** for the primary button and the "action needed" block. White text on it ≈ 5.2:1 |
| `--done` | `#2E7A4F` | Completed stage, "Оплачено" |

The item being matched is **not** coloured as a warning: it is a normal process, not a problem. It gets neutral muted
text, a clock icon and a hatched segment. State is never conveyed by colour alone: there is always text and an icon.

## Type

One family with good Cyrillic and tabular figures, self-hosted (`@fontsource`). Candidates in order: **Golos Text**,
Onest, Inter. Verify `tnum` support during implementation: amounts in a column align with
`font-variant-numeric: tabular-nums`. Scale: 4 sizes (13 / 15 / 18 / 28 px) and 2 weights (400 / 600). No monospace;
SKUs use the main face with `tnum`.

## Layout

Desktop (≥ 1024 px), content up to ~1120 px, left-aligned:

```
┌───────────────────────────── dark header ───────────────────────────────┐
│ Заявка № 853933        [Счёт выставлен]  [Ожидает оплаты]                 │
│ ООО Учебный покупатель · training data                                    │
└──────────────────────────────────────────────────────────────────────────┘
┌──────────────── main column ──────────────┐ ┌──── aside (sticky) ───────┐
│ What we need: pay invoice DEMO-…          │ │ Total for 9 of 10 items   │
│   131 786 ₽ · [Скачать счёт (PDF)]        │ │ 131 786 ₽                 │
│   Item 10 still being matched — separate… │ │ excl. item 10 (matching)  │
├───────────────────────────────────────────┤ │ Payment: awaiting         │
│ Received ✓ ─ Matching ✓ ─ Invoice ● ─ …   │ │ [Скачать счёт (PDF)]      │
│ Matched 9 of 10  ▮▮▮▮▮▮▮▮▮▨               │ ├───────────────────────────┤
├───────────────────────────────────────────┤ │ Payer: INN, KPP,          │
│ Items                                     │ │ address, e-mail           │
│ № │ You asked → We offer │ Qty │ Price │ …│ └───────────────────────────┘
└───────────────────────────────────────────┘
```

Phone (< 768 px), one column, ordered by importance:

```
Header: request number, stage and payment badges
What we need + full-width invoice button
Total (sum, caveat, payment)
Stepper — vertical, compact
Items — cards: "Вы просили" / "Предлагаем", qty × price = sum, lead time
Payer
```

A bottom-pinned bar "131 786 ₽ · Скачать счёт" with `env(safe-area-inset-bottom)` is an option if the invoice button
scrolls out of view on a phone. Decide from screenshots.

## Principles of this screen

1. Action first, then status, then details.
2. Long product names wrap in full: no ellipsis; `overflow-wrap: anywhere` as a last resort.
3. Numbers right-aligned, `tabular-nums`, «₽» attached with a non-breaking space.
4. Training data is labelled calmly: one quiet note by the payer details and by the invoice.
5. One primary button per screen — "Скачать счёт (PDF)". On a phone it may repeat if the first one scrolls away.

## Template check (fill in during implementation)

- [ ] Palette is not a typical AI palette (cream + terracotta, black + acid, purple gradients).
- [ ] No identical cards as page structure, no cards inside cards.
- [ ] No all-caps eyebrows, "01 / 02", "→" on buttons, emoji.
- [ ] With the name hidden, the screen reads as a B2B order cabinet.
