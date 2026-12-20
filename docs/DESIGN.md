# Design

## Who reads the page

A buyer at an installation company who ordered outdoor sewer parts: pipes, bends, tees. They check the order on a
phone on site and on a desktop in the office, where the invoice goes to accounting. They want to know four things:
do I need to act, is the match right, what is the sum, and where is the invoice.

This is a working screen, not a landing page. It should feel like a well-made order page: a clear grid, dense but
readable tables and standard controls. The character comes from type, colour and one signature detail.

## Signature detail: the matching bar

The stages block has a bar with one segment per item: matched ones are solid, and pending ones are hatched. It shows
progress at a glance, for 10 items or 100.

Each item shows the matched product first and the buyer's wording under it, small and grey («В заявке: …»). An item
still being matched shows «Идёт подбор товара» with a clock icon in place of the product.

## Alignment

- Table cells line up on the baseline of their first line, so numbers sit level with the product name even though
  the fonts differ in size.
- Table columns have fixed widths, so they do not move when the filter changes the rows. The sum column fits
  «999 999 999,99 ₽» in bold.
- The table header sticks under the demo strip, so a long list keeps its column names in view.
- On desktop the last panel of each column stretches, so both columns end on one line.

## Long orders

- The matching bar has a segment per item up to 30 items. Longer orders get one continuous bar: 100 segments would
  look like a barcode.
- Items left out of the sum are listed by number with ranges, and a long list becomes a count.
- Checked with a generated order of 100 items, half of them pending, with long names and sums over 100 million ₽.

## Colour

| Token | Value | Use |
|---|---|---|
| `--ink` | `#17252E` | Text, the header band, matched segments |
| `--ground` | `#F2F4F5` | Page background, the cool grey of indoor drain pipes |
| `--surface` | `#FFFFFF` | Panels |
| `--line` | `#D5DCE1` | Borders and dividers |
| `--accent` | `#C24E18` | Outdoor sewer pipe orange. Only the pay button and the pay block |
| `--done` | `#2B7349` | Done steps, «Оплачено» |
| `--text-muted` | `#5A6872` | Secondary text, the buyer's wording, labels |
| `--link` | `#1F5C96` | Links |
| `--focus` | `#1F6FD1` | Focus ring |

An item being matched is a normal state, so it gets no warning colour: grey text, a clock icon and hatching. State is
never shown by colour alone.

### Contrast (WCAG 2)

| Pair | Ratio |
|---|---|
| ink on surface / on ground | 15.67 / 14.20 |
| text-muted on surface / on ground | 5.74 / 5.20 |
| white on accent / on accent-hover | 4.78 / 6.08 |
| accent-ink on accent-tint | 6.40 |
| done-ink on done-tint | 6.80 |
| header-muted on ink | 7.52 |
| link on surface | 6.93 |
| focus on surface (3:1 needed) | 4.94 |

axe-core checks contrast again in the browser tests.

## Type

The font is Golos Text in two weights, 400 and 600. It has Cyrillic, the «₽» sign and digits of equal width
(`tnum`), so amounts line up in columns.

| Token | Size / line height | Use |
|---|---|---|
| `--text-s` | 14 / 20 | Labels, notes, the buyer's wording |
| `--text-m` | 16 / 24 | Body, table cells, product names |
| `--text-l` | 20 / 28 | Section headings, the next step, line totals on cards |
| `--text-xl` | 24 / 30, 28 / 34 from 768 px | The order number and the sum |

## Space, shape, depth

- Spacing goes in 4 px steps: 4, 8, 12, 16, 24, 48.
- Radii: 10 px for panels, 8 px for buttons, round for badges.
- **No shadows.** Panels have a 1 px border. Depth comes only from the dark header and the tinted pay block.

## Layout

```
Desktop (1024 px and wider)
┌────────────────────────── dark header ──────────────────────────┐
│ Заявка № 853933                     [Счёт выставлен] [Ожидает]  │
└─────────────────────────────────────────────────────────────────┘
┌──────────── main ────────────────┐ ┌──────── aside ───────────┐
│ Next step (tinted when paying)   │ │ Sum, payment, invoice    │
│ Stages and the matching bar      │ │ Buyer                    │
└──────────────────────────────────┘ └──────────────────────────┘
┌────────────────────────── items table ──────────────────────────┐
└─────────────────────────────────────────────────────────────────┘
```

- **Phone:** one column ordered by importance. It goes header, next step with a full-width button, sum, stages,
  item cards, buyer.
- **Tablet (768–959 px):** one column with cards. The table starts at 960 px; below that, the name column is too
  narrow.

## Rules for this screen

1. Action first, then status, then details.
2. Long product names wrap in full and are never cut.
3. Numbers align right, use digits of equal width and keep «₽» on the same line.
4. The page looks like a real portal: no notes about sample data. The README says the data is made up.
5. One main button. While payment is due it sits in the next-step block. The sum panel always has the same download
   as an outlined button, so the invoice can be reached in every state.

## What was avoided

| Common default | Why not | Done instead |
|---|---|---|
| White cards with soft shadows everywhere | Looks like every UI kit | 1 px borders, no shadows, two panel types |
| A coloured stripe on the left of the pay block | A worn-out pattern | A full tint and a full border |
| Small labels above headings | Adds noise | Plain headings |
| Big numbers in stat tiles | Template look | One sum, always with a note on what it covers |
| Dashed line for the pending item | Looked like a rendering glitch | A solid light line, a clock icon and text |
