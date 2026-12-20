# Server side: proposed architecture

The prototype does not need a backend. This document describes how it would look in production and which slice of it
is implemented in `backend/` (a minimal FastAPI app) if time allows.

## Role

The company's accounting system (1C or similar) stays the source of truth for requests, matching and invoices. The
cabinet backend is a **buyer-facing layer**: it stores a read-optimised projection of each order, serves it over an
API with access checks, serves invoices, and maps internal accounting statuses to the buyer statuses from
`docs/STATUSES.md`.

```
Accounting system ──(webhook / scheduled sync)──► Ingest ──► PostgreSQL ──► API (FastAPI) ──► SPA
                                                        │
                             S3 storage (invoice PDFs) ◄─┘──► short-lived download URL
```

## Stack

| What | Choice | Why |
|---|---|---|
| API | FastAPI + Pydantic v2 | Typed schemas → OpenAPI → generated frontend types; quick to write |
| DB | PostgreSQL | Orders, items, status history, invoices; JSONB for raw accounting payloads |
| Migrations | Alembic | |
| Files | S3-compatible storage | Invoice PDFs served via short-lived signed URLs, not through the API |
| Background jobs | a queue (RQ, Celery or arq) | Ingesting accounting changes, emailing the buyer on status changes |
| Tests | pytest + httpx | |

## Data (simplified)

- `organizations` (buyer, payer: INN, KPP, address), `users` (email sign-in), `memberships` (user ↔ organization,
  role `viewer` / `accountant` / `admin`).
- `orders` (number, organization, `processing_stage`, `payment_status`, total in kopecks, version).
- `order_items` (line number, buyer's requested item, supplier product, SKU, quantity, unit, price and line total in
  kopecks, lead time, `status`).
- `order_events` — status change log with timestamps; it powers a dated timeline that the prototype lacks.
- `invoices` (number, order, amount, items, S3 key, payment status). One order can have several invoices: the main
  one for 9 items and an additional one for item 10.

Amounts are stored as `bigint` kopecks. The order total is never stored without a check: on ingest it is compared with
the sum of the lines.

## API

| Method | Path | What |
|---|---|---|
| GET | `/api/orders` | Orders of the user's organizations |
| GET | `/api/orders/{number}` | The order in the shape the frontend consumes (same `Order` type) |
| GET | `/api/orders/{number}/invoices/{invoiceNumber}/pdf` | 302 to a short-lived S3 URL; in the prototype — `FileResponse` with `Content-Disposition: attachment` |
| GET | `/api/orders/{number}/events` | Status history |
| POST | `/internal/sync/orders` | Ingest from the accounting system (separate auth: mTLS or HMAC signature) |

## Access control

- A user sees only orders of organizations they belong to. Checked on every request, invoice downloads included:
  `order.organization_id ∈ memberships(user)`.
- The order number (853933) is guessable and cannot be an access key. Unauthorized requests get 404, not 403, so the
  existence of an order is not disclosed.
- Sign-in: email magic link or the company's OAuth; session in an httpOnly cookie, CSRF token for mutating requests.
- The internal sync endpoint is not reachable from the internet without a signature.

## Implemented in the prototype (`backend/`, if time allows)

- `GET /api/orders/853933?state=…` — the same JSON as the frontend scenarios (scenario logic ported 1:1, sums checked
  by a Pydantic validator).
- `GET /api/orders/853933/invoice.pdf` — the training PDF with `Content-Disposition: attachment`.
- pytest: total = sum of lines = 13 178 600; unknown order → 404.
- Run: `uvicorn app.main:app --reload`. The frontend switches to the API via `VITE_API_URL`.
