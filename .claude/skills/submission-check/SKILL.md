---
name: submission-check
description: Final check of the test assignment against the organiser's criteria and the README template — scenario, statuses, data and sums, invoice, desktop and phone visuals, demo availability, code, explanations, limitations, AI usage. Use before submitting and before saying "done".
---

# Pre-submission check

The work is reviewed by the organiser's agent, then by a person. Everything the brief requires must be findable in
seconds: in the UI without hunting, in the README by headings.

## Brief requirement → where it is visible

| Requirement (`docs/BRIEF.md`) | Where to check | ✓ |
|---|---|---|
| Request number and buyer/payer details | Header, "Плательщик" block | |
| Own status system with understandable names | Stepper, badges; README "Statuses" | |
| What's happening / what's done / what's next / is action needed | "Что от вас нужно" + stepper | |
| Processing distinguished from payment | Separate payment status | |
| Several states, a demonstration method | Switcher + `?state=`; links in README | |
| Explanation of statuses and transitions | README → `docs/STATUSES.md` | |
| Per item: original, proposed, qty and unit, price, sum, lead time | Table and cards | |
| Clear link between differing names | "Вы просили → Мы предлагаем" | |
| 9 of 10; item 10 looks neither free nor an error | Row 10, totals | |
| Total 131 786 ₽ and why it may change | Totals block | |
| PDF invoice really downloads | Button on the live site | |
| Usable on desktop and phone, long names readable | 375 and 1440 px | |
| Demo over HTTPS without sign-in | Private window | |
| Code on GitHub, reviewer access | Public repository | |
| README: local run, publishing, technology choices | README | |
| Backend or its proposed architecture | README → `docs/BACKEND.md` | |
| Limitations and AI usage | README | |

## Technical checks

- [ ] `npm ci && npm run lint && npm test && npm run build && npm run test:e2e` on a clean clone.
- [ ] e2e against the live URL (`BASE_URL=…`).
- [ ] The repo has no `node_modules`, `dist`, `.env`, keys, VPS address or login in plain text, and no `Материалы` or
      `Скиллы` folders.
- [ ] The last deploy matches the last commit on `main`.
- [ ] Commits follow the `git-commits` skill (Conventional Commits, owner-only authorship).

## README template

```
# Buyer Cabinet — order № 853933
Demo: <link> · States: <5 ?state= links>
One or two sentences: what it is and for whom.

## What is shown (buyer scenario)
## Statuses and transitions   short + link to docs/STATUSES.md
## Stack and why              table: technology → purpose → rejected
## Code structure             src/ tree + data flow, link to docs/ARCHITECTURE.md
## Run locally                commands
## Tests                      what is covered
## Publishing                 reproducible steps (Pages; VPS if any)
## Backend                    what was built or proposed; link to docs/BACKEND.md
## Prototype limitations
## AI usage                   what the AI did, what I checked and decided myself
```

README tone: decision → why → what was rejected, no marketing words about one's own code.

## Limitations worth stating honestly

No authentication and no real backend (or only a training one); training data with a single order; no stage dates
because the data has none; item 10 stays "being matched" in every demo state; one static invoice; no online payment
on purpose.
