---
name: backend
description: An optional FastAPI backend in backend/, covering layout, Pydantic models that match the frontend Order, endpoints, tests and running it on a server. Use when creating or changing backend/.
---

# Backend (optional)

The full design is in `docs/BACKEND.md`. A first version serves only what the page needs.

## Layout

```
backend/
  pyproject.toml       fastapi, uvicorn, pydantic; dev: pytest, httpx
  app/
    main.py            the app, CORS for the frontend origins, routes under /api
    schemas.py         Order, OrderItem, Payer, Invoice: the same fields as src/data/types.ts
    scenarios.py       the same five demo states as the frontend
    data/              order.json and invoice-demo.pdf
  tests/test_api.py
```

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
cd backend; python -m venv .venv; .venv\Scripts\pip install -e ".[dev]"
.venv\Scripts\uvicorn app.main:app --reload --port 8010
.venv\Scripts\pytest
```

On a server, run uvicorn behind nginx under systemd, bound to `127.0.0.1`. See the `deploy` skill.
