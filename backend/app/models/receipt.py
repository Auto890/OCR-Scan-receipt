import uuid
from sqlalchemy import Column, String, Date, Numeric, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import enum
from app.db.database import Base

class ReceiptStatus(str, enum.Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    MANUAL_REQUIRED = "MANUAL_REQUIRED"

class Receipt(Base):
    __tablename__ = "receipts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True) # Optional for now
    file_url = Column(String, nullable=True)
    vendor_name = Column(String, nullable=True)
    receipt_date = Column(Date, nullable=True)
    total_amount = Column(Numeric(10, 2), nullable=True)
    currency = Column(String, default="THB")
    payment_method = Column(String, nullable=True)
    status = Column(Enum(ReceiptStatus), default=ReceiptStatus.PENDING)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    items = relationship("Item", back_populates="receipt", cascade="all, delete-orphan")
    ocr_log = relationship("OCRLog", back_populates="receipt", uselist=False, cascade="all, delete-orphan")
