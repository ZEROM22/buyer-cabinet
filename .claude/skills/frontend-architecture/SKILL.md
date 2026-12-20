---
name: frontend-architecture
description: How the cabinet's frontend code is organised and how to change it — data / domain / features / components layers, types, scenarios, data source, TypeScript and React conventions. Use when creating files or modules, moving logic, or wiring an API.
---

# Code architecture

Description: `docs/ARCHITECTURE.md`. This skill holds the rules that keep it true.

## Layers and dependency direction

```
data  ──►  domain  ──►  features  ──►  components
```

- `data/` knows about JSON and scenarios; it returns `Order`.
- `domain/` is pure functions over `Order`: no React, DOM or `import.meta.env`. Anything that computes or decides
  lives here, with a `*.test.ts` next to it.
- `features/` are page sections: take `Order`, call `domain/`, render `components/`. They neither compute money nor
  decide which status to show.
- `components/` are shared parts with no knowledge of orders (`Badge`, `Button`, `Money`, `VisuallyHidden`).
- No reverse imports (`components` never imports `features` or `domain`).

## TypeScript

- `strict: true`, no `any`. JSON goes through `parseOrder(raw): Order` — a narrow hand-written check, no zod (D-12).
- Statuses are string unions (`type ProcessingStage = 'received' | …`), not `enum` (`erasableSyntaxOnly` is on).
  Label tables are `Record<ProcessingStage, …>`, so the compiler catches a forgotten status.
- `null`s in the data (`supplierName`, prices of a pending item) are handled through a discriminated union
  `MatchedItem | PendingItem`, narrowed by `status`.
- `verbatimModuleSyntax` is on: type-only imports use `import type`.

## React

- Function components, named exports, one component per file, styles next to it:
  `Positions/Positions.tsx` + `Positions/Positions.module.css` + `index.ts`.
- The only state is the selected demo scenario (`useDemoState()`: reads and writes `?state=`, listens to `popstate`).
  Everything else is derived from `Order` during render. `useMemo` only with a measurable reason.
- No `useEffect` for values derivable from props.
- List keys are `item.id`, never the index.

## Data source

- Now: `getOrder(state)` synchronously from `order.json` + `scenarios.ts`.
- With a backend: `fetchOrder(state)` against `VITE_API_URL`, same `Order` type, loading and error states in `App`.
  Components do not change. Without `VITE_API_URL`, the static source is used.

## Adding a demo state

1. Add the code to `DemoState` (`data/types.ts`) and a function to `scenarios.ts` (statuses only).
2. Labels and "what we need" in `domain/status.ts` — the compiler points at every `Record` that needs the new key.
3. A test in `status.test.ts` and a row in the demo states table of `docs/STATUSES.md`.
4. Browser check at 375 and 1440 px.

## Naming and style

- Component files `PascalCase`, others `camelCase`. CSS Module classes `camelCase`.
- Comments explain "why", never retell the code. No `// ====` separators.
- Code, comments and test names in English. Russian UI strings live in components and in `domain/status.ts` labels
  (single language, no i18n layer).
