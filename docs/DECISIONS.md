# Decision log

Short entries: decision, why, what was rejected. New decisions go at the end; old ones are not rewritten — if a
decision changes, add a new entry referencing the old one.

## D-01. Vite + React + TypeScript, no SSR

One page, static data, no SEO. A Vite build is a set of static files that open over HTTPS on any host without a
server. Next.js rejected: no need for server rendering or routing, and building and publishing get more complex.

## D-02. CSS Modules + custom properties instead of Tailwind and shadcn/ui

Visual quality is graded. The stock Tailwind + shadcn look is instantly recognisable and pulls towards a templated
result. Tokens in one file and modules next to components give full control, few dependencies and code that is easy
for a reviewer to read.

## D-03. Money as integer kopecks, formatted in one place

The data is already in kopecks (`unitPriceKopecks`, `lineTotalKopecks`, `totalKopecks`). Floating-point arithmetic on
roubles introduces rounding errors. Formatting via `Intl.NumberFormat('ru-RU')` in `domain/money.ts`.

## D-04. Two tracks: processing and payment

See `docs/STATUSES.md`. A single track breaks on the partial invoice (9 of 10), which is the training order itself.

## D-05. Demo states via `?state=` plus a visible switcher

Each state has its own link and can be opened directly, including by the reviewing agent. The switcher is visually
separate from the cabinet so it does not look like part of the product. Rejected: switcher without URL (cannot share a
link); separate pages (duplication).

## D-06. Invoice is a static file in `public/`, linked with `download`

The button is `<a href="{BASE_URL}invoice-demo.pdf" download="DEMO-853933.pdf">`: works without JavaScript or a
server. `order.json` has `invoice.url: "/materials/invoice-demo.pdf"`; on GitHub Pages the site lives under `/<repo>/`
and a root-absolute path would miss it, so the path is built from `BASE_URL` and the file name from
`invoice.filename`. iOS Safari may ignore `download` and open the PDF in its viewer, from where it can be saved —
acceptable.

## D-07. Primary hosting: GitHub Pages via Actions

Code and demo in one place, publishing reproducible from `.github/workflows/deploy.yml` on every push to `main`, free
HTTPS, no cold starts like free PaaS tiers. The VPS is a fallback and the place for the backend (D-08), see
`docs/DEPLOY.md`.

## D-08. Backend only after the mandatory part

The brief says the grade is not lowered without a backend. Order: frontend and publishing first; then, time
permitting, FastAPI in `backend/` deployed to the VPS. The server architecture is described in `docs/BACKEND.md`
either way.

## D-09. No invented dates, contacts or actions

The data has no stage dates, no manager contacts and no online payment method. The UI does not make them up: stages
without dates, no "Pay online" button, no "Contact your manager" with a fake phone number.

## D-10. oxlint instead of ESLint

The current Vite template ships oxlint; it is fast and covers the rules we need (React hooks, TypeScript).

## D-11. English for code and docs, Russian for the UI

The repository (code, comments, tests, docs, skills, commits) is in English; the product UI is in Russian because the
buyer is Russian-speaking. The original brief is kept as `docs/BRIEF.ru.md` next to its translation.

## D-12. Runtime check of `order.json` without zod

`parseOrder` is a small hand-written validator (~60 lines) that narrows the JSON into a discriminated union
`MatchedItem | PendingItem` and enforces the money invariants. A schema library for one file is not worth the
dependency.

## D-13. Visual system: Golos Text, ink header, pipe-orange accent, no shadows

Golos Text has strong Cyrillic, the «₽» sign and tabular figures (`tnum`, checked in the font file). The palette comes
from the subject — grey indoor PVC for the ground, outdoor sewer orange for the single accent — and every text pair
was contrast-checked; the draft accent `#D4561C` failed with white text (4.08:1) and was darkened to `#C24E18`.
Depth comes from the ink header and the tinted action block only; panels have 1 px borders and no shadows, to avoid
the generic "card kit" look. Details and the specimen review: `docs/DESIGN.md`.

## D-14. Items: a table and a separate card list, not one table restyled

From 960 px the items are a real `<table>` (caption, `th scope`, `tfoot` with the total). Below that they are an
`<ol>` of cards, and CSS shows one of the two. Restyling table rows into cards breaks table semantics in some screen
readers and needs a `data-label` on every cell; two small renderings of the same data are simpler and both stay
accessible. The cost is duplicate markup (≈10 items), which is negligible. The breakpoint is 960 px, not 768 px:
at 768 px the name column was too narrow to read.

## D-15. The action heading is the answer

The first block does not carry a "Что от вас нужно" label; its heading answers the question directly: «Оплатите счёт
DEMO-853933» or «От вас ничего не нужно: мы подбираем товары». One line fewer, and the buyer gets the answer from the
heading alone.

## D-16. axe-core in e2e, and the live site is tested after every deploy

`@axe-core/playwright` scans each demo state for WCAG 2.2 A/AA violations; it catches contrast, naming and ARIA
mistakes that are easy to miss by eye. After `deploy-pages`, a `verify-live` job runs the same Playwright suite with
`BASE_URL` set to the deployed URL, so "opens over HTTPS without login and the PDF downloads" is checked on the real
host, not only on `vite preview`.

