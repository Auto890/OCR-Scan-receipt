from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from typing import List
from uuid import UUID

from app.db.database import get_db
from app.models.receipt import Receipt, ReceiptStatus
from app.models.item import Item
from app.models.ocr_log import OCRLog
from app.schemas.receipt import ReceiptResponse, ReceiptUpdate
from app.services.ocr_service import extract_receipt_data
from app.services.parser import parse_ocr_response
from app.services.classifier import categorize_items

import datetime

router = APIRouter(prefix="/receipts", tags=["receipts"])

@router.post("/upload", response_model=ReceiptResponse)
async def upload_receipt(file: UploadFile = File(...), db: Session = Depends(get_db)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File provided is not an image.")
    
    # Read image contents
    contents = await file.read()
    
    # 1. OCR Service
    raw_text, confidence = extract_receipt_data(contents, file.content_type)
    
    # 2. Parser
    parsed_data = parse_ocr_response(raw_text)
    
    # 3. Classifier
    categorized_items = categorize_items(db, parsed_data.get("items", []))
    
    # 4. Determine status based on confidence
    # (Simplified validation layer)
    status = ReceiptStatus.APPROVED if confidence >= 0.90 else ReceiptStatus.PENDING
    if confidence < 0.70:
        status = ReceiptStatus.MANUAL_REQUIRED

    try:
        # Save to DB
        receipt_date = None
        if parsed_data.get("receipt_date"):
            try:
                receipt_date = datetime.datetime.strptime(parsed_data["receipt_date"], "%Y-%m-%d").date()
            except ValueError:
                pass

        new_receipt = Receipt(
            vendor_name=parsed_data.get("vendor_name"),
            receipt_date=receipt_date,
            total_amount=parsed_data.get("total_amount"),
            currency=parsed_data.get("currency", "THB"),
            payment_method=parsed_data.get("payment_method"),
            status=status
        )
        db.add(new_receipt)
        db.flush() # To get receipt ID
        
        # Add Items
        for item_data in categorized_items:
            new_item = Item(
                receipt_id=new_receipt.id,
                category_id=item_data.get("category_id"),
                name=item_data.get("name", "Unknown Item"),
                quantity=item_data.get("quantity", 1),
                unit_price=item_data.get("unit_price", 0.0),
                total_price=item_data.get("total_price", 0.0)
            )
            db.add(new_item)
            
        # Add OCR Log
        new_log = OCRLog(
            receipt_id=new_receipt.id,
            raw_text=raw_text,
            parsed_json=parsed_data,
            confidence_score=confidence,
            engine_used="gemini-1.5-flash"
        )
        db.add(new_log)
        
        db.commit()
        db.refresh(new_receipt)
        
        return new_receipt
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/", response_model=List[ReceiptResponse])
def get_receipts(db: Session = Depends(get_db)):
    return db.query(Receipt).order_by(Receipt.created_at.desc()).all()


@router.get("/{receipt_id}", response_model=ReceiptResponse)
def get_receipt(receipt_id: UUID, db: Session = Depends(get_db)):
    receipt = db.query(Receipt).filter(Receipt.id == receipt_id).first()
    if not receipt:
        raise HTTPException(status_code=404, detail="Receipt not found")
    return receipt

@router.delete("/{receipt_id}")
def delete_receipt(receipt_id: UUID, db: Session = Depends(get_db)):
    receipt = db.query(Receipt).filter(Receipt.id == receipt_id).first()
    if not receipt:
        raise HTTPException(status_code=404, detail="Receipt not found")
    
    db.delete(receipt)
    db.commit()
    return {"message": "Receipt deleted"}
