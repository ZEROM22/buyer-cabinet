---
name: git-commits
description: Commit rules covering Conventional Commits in English, the owner's authorship only, what to stage and when to push. Use whenever committing or writing a commit message.
---

# Commits

## Format: Conventional Commits

```
<type>(<scope>): <summary>

<optional body: what and why>
```

- **type:** `feat`, `fix`, `docs`, `test`, `refactor` (no behaviour change), `style`, `perf`, `build`, `ci`,
  `chore`.
- **scope** (optional): `data`, `domain`, `ui`, `e2e`, `deploy`, `backend`, `skills`.
- **summary:** imperative and lower case, no period, up to 72 characters. Write "add matching bar", not "Added the
  bar.".

## Authorship

Commits carry only the repository owner's name and email, which are set in the repo's git config. Never add
`Co-Authored-By` lines, "Generated with …" lines or any AI attribution in commits or pull requests.

## Practice

- One logical change per commit, with its tests.
- Run `npm run lint` and `npm test` before committing code.
- Never stage `node_modules/`, `dist/`, `.env*`, test reports, server addresses or keys. Check `git status` first.
- Push to `main` when a step is complete. Every push deploys.
- Rewrite published history only when the owner asks for it.

## Examples

```
feat(ui): show the matching bar under the stages
fix(ui): wrap long product names on 320 px screens
test(domain): pin the invoice total to 131 786 ₽
docs: explain status transitions
ci: run browser tests against the live site
```
