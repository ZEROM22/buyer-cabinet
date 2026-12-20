---
name: code
description: How code is written and organised here. Covers layers, naming, comments, dependencies and when to add a file. Use when writing or reviewing any TypeScript or CSS.
---

# Code

The goal is code that is easy to read, explain and change. Prefer short and plain over clever and general.

## Layers

```
data/        load and check order.json, build demo states
domain/      plain functions with no React: everything that decides what to show
features/    page sections; they display what domain/ returns
components/  small shared parts with no business meaning
```

A rule about orders, money or statuses goes in `domain/` with a test, never in a component.

## Style

- TypeScript `strict`. No `any` outside tests. No enums: use string unions.
- Small functions with clear names. Return plain data.
- Do not build for cases the data cannot have. Add generality when a second case appears.
- Remove dead code, unused props and unused tokens as you go.
- Format money and quantities only with `domain/money.ts`.
- One source for each list and each repeated part: stages and payments live in `data/types.ts`, the PDF button is
  `InvoiceLink`, panel headings are `PanelTitle`, secondary text is the global `.muted` class.

## Comments

- Write them in simple English, only where the code cannot say it: a reason, a limit or a non-obvious rule.
- One line where possible. Do not retell the code.
- A short `/** … */` above an export is fine when its name is not enough, for example with an input → output
  example.

## Dependencies

- Runtime: React, React DOM and the font. Ask before adding anything.
- A new package needs a reason in `docs/DECISIONS.md`. If a few lines of code can do the job, write them.

## Files

- A component is a folder: `Name.tsx`, `Name.module.css` and an `index.ts` that re-exports it.
- Tests sit next to the code: `name.test.ts`.
