from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, NonNegativeInt, PositiveInt, model_validator
from pydantic.alias_generators import to_camel

Stage = Literal["received", "matching", "invoiced", "assembling", "shipped"]
Payment = Literal["not_invoiced", "awaiting", "paid"]


class Model(BaseModel):
    # JSON uses camelCase, like the frontend; Python code uses snake_case.
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, frozen=True)


class MatchedItem(Model):
    id: int
    client_name: str
    quantity: PositiveInt
    unit: str
    status: Literal["matched"]
    supplier_name: str
    supplier_sku: str
    unit_price_kopecks: NonNegativeInt
    line_total_kopecks: NonNegativeInt
    shipping_eta: str | None

    @model_validator(mode="after")
    def check_line_total(self):
        if self.line_total_kopecks != self.unit_price_kopecks * self.quantity:
            raise ValueError(f"item {self.id}: line total must equal price × quantity")
        return self


class PendingItem(Model):
    id: int
    client_name: str
    quantity: PositiveInt
    unit: str
    status: Literal["pending"]
    # Present in order.json as null. A pending item must not have a price.
    unit_price_kopecks: None = Field(None, exclude=True)
    line_total_kopecks: None = Field(None, exclude=True)


Item = Annotated[MatchedItem | PendingItem, Field(discriminator="status")]


class Payer(Model):
    name: str
    inn: str
    kpp: str
    address: str
    email: str
    note: str


class Invoice(Model):
    number: str
    filename: str
    note: str


class SourceOrder(Model):
    """order.json as it is."""

    number: str
    currency: Literal["RUB"]
    payment_status: Literal["unpaid", "paid"]
    processed_count: int
    total_count: int
    total_kopecks: NonNegativeInt
    payer: Payer
    invoice: Invoice
    items: list[Item]

    @model_validator(mode="after")
    def check_totals(self):
        matched = [item for item in self.items if item.status == "matched"]
        if len({item.id for item in self.items}) != len(self.items):
            raise ValueError("item ids must be unique")
        if self.total_count != len(self.items) or self.processed_count != len(matched):
            raise ValueError("item counts do not match the items")
        if self.total_kopecks != sum(item.line_total_kopecks for item in matched):
            raise ValueError("total must equal the sum of matched lines")
        return self


class Order(Model):
    """The order for one demo state. Same shape as the frontend's Order type."""

    number: str
    stage: Stage
    payment: Payment
    payer: Payer
    invoice: Invoice | None
    items: list[Item]
