---
name: backend-fastapi
description: The optional FastAPI backend — backend/ layout, Pydantic schemas shaped like the frontend Order, order and invoice endpoints, pytest, running on the VPS with uvicorn and systemd. Use only after the mandatory frontend is published, and when changing backend/.
---

# FastAPI backend (optional extra)

The production architecture is in `docs/BACKEND.md`; the prototype implements only a minimal slice. **Entry gate:**
the frontend is published, e2e is green, the README is written. Otherwise do not start the backend.

## Layout

```
backend/
  pyproject.toml         fastapi, uvicorn[standard], pydantic>=2; dev: pytest, httpx
  app/
    main.py              FastAPI(), CORS for the frontend origins, /api router
    schemas.py           Order, OrderItem (MatchedItem | PendingItem), Payer, Invoice — mirrors data/types.ts
    scenarios.py         the same 5 demo states as the frontend
    data/order.json      copy of ../Материалы/order.json
    data/invoice-demo.pdf
  tests/test_api.py
```

## Endpoints

| Method | Path | Response |
|---|---|---|
| GET | `/api/health` | `{"status": "ok"}` |
| GET | `/api/orders/{number}?state=invoiced` | `Order`; unknown number → 404; unknown `state` → 422 |
| GET | `/api/orders/{number}/invoice.pdf` | `FileResponse`, `media_type="application/pdf"`, `Content-Disposition: attachment; filename="DEMO-853933.pdf"`; no invoice in this state → 404 |

## Rules

- Money is `int` kopecks. A model validator (`@model_validator`) checks line = price × quantity and total = sum of
  matched lines. A mismatch fails at load time instead of producing a wrong number.
- Schemas use the frontend's field names (camelCase via `alias_generator=to_camel`, `populate_by_name=True`).
- CORS allows only the frontend origins (Pages and VPS), never `*`.
- No secrets in code; settings from environment variables (`pydantic-settings` once there is more than one).
- Access control is not implemented in the prototype (one training order), but README and `docs/BACKEND.md` describe
  how it would be enforced.

## Tests

```python
def test_total_matches_lines(client):
    order = client.get("/api/orders/853933").json()
    matched = [i for i in order["items"] if i["status"] == "matched"]
    assert sum(i["lineTotalKopecks"] for i in matched) == order["totalKopecks"] == 13_178_600

def test_invoice_is_pdf(client):
    r = client.get("/api/orders/853933/invoice.pdf")
    assert r.headers["content-type"] == "application/pdf"
    assert r.content[:4] == b"%PDF"
```

## Running

```powershell
cd backend; python -m venv .venv; .venv\Scripts\pip install -e ".[dev]"
.venv\Scripts\uvicorn app.main:app --reload --port 8010
.venv\Scripts\pytest
```

On the VPS: venv in `/opt/buyer-cabinet`, a systemd unit running `uvicorn app.main:app --host 127.0.0.1 --port
<free port>`, nginx proxies `/api/` (skill `deploy`). No Docker: it is not installed locally and one process on the VPS
does not need it.
