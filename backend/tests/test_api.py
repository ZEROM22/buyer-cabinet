import json

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from app.main import ORDER_JSON, app
from app.models import SourceOrder

client = TestClient(app)
STATES = ["received", "matching", "invoiced", "assembling", "shipped"]


def get(state: str) -> dict:
    response = client.get(f"/api/orders/853933?state={state}")
    assert response.status_code == 200
    return response.json()


def matched(order: dict) -> list[dict]:
    return [item for item in order["items"] if item["status"] == "matched"]


def test_health():
    assert client.get("/api/health").json() == {"status": "ok"}


def test_default_state_is_the_order_as_it_is():
    order = client.get("/api/orders/853933").json()
    assert order["stage"] == "invoiced"
    assert order["payment"] == "awaiting"
    assert order["invoice"]["number"] == "DEMO-853933"
    assert sum(item["lineTotalKopecks"] for item in matched(order)) == 13_178_600


def test_states_change_statuses_only():
    assert [len(matched(get(state))) for state in STATES] == [0, 6, 9, 9, 9]
    assert get("received")["invoice"] is None
    assert get("assembling")["payment"] == "paid"
    for state in STATES:
        assert get(state)["items"][9] == {
            "id": 10,
            "clientName": "Тройник DN160/110 45°",
            "quantity": 4,
            "unit": "шт.",
            "status": "pending",
        }


def test_unknown_order_and_state():
    assert client.get("/api/orders/1").status_code == 404
    assert client.get("/api/orders/853933?state=nope").status_code == 422


def test_invoice_is_a_pdf():
    response = client.get("/api/orders/853933/invoice.pdf")
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"
    assert 'filename="DEMO-853933.pdf"' in response.headers["content-disposition"]
    assert response.content[:5] == b"%PDF-"


def test_no_invoice_before_matching_ends():
    assert client.get("/api/orders/853933/invoice.pdf?state=matching").status_code == 404


@pytest.mark.parametrize(
    "break_data",
    [
        lambda raw: raw["items"][0].update(lineTotalKopecks=1),
        lambda raw: raw.update(totalKopecks=1),
        lambda raw: raw["items"][9].update(unitPriceKopecks=100),
        lambda raw: raw["items"][1].update(id=1),
    ],
    ids=["line total", "order total", "price on a pending item", "duplicate id"],
)
def test_rejects_broken_data(break_data):
    raw = json.loads(ORDER_JSON.read_text(encoding="utf-8"))
    break_data(raw)
    with pytest.raises(ValidationError):
        SourceOrder.model_validate(raw)
