import os
import re
from datetime import datetime, timezone
from typing import Optional
from email_validator import validate_email, EmailNotValidError
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.database import get_db
from app.models.application import ApplicationRecord
from app.schemas.application import (
    ApplicationDetailResponse,
    ApplicationListResponse,
    ApplicationReviewUpdate,
    ApplicationSubmissionResponse,
    ApplicationSummary,
    ApplicationWritingAnalysis,
    BehavioralAnalysis,
    ResumeMetadata,
    ReviewStatus,
)
from app.services.document_parser import parse_resume_document, DocumentParsingError
from app.services.writing_analyzer import MANDATORY_DISCLAIMER, analyze_writing_patterns
from app.services.behavioral_analyzer import analyze_behavioral_signals


def redact_pii(text: str) -> str:
    """
    Scrubs common PII patterns from text before exposing it to the client.
    Redacts:
      - Email addresses        → [EMAIL REDACTED]
      - Phone numbers (7-15 digit patterns with optional country code) → [PHONE REDACTED]
    The full extracted text is kept in memory for downstream AI scoring;
    only the *preview* returned in the API response is sanitised.
    """
    # Redact email addresses
    text = re.sub(
        r'[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}',
        '[EMAIL REDACTED]',
        text,
    )
    # Redact phone numbers: international & domestic patterns
    # Matches optional +country-code, separators (spaces, dashes, dots, parens)
    text = re.sub(
        r'(?<!\d)(\+?\d{1,3}[\s.\-]?)?(\(?\d{2,4}\)?[\s.\-]?){1,3}\d{3,4}(?!\d)',
        '[PHONE REDACTED]',
        text,
    )
    return text

router = APIRouter(prefix="/applications", tags=["Applications"])


@router.post(
    "/submit",
    response_model=ApplicationSubmissionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Submit candidate application and extract resume text in memory",
)
async def submit_application(
    full_name: str = Form(..., description="Candidate full name"),
    email: str = Form(..., description="Candidate contact email"),
    cover_letter: Optional[str] = Form(None, description="Optional candidate cover letter text"),
    website: Optional[str] = Form(None, description="Concealed honeypot field"),
    telemetry: Optional[str] = Form(None, description="Optional lightweight JSON interaction telemetry"),
    resume: UploadFile = File(..., description="Resume file in PDF or DOCX format"),
    db: Session = Depends(get_db),
):
    """
    Ingests an applicant submission, defensively validates input fields,
    and extracts text from PDF or DOCX files strictly in memory.
    Candidate PII and documents are NOT permanently persisted in this phase.
    """
    try:
        # 1. Validate full name
        clean_name = full_name.strip()
        if not clean_name:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Full name is required and cannot be blank.",
            )
        if len(clean_name) > 100:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Full name cannot exceed 100 characters.",
            )

        # 2. Validate email address
        clean_email = email.strip()
        if not clean_email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email address is required.",
            )
        try:
            # Check syntax without DNS deliverability check for speed & offline reliability
            email_info = validate_email(clean_email, check_deliverability=False)
            normalized_email = email_info.normalized
        except EmailNotValidError as exc:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Invalid email address format: {str(exc)}",
            )

        # 3. Validate resume presence and extension
        if not resume or not resume.filename:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Resume file upload is required.",
            )
        
        _, ext = os.path.splitext(resume.filename.lower())
        if ext not in settings.ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported file format '{ext}'. Only {', '.join(settings.ALLOWED_EXTENSIONS)} documents are accepted.",
            )

        # 4. Read file into memory and check size limit
        try:
            file_bytes = await resume.read()
        except Exception as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Failed to read uploaded file: {str(exc)}",
            )

        if len(file_bytes) == 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded resume file is completely empty (0 bytes).",
            )

        if len(file_bytes) > settings.MAX_UPLOAD_SIZE_BYTES:
            max_mb = settings.MAX_UPLOAD_SIZE_BYTES / (1024 * 1024)
            actual_mb = round(len(file_bytes) / (1024 * 1024), 2)
            raise HTTPException(
                status_code=413,
                detail=f"File size ({actual_mb} MB) exceeds maximum allowed limit of {max_mb:.1f} MB.",
            )

        # 5. Extract text from document in memory using pdfplumber / python-docx
        try:
            parsed = parse_resume_document(
                filename=resume.filename,
                file_bytes=file_bytes,
                max_size_bytes=settings.MAX_UPLOAD_SIZE_BYTES,
            )
        except DocumentParsingError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=str(exc),
            )

        # 6. Process cover letter if provided
        clean_cover_letter = (cover_letter or "").strip()

        # 7. Generate safe snippet preview (first 300 characters) with PII redacted
        extracted_text = parsed["extracted_text"]
        redacted_text = redact_pii(extracted_text)
        preview = redacted_text[:300].strip()
        if len(redacted_text) > 300:
            preview += "..."

        # 8. Analyze resume and optional cover letter independently in memory
        resume_analysis = analyze_writing_patterns(
            extracted_text,
            document_type="resume",
            sanitize_fn=redact_pii,
        )
        cover_letter_analysis = (
            analyze_writing_patterns(
                clean_cover_letter,
                document_type="cover_letter",
                sanitize_fn=redact_pii,
            )
            if clean_cover_letter
            else None
        )
        writing_analysis = ApplicationWritingAnalysis(
            resume=resume_analysis,
            cover_letter=cover_letter_analysis,
            disclaimer=MANDATORY_DISCLAIMER,
        )
        behavioral_analysis = analyze_behavioral_signals(
            website=website,
            raw_telemetry=telemetry,
        )

        # 9. Persist privacy-preserving metadata and structured analysis only (no raw text/files)
        cover_letter_word_count = len(clean_cover_letter.split()) if clean_cover_letter else None
        record = ApplicationRecord(
            full_name=clean_name,
            email=normalized_email,
            resume_filename=parsed["filename"],
            resume_file_type=parsed["format"],
            resume_word_count=parsed["word_count"],
            resume_char_count=parsed["char_count"],
            has_cover_letter=bool(clean_cover_letter),
            cover_letter_word_count=cover_letter_word_count,
            writing_overall_observation=resume_analysis.overall_observation,
            behavioral_overall_observation=behavioral_analysis.overall_observation,
            writing_analysis_json=writing_analysis.model_dump(),
            behavioral_analysis_json=behavioral_analysis.model_dump(),
        )
        db.add(record)
        db.commit()
        db.refresh(record)

        return ApplicationSubmissionResponse(
            status="success",
            message="Application received and resume text successfully extracted in memory.",
            application_id=record.id,
            full_name=clean_name,
            email=normalized_email,
            has_cover_letter=bool(clean_cover_letter),
            cover_letter_char_count=len(clean_cover_letter),
            resume=ResumeMetadata(
                filename=parsed["filename"],
                format=parsed["format"],
                file_size_bytes=parsed["file_size_bytes"],
                char_count=parsed["char_count"],
                word_count=parsed["word_count"],
            ),
            extracted_text_preview=preview,
            writing_analysis=writing_analysis,
            behavioral_analysis=behavioral_analysis,
            timestamp=record.created_at.isoformat(),
        )
    finally:
        await resume.close()


def _to_summary(record: ApplicationRecord) -> ApplicationSummary:
    return ApplicationSummary(
        id=record.id,
        full_name=record.full_name,
        email=record.email,
        resume_filename=record.resume_filename,
        resume_file_type=record.resume_file_type,
        resume_word_count=record.resume_word_count,
        resume_char_count=record.resume_char_count,
        has_cover_letter=record.has_cover_letter,
        cover_letter_word_count=record.cover_letter_word_count,
        writing_overall_observation=record.writing_overall_observation,
        behavioral_overall_observation=record.behavioral_overall_observation,
        review_status=record.review_status,
        recruiter_notes=record.recruiter_notes,
        created_at=record.created_at.isoformat(),
    )


def _to_detail(record: ApplicationRecord) -> ApplicationDetailResponse:
    return ApplicationDetailResponse(
        **_to_summary(record).model_dump(),
        writing_analysis=ApplicationWritingAnalysis(**record.writing_analysis_json),
        behavioral_analysis=BehavioralAnalysis(**record.behavioral_analysis_json),
    )


@router.get(
    "",
    response_model=ApplicationListResponse,
    summary="List persisted application summaries for recruiter review",
)
def list_applications(
    writing_observation: Optional[str] = Query(None, description="Filter by writing overall observation"),
    behavioral_observation: Optional[str] = Query(None, description="Filter by behavioral overall observation"),
    review_status: Optional[ReviewStatus] = Query(None, description="Filter by recruiter review status"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    filters = []
    if writing_observation:
        filters.append(ApplicationRecord.writing_overall_observation == writing_observation)
    if behavioral_observation:
        filters.append(ApplicationRecord.behavioral_overall_observation == behavioral_observation)
    if review_status:
        filters.append(ApplicationRecord.review_status == review_status)

    total = db.scalar(select(func.count()).select_from(ApplicationRecord).where(*filters)) or 0
    rows = db.scalars(
        select(ApplicationRecord)
        .where(*filters)
        .order_by(ApplicationRecord.created_at.desc())
        .offset(offset)
        .limit(limit)
    ).all()

    return ApplicationListResponse(
        total=total,
        limit=limit,
        offset=offset,
        items=[_to_summary(r) for r in rows],
    )


@router.get(
    "/{application_id}",
    response_model=ApplicationDetailResponse,
    summary="Retrieve full stored metadata and analysis for an application",
)
def get_application(application_id: str, db: Session = Depends(get_db)):
    record = db.get(ApplicationRecord, application_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Application '{application_id}' not found.",
        )
    return _to_detail(record)


@router.patch(
    "/{application_id}/review",
    response_model=ApplicationDetailResponse,
    summary="Update human recruiter review status and notes",
)
def update_application_review(
    application_id: str,
    payload: ApplicationReviewUpdate,
    db: Session = Depends(get_db),
):
    record = db.get(ApplicationRecord, application_id)
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Application '{application_id}' not found.",
        )

    record.review_status = payload.review_status
    if payload.recruiter_notes is not None:
        record.recruiter_notes = payload.recruiter_notes.strip() or None
    db.commit()
    db.refresh(record)
    return _to_detail(record)
