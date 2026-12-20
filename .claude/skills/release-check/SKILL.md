---
name: release-check
description: A final check before sharing the project or calling a larger change done, covering the user flow, data, the live site, the README and repository hygiene. Use before a release, before sharing the link and before saying "done" on a big change.
---

# Release check

## The page

| Check | Where |
|---|---|
| Order number and buyer details | Header, «Покупатель» |
| What happens now, what is done, what is next, whether the buyer must act | First block, «Этапы» |
| Processing and payment shown apart | Two badges; payment in the sum panel |
| Five states, each with its own link | Demo strip, `?state=` |
| Each item: buyer's wording, product, quantity and unit, price, line total, shipping time | Table and cards |
| Item 10 is neither free nor broken | Its row and the sum's note |
| 131 786 ₽ and why the order total may grow | Sum panel |
| The PDF really downloads | Both buttons, on the live site |
| Works at 320–1440 px, long names readable | Browser |

## Technical

- [ ] `npm ci`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` and `python -m pytest` in
      `backend/` pass.
- [ ] The last CI run on `main` passed every job, including verify-live.
- [ ] The repository has no `node_modules`, `dist`, `.env`, keys, server addresses or private folders.
- [ ] Commits follow the `git-commits` skill.

## README

It has these sections, written as decision → reason → what was not chosen, with no praise words:

- what the page shows, with the demo link and a link to each state;
- statuses, stack, code;
- how to run, test and deploy;
- the backend, limitations and AI assistance.

## Limitations to state plainly

- No sign-in, and the API has no access checks.
- One sample order.
- No stage dates, because the data has none.
- Item 10 stays unmatched in every state.
- One static PDF.
- No online payment.
