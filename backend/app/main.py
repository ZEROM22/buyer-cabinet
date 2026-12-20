import os
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

from .models import Order, SourceOrder, Stage
from .scenarios import get_order

# The API reads the same files as the frontend, so there is one copy of the data.
REPO = Path(__file__).resolve().parents[2]
ORDER_JSON = Path(os.environ.get("ORDER_JSON", REPO / "src/data/order.json"))
PUBLIC_DIR = Path(os.environ.get("PUBLIC_DIR", REPO / "public"))
CORS_ORIGINS = os.environ.get("CORS_ORIGINS", "https://zerom22.github.io,http://localhost:5173,http://localhost:4173").split(",")

# Fails at startup if a sum in order.json does not add up.
SOURCE = SourceOrder.model_validate_json(ORDER_JSON.read_text(encoding="utf-8"))

app = FastAPI(title="Buyer Cabinet API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS, allow_methods=["GET"])


def find_order(number: str, state: Stage) -> Order:
    # Unknown and foreign orders both get 404, so the API does not reveal which numbers exist.
    if number != SOURCE.number:
        raise HTTPException(404, "Order not found")
    return get_order(SOURCE, state)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/orders/{number}", response_model=Order)
def read_order(number: str, state: Stage = "invoiced") -> Order:
    return find_order(number, state)


@app.get("/api/orders/{number}/invoice.pdf", response_class=FileResponse)
def read_invoice(number: str, state: Stage = "invoiced") -> FileResponse:
    order = find_order(number, state)
    if order.invoice is None:
        raise HTTPException(404, "The invoice is not issued yet")
    return FileResponse(
        PUBLIC_DIR / order.invoice.filename,
        media_type="application/pdf",
        filename=f"{order.invoice.number}.pdf",
    )
