# Agent guide

A customer portal page for one B2B order: stages, matched items, the sum and the invoice. Read `README.md` first.

## Stack

Vite, React 19, TypeScript (strict), CSS Modules with CSS variables, Vitest with Testing Library, Playwright with
axe-core, oxlint. Hosted on GitHub Pages in two versions: with the bundled `order.json`, and with the order loaded
from the FastAPI app in `backend/` (`VITE_API_URL`). The UI is Russian. Code, comments, docs and commits are in
simple English.

## Commands

```powershell
npm ci
npm run dev          # http://localhost:5173/buyer-cabinet/
npm run lint
npm test             # unit and component tests
npm run build        # type check and build
npm run test:e2e     # browser tests; builds and serves dist/ itself
$env:BASE_URL='https://zerom22.github.io/buyer-cabinet/'; npx playwright test   # against the live site
cd backend; .venv\Scripts\python -m pytest                                      # API tests
```

## Layout

```
src/
  data/        order.json, types, parseOrder, demo states, asset links
  domain/      plain functions: money, plurals, shipping time, totals, statuses
  features/    page sections
  components/  Badge, ButtonLink, Panel, Icon
  styles/      tokens.css, base.css
e2e/           Playwright tests
backend/       FastAPI app: models, demo states, endpoints, pytest
deploy/        Docker Compose file and Caddy block for the API
docs/          STATUSES, ARCHITECTURE, DESIGN, DECISIONS, DEPLOY, BACKEND
```

## Rules

1. **Data comes only from `order.json`** (directly or through the API, which reads the same file). Never invent or round prices, quantities, names, shipping times or buyer
   details. Demo states change statuses only.
2. **Money is whole kopecks** until it is printed with `formatMoney`.
3. **An unmatched item is never `0 ₽` or an error.**
4. **Processing and payment are two tracks.** Do not merge them.
5. **The download button gets the real PDF** through Vite's `BASE_URL`.
6. **Phones come first.** No sideways scroll at 320 px, and long names wrap.
7. **Keep code short and plain.** Comments go only where needed, in simple English.
8. **No new dependency without a reason** in `docs/DECISIONS.md`.

## Skills (`.claude/skills/`)

| Task | Skill |
|---|---|
| Layout, styles, components, accessibility | `ui` |
| Any Russian text on the page | `ui-text` |
| Statuses, money, the sum, the unmatched item | `domain` |
| Code structure and style | `code` |
| Tests and browser checks | `testing` |
| GitHub Pages or your own server | `deploy` |
| Commits | `git-commits` |
| Before sharing or calling a big change done | `release-check` |
| The FastAPI backend and deploy files | `backend` |

## Done means

- `npm run lint`, `npm test`, `npm run build` and `npm run test:e2e` pass.
- The page was checked in a browser at 375 and 1440 px, in every state, and with the keyboard.
- Changed decisions are in `docs/DECISIONS.md`, and changed commands are in `README.md`.

## Git

Work on `main` in small Conventional Commits (see `git-commits`). Commits carry only the owner's authorship: no
`Co-Authored-By` or AI attribution. Secrets, server addresses and `.env` never enter the repository.
