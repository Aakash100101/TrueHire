import uuid
from datetime import datetime, timezone
from typing import Any, Dict, Optional

from sqlalchemy import Boolean, DateTime, Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.database import Base


class ApplicationRecord(Base):
    """
    Privacy-preserving application record.
    Stores metadata and structured analysis JSON only—never raw resume/cover-letter text or file bytes.
    """

    __tablename__ = "applications"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    full_name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(254), nullable=False)

    resume_filename: Mapped[str] = mapped_column(String(255), nullable=False)
    resume_file_type: Mapped[str] = mapped_column(String(16), nullable=False)
    resume_word_count: Mapped[int] = mapped_column(Integer, nullable=False)
    resume_char_count: Mapped[int] = mapped_column(Integer, nullable=False)

    has_cover_letter: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    cover_letter_word_count: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    writing_overall_observation: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    behavioral_overall_observation: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    writing_analysis_json: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)
    behavioral_analysis_json: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=False)

    review_status: Mapped[str] = mapped_column(
        String(32), nullable=False, default="pending_review", index=True
    )
    recruiter_notes: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        default=lambda: datetime.now(timezone.utc),
        index=True,
    )
