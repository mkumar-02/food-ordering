from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, computed_field


class MenuItemInOrder(BaseModel):
    id: int
    name: str

    model_config = ConfigDict(from_attributes=True)


class CustomerInOrder(BaseModel):
    id: int
    username: str
    email: str

    model_config = ConfigDict(from_attributes=True)


class RestaurantInOrder(BaseModel):
    id: int
    name: str
    cuisine: str
    address: str

    model_config = ConfigDict(from_attributes=True)


class OrderItemCreate(BaseModel):
    menu_item_id: int
    quantity: int = Field(ge=1)


class OrderCreate(BaseModel):
    restaurant_id: int
    items: list[OrderItemCreate] = Field(min_length=1)


class OrderItemResponse(BaseModel):
    id: int
    menu_item_id: int
    quantity: int
    unit_price: Decimal
    menu_item: MenuItemInOrder | None = None

    @computed_field
    @property
    def price(self) -> Decimal:
        return self.unit_price

    @computed_field
    @property
    def subtotal(self) -> Decimal:
        return self.unit_price * self.quantity

    model_config = ConfigDict(from_attributes=True)


class OrderResponse(BaseModel):
    id: int
    customer_id: int
    restaurant_id: int
    total_amount: Decimal
    status: str
    created_at: datetime
    items: list[OrderItemResponse] = []

    customer: CustomerInOrder | None = None
    restaurant: RestaurantInOrder | None = None

    model_config = ConfigDict(from_attributes=True, arbitrary_types_allowed=True)


class OrderStatusUpdate(BaseModel):
    status: Literal[
        "confirmed",
        "preparing",
        "out_for_delivery",
        "delivered"
    ]
