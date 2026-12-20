from .models import Order, PendingItem, SourceOrder, Stage

# Items already matched in the "matching" demo. Same as src/data/scenarios.ts.
MATCHING_DEMO_IDS = {1, 2, 3, 4, 5, 6}


def as_pending(item) -> PendingItem:
    return PendingItem(id=item.id, client_name=item.client_name, quantity=item.quantity, unit=item.unit, status="pending")


def get_order(source: SourceOrder, stage: Stage) -> Order:
    """Builds the order for a demo state. Only statuses change; names, quantities and prices stay as in order.json."""
    base = {"number": source.number, "payer": source.payer, "stage": stage}
    if stage == "received":
        return Order(**base, payment="not_invoiced", invoice=None, items=[as_pending(item) for item in source.items])
    if stage == "matching":
        items = [item if item.id in MATCHING_DEMO_IDS else as_pending(item) for item in source.items]
        return Order(**base, payment="not_invoiced", invoice=None, items=items)
    if stage == "invoiced":
        payment = "paid" if source.payment_status == "paid" else "awaiting"
        return Order(**base, payment=payment, invoice=source.invoice, items=source.items)
    return Order(**base, payment="paid", invoice=source.invoice, items=source.items)
