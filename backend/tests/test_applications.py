import io
import pytest
import docx
from reportlab.pdfgen import canvas
from fastapi.testclient import TestClient

from app.main import app
from app.core.config import settings

client = TestClient(app)


def create_in_memory_pdf(text: str = "Aakash Senior Software Engineer Python React FastAPI") -> bytes:
    """Generates a valid in-memory PDF document containing the specified text."""
    buf = io.BytesIO()
    p = canvas.Canvas(buf)
    p.drawString(100, 750, text)
    p.save()
    return buf.getvalue()


def create_in_memory_docx(text: str = "Priya Sharma Machine Learning Engineer PyTorch Scikit-Learn") -> bytes:
    """Generates a valid in-memory DOCX document containing the specified text."""
    doc = docx.Document()
    doc.add_heading("Candidate Resume", level=1)
    doc.add_paragraph(text)
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


# 1. Valid PDF upload
def test_submit_valid_pdf_application():
    pdf_bytes = create_in_memory_pdf("Candidate with 5 years full-stack experience in Python.")
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Aakash Gupta",
            "email": "aakash@example.com",
            "cover_letter": "I am passionate about recruitment integrity.",
        },
        files={
            "resume": ("resume.pdf", pdf_bytes, "application/pdf")
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "success"
    assert data["full_name"] == "Aakash Gupta"
    assert data["email"] == "aakash@example.com"
    assert data["has_cover_letter"] is True
    assert data["cover_letter_char_count"] > 0
    assert data["resume"]["filename"] == "resume.pdf"
    assert data["resume"]["format"] == "pdf"
    assert data["resume"]["word_count"] > 0
    assert "experience in Python" in data["extracted_text_preview"]


# 2. Valid DOCX upload
def test_submit_valid_docx_application():
    docx_bytes = create_in_memory_docx("Backend Engineer experienced with FastAPI and PostgreSQL.")
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Priya Sharma",
            "email": "priya.sharma@example.org",
        },
        files={
            "resume": ("resume.docx", docx_bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "success"
    assert data["full_name"] == "Priya Sharma"
    assert data["email"] == "priya.sharma@example.org"
    assert data["has_cover_letter"] is False
    assert data["resume"]["filename"] == "resume.docx"
    assert data["resume"]["format"] == "docx"
    assert "FastAPI and PostgreSQL" in data["extracted_text_preview"]


# 3. Invalid email format
def test_submit_invalid_email():
    pdf_bytes = create_in_memory_pdf("Some valid resume text.")
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Aakash Gupta",
            "email": "not-a-valid-email",
        },
        files={
            "resume": ("resume.pdf", pdf_bytes, "application/pdf")
        },
    )
    assert response.status_code == 422
    assert "Invalid email address format" in response.json()["detail"]


# 4. Missing required full_name
def test_submit_missing_full_name():
    pdf_bytes = create_in_memory_pdf("Some valid resume text.")
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "   ",
            "email": "valid@example.com",
        },
        files={
            "resume": ("resume.pdf", pdf_bytes, "application/pdf")
        },
    )
    assert response.status_code == 400
    assert "Full name is required" in response.json()["detail"]


# 5. Unsupported file format (e.g. .txt)
def test_submit_unsupported_format():
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Aakash Gupta",
            "email": "valid@example.com",
        },
        files={
            "resume": ("resume.txt", b"Plain text resume", "text/plain")
        },
    )
    assert response.status_code == 400
    assert "Unsupported file format" in response.json()["detail"]


# 6. Empty file (0 bytes)
def test_submit_empty_file():
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Aakash Gupta",
            "email": "valid@example.com",
        },
        files={
            "resume": ("resume.pdf", b"", "application/pdf")
        },
    )
    assert response.status_code == 400
    assert "empty (0 bytes)" in response.json()["detail"]


# 7. Corrupted file (missing PDF header)
def test_submit_corrupted_pdf():
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Aakash Gupta",
            "email": "valid@example.com",
        },
        files={
            "resume": ("resume.pdf", b"NOT_A_REAL_PDF_DATA", "application/pdf")
        },
    )
    assert response.status_code == 400
    assert "corrupted or not a valid PDF" in response.json()["detail"]


# 8. File size limit exceeded
def test_submit_file_exceeds_size_limit(monkeypatch):
    # Temporarily set max upload size to 100 bytes for testing
    monkeypatch.setattr(settings, "MAX_UPLOAD_SIZE_BYTES", 100)
    pdf_bytes = create_in_memory_pdf("This will exceed the 100 byte limit easily.")
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Aakash Gupta",
            "email": "valid@example.com",
        },
        files={
            "resume": ("resume.pdf", pdf_bytes, "application/pdf")
        },
    )
    assert response.status_code == 413
    assert "exceeds maximum allowed limit" in response.json()["detail"]


# 9. PII redaction – email addresses in resume text should be scrubbed
def test_pii_redaction_email_in_preview():
    pdf_bytes = create_in_memory_pdf("Contact me at secret@personal.com for references.")
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Privacy Test User",
            "email": "safe@example.com",
        },
        files={
            "resume": ("resume.pdf", pdf_bytes, "application/pdf")
        },
    )
    assert response.status_code == 201
    data = response.json()
    # The literal email must NOT appear in the preview
    assert "secret@personal.com" not in data["extracted_text_preview"]
    assert "[EMAIL REDACTED]" in data["extracted_text_preview"]
    # But the surrounding context must survive
    assert "Contact" in data["extracted_text_preview"]


# 10. PII redaction – phone numbers in resume text should be scrubbed
def test_pii_redaction_phone_in_preview():
    pdf_bytes = create_in_memory_pdf("Call me at +91 98765 43210 anytime.")
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Phone Test User",
            "email": "phone@example.com",
        },
        files={
            "resume": ("resume.pdf", pdf_bytes, "application/pdf")
        },
    )
    assert response.status_code == 201
    data = response.json()
    assert "98765" not in data["extracted_text_preview"]
    assert "[PHONE REDACTED]" in data["extracted_text_preview"]


# 11. Corrupted DOCX file (missing PK zip header)
def test_submit_corrupted_docx():
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Aakash Gupta",
            "email": "valid@example.com",
        },
        files={
            "resume": ("resume.docx", b"NOT_A_REAL_DOCX_DATA", "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
        },
    )
    assert response.status_code == 400
    assert "corrupted or not a valid DOCX" in response.json()["detail"]


# 12. DOCX without readable text
def test_submit_docx_empty_text():
    empty_doc = docx.Document()
    buf = io.BytesIO()
    empty_doc.save(buf)
    docx_bytes = buf.getvalue()

    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Aakash Gupta",
            "email": "valid@example.com",
        },
        files={
            "resume": ("resume.docx", docx_bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document")
        },
    )
    assert response.status_code == 400
    assert "no readable text" in response.json()["detail"]


# 13. CORS preflight on alternative dev ports (e.g. 5174)
def test_cors_preflight_dev_ports():
    for origin in ["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5174"]:
        response = client.options(
            "/api/v1/applications/submit",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "POST",
            },
        )
        assert response.status_code == 200
        assert response.headers.get("access-control-allow-origin") == origin


# 14. Privacy Audit: Zero Disk Retention, No Database Writes, and Sanitized Preview Only
def test_privacy_zero_disk_retention_and_sanitized_preview():
    import os
    files_before = set(os.listdir("."))
    
    long_text = "Contact user@secret.org or +1 (555) 987-6543. " + "Applicant confidential resume text. " * 20
    pdf_bytes = create_in_memory_pdf(long_text)
    
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Audit Applicant",
            "email": "audit@example.com",
            "cover_letter": "Cover letter for privacy audit verification.",
        },
        files={
            "resume": ("confidential_resume.pdf", pdf_bytes, "application/pdf")
        },
    )
    assert response.status_code == 201
    data = response.json()
    
    # 1. Zero disk persistence: directory state is identical
    files_after = set(os.listdir("."))
    assert files_before == files_after
    assert not os.path.exists("truhire.db")
    assert not os.path.exists("confidential_resume.pdf")
    
    # 2. Full raw extracted text is never exposed in response
    assert "extracted_text" not in data
    assert "extracted_text_preview" in data
    assert len(data["extracted_text_preview"]) <= 303  # 300 chars max + optional '...'
    
    # 3. PII in preview must be sanitized
    assert "user@secret.org" not in data["extracted_text_preview"]
    assert "987-6543" not in data["extracted_text_preview"]
    assert "[EMAIL REDACTED]" in data["extracted_text_preview"]
    assert "[PHONE REDACTED]" in data["extracted_text_preview"]
