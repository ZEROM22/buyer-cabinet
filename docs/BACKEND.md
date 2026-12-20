# Backend: a possible design

The page works without a server. This is how a real backend for it could look.

## Role

The supplier's accounting system (1C or similar) stays the source of truth for orders, matching and invoices. The
backend is a layer for buyers:

- it keeps a copy of each order that is quick to read;
- it serves the order through an API after checking access;
- it turns internal accounting statuses into the statuses in [STATUSES.md](STATUSES.md).

```
Accounting system ──(webhook or scheduled sync)──► Sync ──► PostgreSQL ──► API ──► this page
                                                     │
                       File storage (invoice PDFs) ◄─┴──► short-lived download link
```

## Stack

| Part | Choice | Why |
|---|---|---|
| API | FastAPI with Pydantic | Typed models give an OpenAPI schema, and frontend types can be generated from it |
| Database | PostgreSQL | Orders, items, status history and invoices; JSONB for raw accounting data |
| Migrations | Alembic | The standard tool for SQLAlchemy |
| Files | S3-compatible storage | PDFs are served by signed links, not through the API |
| Background jobs | A small queue, such as arq or RQ | Syncing from accounting and emailing buyers about changes |
| Tests | pytest with httpx | |

## Data

- `organizations` (company details), `users` (sign-in by email), `memberships` (user ↔ organization, with a role:
  viewer, accountant or admin).
- `orders` (number, organization, stage, payment status, version).
- `order_items` (line number, the buyer's wording, product, SKU, quantity, unit, price and line total in kopecks,
  shipping time, status).
- `order_events`: a log of status changes with timestamps. It would give the stages real dates.
- `invoices` (number, order, amount, items, file key, payment status). One order can have several invoices: here the
  main one for 9 items and a later one for item 10.

Money is stored as `bigint` kopecks. During sync, the order total is checked against the sum of its lines.

## API

| Method | Path | Returns |
|---|---|---|
| GET | `/api/orders` | Orders of the user's organizations |
| GET | `/api/orders/{number}` | One order, in the same shape as the frontend's `Order` type |
| GET | `/api/orders/{number}/events` | Status history |
| GET | `/api/orders/{number}/invoices/{invoice}/pdf` | A redirect to a short-lived file link |
| POST | `/internal/sync/orders` | Updates from accounting, with its own signed authentication |

## Access

- A user sees only the orders of organizations they belong to. Every request checks this, including PDF downloads.
- Order numbers are easy to guess, so a number is never a key. A request for someone else's order gets 404, not
  403, so it does not reveal that the order exists.
- Sign-in is by an email link or the company's SSO. The session is an httpOnly cookie, and changes need a CSRF token.
- The sync endpoint is not open to the internet without a signature.
