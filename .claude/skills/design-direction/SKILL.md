---
name: design-direction
description: Visual direction of the buyer cabinet — palette, type, layout, signature move, and the check against a templated "AI look". Use before the first layout pass, when changing colours, fonts or layout, and when reviewing screenshots.
---

# Visual direction

Read `docs/DESIGN.md` first: it holds the draft palette, type, layout and signature move. This skill is about how to
get there and how to check it.

## Screen type

A working screen (Operate), not a landing page: the visitor came to learn the status and download the invoice. It
must look like the best order cabinet of its category. Character comes from four things only: **type, palette,
density and one signature move**. Navigation, controls and page organisation stay standard — buttons, links, a table,
badges. No costume (styling the page as a waybill, paper or blueprint).

## Process: plan → check → build → self-critique

1. **Plan** (before code): 4–6 colours with roles; typeface and scale (3–4 sizes, 2 weights); ASCII layout for
   desktop and phone; 3–4 principles for the screen. Write it into `docs/DESIGN.md`.
2. **Check**: which parts of the plan would come out the same for any similar page? Replace them with a choice made
   for this brief (pipes, matching, a procurement specialist) and note what changed and why.
3. **Build** to the plan: tokens in `src/styles/tokens.css`, no raw colours or sizes in components.
4. **Self-critique from screenshots** (desktop and phone). "Look in the mirror and remove one accessory": drop one
   piece of decoration.

## Boldness in one place

One signature move: the "Вы просили → Мы предлагаем" pair and the segmented matching bar. Everything else is calm and
disciplined. The accent colour belongs only to the primary button, the "action needed" block, selection and state.

## Templated defaults to avoid unless the brief asks for them

- Cream background with a serif display and terracotta accent; near-black with acid green; purple-blue gradients,
  neon, glow, glass and blur; gradient text.
- A page made of identical rounded cards with the same soft shadow; cards inside cards; a border plus a wide shadow.
- A coloured stripe down one side of a block (`border-left` accent), including for status. Use a fill, a full border
  or a labelled icon.
- All-caps tracked eyebrows above every section; "01 / 02 / 03" numbering without a real sequence (the stepper is a
  sequence, so numbers are fine there); "→" on every button; meta strings joined with "·" for style.
- The hero-metric template (big number + small label + stats + accent) when the number is not the point. The total
  is the main number, but it is captioned with what it includes.
- Monospace "for a technical feel"; emoji or Unicode glyphs instead of icons; pulsing dots without a live state;
  entrance animation on every section.
- Invented numbers, dates, people, reviews.

## Quality floor (built in, not announced)

- Contrast: body text ≥ 4.5:1, large text ≥ 3:1. Secondary text on a coloured fill is tinted from that fill, not grey.
- Spacing rhythm: tight groups, clear gaps between groups, more space above a heading than below it.
- Type: measure up to ~75 characters, balanced headings (`text-wrap: balance`), `tabular-nums` for figures.
- States: hover, keyboard focus, pressed, empty and long content.
- Style browser surfaces: text selection colour, focus ring, link underline offset.
- Everything the brief requires can be found on screen within seconds.

## Screenshot check

Hide the name — does it read as a B2B order cabinet? Is it clear within 5 seconds whether action is needed? Is the
sum visible together with what it includes? Does item 10 look neither free nor broken? On a phone, is the invoice
button reachable without long scrolling?

Sources (paraphrased and condensed): anthropics/skills — frontend-design (Apache-2.0); pbakaus/impeccable —
reference/mode-operate.md, craft-floor.md (Apache-2.0); the "AI slop" section of the owner's own ui-design skill.
