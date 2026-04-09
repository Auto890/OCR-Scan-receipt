from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from datetime import date

from app.schemas.category import CategoryResponse

class ItemBase(BaseModel):
    name: str
    quantity: int = 1
    unit_price: Optional[float] = None
    total_price: Optional[float] = None
    category_id: Optional[UUID] = None

class ItemCreate(ItemBase):
    pass

class ItemUpdate(ItemBase):
    name: Optional[str] = None
    quantity: Optional[int] = None

class ItemResponse(ItemBase):
    id: UUID
    receipt_id: UUID
    category: Optional[CategoryResponse] = None

    class Config:
        from_attributes = True
