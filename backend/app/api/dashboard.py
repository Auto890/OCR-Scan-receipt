from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict

from app.db.database import get_db
from app.models.receipt import Receipt
from app.models.item import Item
from app.models.category import Category
from app.schemas.receipt import DashboardSummaryResponse

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("/summary", response_model=DashboardSummaryResponse)
def get_summary(db: Session = Depends(get_db)):
    # 1. Total expenses
    total_expenses = db.query(func.sum(Receipt.total_amount)).scalar() or 0.0
    
    # 2. Receipt count
    receipt_count = db.query(Receipt).count()
    
    # 3. Category breakdown
    # Join items and categories, group by category name, sum total_price
    breakdown_query = (
        db.query(Category.id, Category.name, func.sum(Item.total_price).label("amount"))
        .join(Item, Item.category_id == Category.id)
        .group_by(Category.id, Category.name)
        .all()
    )
    
    category_breakdown = [
        {"category_id": str(row.id), "name": row.name, "amount": float(row.amount or 0)} 
        for row in breakdown_query
    ]
    
    return DashboardSummaryResponse(
        total_expenses=float(total_expenses),
        receipt_count=receipt_count,
        category_breakdown=category_breakdown
    )
