import uuid
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.db.database import Base

class OCRLog(Base):
    __tablename__ = "ocr_logs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    receipt_id = Column(UUID(as_uuid=True), ForeignKey("receipts.id"), nullable=False)
    raw_text = Column(Text, nullable=True)
    parsed_json = Column(JSONB, nullable=True)
    confidence_score = Column(Float, nullable=True)
    engine_used = Column(String, nullable=True)
    processed_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    receipt = relationship("Receipt", back_populates="ocr_log")
