# Design: direction and tokens

Status: **implemented (stage 3)**; the plan was reviewed in stage 2. Produced with the `design-direction` process: draft → check against the brief and
templated defaults → revision (below, "Review"). Token values are implemented in `src/styles/tokens.css`; the
screenshot check after the page is built (stage 3) may still adjust them — changes go to `docs/DECISIONS.md`.

## What the product is and who reads it

- **Reader**: a procurement specialist or site foreman at an installation company that ordered outdoor sewer parts
  (PVC pipes, bends, tees). Checks on a phone on site and on a desktop in the office, where the invoice goes to
  accounting.
- **Main job of the screen**: find out whether action is needed, verify that what was matched is what was asked for,
  see the sum, download the invoice.
- **Screen type**: a working screen (Operate), not a landing page. It must read as a good order cabinet of its
  category: a clear grid, dense but readable tables, standard controls. Character comes only from type, palette,
  density and one signature move.

## Signature move: the pipe elbow

**"Вы просили → Мы предлагаем" joined by an elbow.** The company's work is matching, so every item shows the pair: the
buyer's requested item (muted, small) on top, the supplier product with SKU (main text) below. A thin connector runs
down from the request and bends right into the offer — a rounded ┗ drawn with one CSS pseudo-element (left + bottom
border, bottom-left radius). It reads as "this became that" and is, literally, a pipe bend. It is a connector between
two lines of text, not a coloured stripe on the side of a box.

For an item still being matched, the connector is drawn in the lighter `--line` colour and the offer line says
«Подбираем товар» with a clock icon (a dashed stub was tried in the specimen and read as a rendering glitch).

Its continuation is the **10-segment matching bar** in the stepper: one segment per item, matched ones filled, pending
ones hatched. It is data, not ornament: "9 of 10" reads in a second, and the hatching is the same pattern used for
pending rows.

## Palette

| Token | Value | Role |
|---|---|---|
| `--ink` | `#17252E` | Main text, the header band, matched segments (blue graphite, like the print on a pipe) |
| `--ground` | `#F2F4F5` | Page background — cool light grey, the colour of grey indoor PVC drainage |
| `--surface` | `#FFFFFF` | Panels |
| `--line` | `#D5DCE1` | Dividers and panel borders (decorative, no contrast requirement) |
| `--accent` | `#C24E18` | Outdoor sewer pipe orange. **Only** the primary button and the "action needed" block. White on it: 4.78:1 |
| `--done` | `#2B7349` | Completed steps, «Оплачено». 5.75:1 on white |

Supporting tokens (all pairs verified, see "Contrast"):

| Token | Value | Use |
|---|---|---|
| `--text-muted` | `#5A6872` | Secondary text, «Вы просили», labels |
| `--accent-hover` | `#A84213` | Primary button hover/active |
| `--accent-tint` / `--accent-ink` / `--accent-border` | `#FDF4EF` / `#9C3A0E` / `#EFC2AB` | "Action needed" block fill / its secondary text / its border |
| `--done-tint` / `--done-ink` | `#E5F1E9` / `#225C3A` | «Оплачено» badge |
| `--pending-tint` | `#ECEFF1` | Pending badge and hatching |
| `--header-muted` | `#A7B6BF` | Secondary text on the ink header |
| `--link` | `#1F5C96` | Text links |
| `--focus` / `--focus-on-ink` | `#1F6FD1` / `#6FA8F0` | Focus ring on light / on the header |

The item being matched is **not** a warning colour: it is a normal process. Neutral muted text, a clock icon, hatching.
State is never colour-only: there is always text and an icon.

## Type

**Golos Text** (self-hosted via `@fontsource/golos-text`, weights 400 and 600). Checked: Cyrillic subset, «₽» (in the
latin-ext subset), and the OpenType `tnum` feature in the digits subset — amounts align with
`font-variant-numeric: tabular-nums`.

| Token | Size / line height | Use |
|---|---|---|
| `--text-s` | 14 / 20 | Labels, meta, «Вы просили», captions |
| `--text-m` | 16 / 24 | Body, table cells, product names |
| `--text-l` | 20 / 28 | Section headings, the action title, line sums on phone cards |
| `--text-xl` | 28 / 34 (24 / 30 below 768 px) | The order number (h1) and the total amount |

Two weights: 400 and 600. No monospace; SKUs use the main face with `tnum`.

## Space, shape, depth

- Spacing scale on a 4 px base: 4, 8, 12, 16, 24, 32, 48.
- Radii: 10 px panels, 8 px buttons, full pill for badges. Inner radius never exceeds the outer one.
- **No shadows.** Panels are separated from the ground by a 1 px `--line` border; depth comes from the ink header and
  the tinted action block only.
- Content width up to 1120 px. At ≥ 1024 px the top part is a two-column grid `1fr 340px` (24 px gap); the items
  panel spans the full width below it.

## Layout

Desktop (≥ 1024 px):

```
┌──────────────────────────── ink header band ─────────────────────────────┐
│ Заявка № 853933                                   [Счёт выставлен]        │
│ ООО Учебный покупатель                            [Ожидает оплаты]        │
└──────────────────────────────────────────────────────────────────────────┘
┌──────────────── main column ──────────────┐ ┌──── aside ────────────────┐
│ ┌ action block (accent tint, full border) ┐│ │ Итого по счёту:           │
│ │ Оплатите счёт DEMO-853933               ││ │ 9 из 10 позиций           │
│ │ Сумма к оплате — 131 786 ₽ …            ││ │ 131 786 ₽                 │
│ │ [Скачать счёт (PDF)]   ← primary        ││ │ caption about item 10     │
│ │ Ещё в подборе: позиция 10 …             ││ │ Оплата: Ожидает оплаты    │
│ └─────────────────────────────────────────┘│ │ [Счёт PDF]  ← secondary   │
│ Ход заявки                                 │ ├───────────────────────────┤
│ ✓ Получена ─ ✓ Подбор ─ ● Счёт ─ ○ ─ ○     │ │ Плательщик: ИНН, КПП, …   │
│ Подобрано 9 из 10  ▮▮▮▮▮▮▮▮▮▨              │ │ Учебные данные …          │
└────────────────────────────────────────────┘ └───────────────────────────┘
┌──────────────────────────── items (full width) ──────────────────────────┐
│ № │ Вы просили ┗ Мы предлагаем        │ Кол-во │ Цена │ Сумма │ Отгрузка │
│   …                                                                      │
│                                  Итого по счёту, 9 из 10:      131 786 ₽ │
└──────────────────────────────────────────────────────────────────────────┘
```

Phone (< 768 px), one column ordered by importance: header → action block with a full-width invoice button → total →
stepper (vertical) → item cards (labelled: «8 шт. × 2 038 ₽», sum on the right, lead time) → payer. The bottom-pinned
"131 786 ₽ · Скачать счёт" bar was not needed: on a phone the action block with the invoice button is the first thing
under the header, and the total follows right after it.

Tablet (768–959 px) keeps one column and item cards: at 768 px the six-column table left the product name ~260 px and
wrapped every name onto four lines (stage 3 screenshot). The table starts at 960 px.

## Principles of this screen

1. Action first, then status, then details.
2. Long product names wrap in full: no ellipsis; `overflow-wrap: anywhere` as a last resort.
3. Numbers right-aligned, `tabular-nums`, «₽» attached with a non-breaking space.
4. Training data is labelled calmly: one quiet note by the payer details and by the invoice.
5. One primary (accent) button on screen. While payment is awaited it sits in the action block; the totals panel
   always offers the same download as a secondary (outlined) button, so the invoice stays reachable in every state.

## Review against templated defaults

| Draft choice | Concern | Decision |
|---|---|---|
| Accent `#D4561C` | Contrast check: white on it is **4.08:1**, below 4.5 (the draft's "≈ 5.2" was wrong) | Darkened to `#C24E18` (4.78:1) |
| White rounded panels everywhere | The "SaaS card kit" tell: identical cards with the same soft shadow | No shadows at all; 1 px borders; only two panel types (content panel, tinted action block); the table is never a card inside a card |
| "Action needed" marked by a left stripe | Side-stripe ban | Full tint fill + full 1 px border + icon |
| Section labels above headings | Eyebrow tell | Plain sentence-case `h2` headings, no labels above them |
| Request/offer connector | Could read as a side stripe | It is an elbow connector between two text lines, not a border on a box; drawn at 1.5 px in `--line`-strong grey |
| Grey screen + one accent | "Category default without the polish" | The shell commits to the ink header band; the accent appears only where the buyer must act, so its presence itself carries meaning |
| Big total number | Hero-metric template | The total is the screen's main figure, but always captioned with what it includes; no supporting stat tiles |
| Hatching for pending | Decorative stripes ban | Hatching encodes a state (not matched yet), used in exactly two places with the same meaning |

With the name hidden, the plan reads as a B2B order cabinet: header with the order number, a task block, a process
stepper, an items table and a totals aside.

## Specimen review (screenshots at 1440 and 375 px)

A throwaway specimen page with the real tokens and content was rendered before building components. Findings and
decisions carried into stage 3:

| Finding | Decision |
|---|---|
| Six table columns in the ~620 px main column squeeze supplier names into 3–4 lines | Items panel spans the full content width below the top grid; the aside is no longer sticky |
| Step titles («Заявка получена», «Подбор товаров») wrap in five columns and misalign | Short titles: Получена, Подбор, Счёт, Сборка, Отгрузка (the section heading «Ход заявки» gives context) |
| Two identical orange buttons visible at once | One primary button (action block); the totals panel uses a secondary outlined button |
| «ООО Учебный покупатель · учебные данные» in the header — a "·" meta string | Header shows the payer name only; the training-data note lives in the payer panel and next to the invoice |
| The peach action fill (`#FCEEE6`) is heavy over a large area | Lighter tint `#FDF4EF` (accent-ink on it 6.40:1) |
| Dashed elbow for the pending item reads as a glitch | Solid elbow in `--line`; state carried by icon and text |
| Phone cards without labels lose the meaning of «8 шт. / 2 038 ₽ / 16 304 ₽» | Cards get a labelled line «8 шт. × 2 038 ₽» and the line sum aligned right |

## Contrast (WCAG 2, verified 2026-12-20)

| Pair | Ratio |
|---|---|
| ink on surface / on ground | 15.67 / 14.20 |
| text-muted on surface / ground / pending-tint | 5.74 / 5.20 / 4.97 |
| white on accent / accent-hover | 4.78 / 6.08 |
| accent-ink on accent-tint | 6.40 |
| done on surface; done-ink on done-tint | 5.75; 6.80 |
| white / header-muted on ink | 15.67 / 7.52 |
| link on surface | 6.93 |
| focus on surface / focus-on-ink on ink (≥ 3 needed) | 4.94 / 6.37 |
