from pydantic import BaseModel
from typing import Optional, List
from uuid import UUID
from datetime import date, datetime
from app.models.receipt import ReceiptStatus
from app.schemas.item import ItemResponse, ItemCreate

class ReceiptBase(BaseModel):
    vendor_name: Optional[str] = None
    receipt_date: Optional[date] = None
    total_amount: Optional[float] = None
    currency: str = "THB"
    payment_method: Optional[str] = None
    status: ReceiptStatus = ReceiptStatus.PENDING

class ReceiptCreate(ReceiptBase):
    pass

class ReceiptUpdate(ReceiptBase):
    pass

class ReceiptResponse(ReceiptBase):
    id: UUID
    user_id: Optional[UUID] = None
    file_url: Optional[str] = None
    created_at: datetime
    items: List[ItemResponse] = []

    class Config:
        from_attributes = True

class DashboardSummaryResponse(BaseModel):
    total_expenses: float
    receipt_count: int
    category_breakdown: List[dict] # { "category_id": "uuid", "name": "Food", "amount": 100 }
