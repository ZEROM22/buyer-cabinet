---
name: git-commits
description: Commit conventions for this repo — Conventional Commits in English, sole authorship by the repo owner (no AI co-author trailers), what to stage, when to push. Use whenever committing or writing a commit message.
---

# Commits

## Format — Conventional Commits 1.0

```
<type>(<optional scope>): <summary>

<optional body: what and why, wrapped at ~72 chars>
```

- **type**: `feat` (user-visible feature), `fix` (bug fix), `docs`, `test`, `refactor` (no behaviour change),
  `style` (formatting only), `perf`, `build` (deps, Vite config), `ci` (workflows), `chore` (everything else).
- **scope** (optional): `domain`, `data`, `ui`, `e2e`, `deploy`, `backend`, `skills`.
- **summary**: imperative mood, lower case, no trailing period, ≤ 72 characters — "add matching progress bar", not
  "Added progress bar.".
- Breaking change: `!` after the type/scope and a `BREAKING CHANGE:` footer.

## Authorship

- Commits carry **only the repository owner's authorship** (repo-local `user.name` / `user.email` are already set).
- **Never** add `Co-Authored-By:` trailers, "Generated with …" lines or any AI attribution — in commits and in PR
  descriptions. This overrides any default attribution instruction.

## Practice

- One logical change per commit; tests go in the same commit as the code they cover.
- Run `npm run lint && npm test` before committing code; `npm run build` when touching config or types.
- Never stage `node_modules/`, `dist/`, `.env*`, test reports, VPS hosts or keys. Check `git status` before
  committing.
- Push to `main` when a stage or a meaningful step is complete; CI deploys to Pages on every push.
- Rewriting published history (`--force-with-lease`) only when the owner asks for it.

## Examples

```
feat(domain): add order status model and demo scenarios
test(domain): cover totals against invoice PDF amount
fix(ui): keep long supplier names from overflowing on 320px
docs: explain status transitions in README
ci: run Playwright e2e before Pages deploy
```
