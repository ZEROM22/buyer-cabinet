---
name: backend
description: The FastAPI app in backend/, covering layout, Pydantic models that match the frontend Order, endpoints, tests and running it on a server. Use when changing backend/ or deploy/.
---

# Backend

What is built and a design for a full backend: `docs/BACKEND.md`. Keep it small: it serves only what the page needs.

## Layout

```
backend/
  requirements.txt       fastapi, uvicorn (pinned)
  requirements-dev.txt   + pytest, httpx2
  Dockerfile             build from the repository root
  app/
    main.py              the app, CORS, routes under /api; reads ../src/data/order.json and ../public/
    models.py            Pydantic models with the same fields as src/data/types.ts, and the sum checks
    scenarios.py         the same five demo states as src/data/scenarios.ts
  tests/test_api.py
deploy/                  Docker Compose file and Caddy block
```

The data lives once, in `src/data/order.json`. A change to the demo states goes into both `scenarios` files.

## Endpoints

| Method | Path | Returns |
|---|---|---|
| GET | `/api/health` | `{"status": "ok"}` |
| GET | `/api/orders/{number}?state=invoiced` | The order; 404 for an unknown number, 422 for an unknown state |
| GET | `/api/orders/{number}/invoice.pdf` | The PDF as an attachment; 404 when the state has no invoice |

## Rules

- Money is `int` kopecks. A model validator checks that each line total is price × quantity and that the order
  total is the sum of the lines.
- Field names match the frontend (camelCase through an alias generator).
- CORS lists the frontend origins, never `*`.
- Settings come from environment variables. No secrets in code.

## Run

```powershell
cd backend; python -m venv .venv; .venv\Scripts\pip install -r requirements-dev.txt
.venv\Scripts\python -m pytest
.venv\Scripts\uvicorn app.main:app --reload --port 8010
```

On a server, the API runs in one Docker container behind the server's Caddy. See the `deploy` skill and
`docs/DEPLOY.md`.
