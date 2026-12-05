import io
import json
from reportlab.pdfgen import canvas
from fastapi.testclient import TestClient

from app.main import app
from app.models.application import ApplicationRecord

client = TestClient(app)


def _make_pdf(text: str) -> bytes:
    buf = io.BytesIO()
    p = canvas.Canvas(buf)
    y = 750
    for line in text.split("\n"):
        p.drawString(50, y, line)
        y -= 15
    p.save()
    return buf.getvalue()


def _submit_sample(
    name: str = "Aakash Gupta",
    email: str = "aakash@example.com",
    resume_text: str = (
        "Senior Engineer building distributed Python APIs.\n"
        "Cut p95 latency by thirty-five percent across production endpoints by introducing Redis read-through caching and query batching.\n"
        "Led migration from legacy cron jobs to FastAPI background workers.\n"
        "Collaborated closely with security engineers on defensive file validation, memory stream limits, and automated regression suites.\n"
        "Mentored junior developers."
    ),
    cover_letter: str = "",
    website: str = "",
    elapsed_ms: int = 18000,
):
    telemetry = json.dumps({
        "elapsed_ms": elapsed_ms,
        "focus_count": 4,
        "keystroke_count": 30,
        "paste_count": 0,
        "pointer_or_keyboard_activity": True,
    })
    data = {
        "full_name": name,
        "email": email,
        "website": website,
        "telemetry": telemetry,
    }
    if cover_letter:
        data["cover_letter"] = cover_letter
    return client.post(
        "/api/v1/applications/submit",
        data=data,
        files={"resume": ("resume.pdf", _make_pdf(resume_text), "application/pdf")},
    )


def test_submit_persists_metadata_without_raw_text(isolated_test_db):
    secret_phrase = "CONFIDENTIAL_UNIQUE_RESUME_SENTENCE_DO_NOT_STORE_998877"
    resume_text = (
        f"{secret_phrase} in distributed Python systems.\n"
        "Built high-throughput ingestion pipelines for enterprise healthcare clients.\n"
        "Automated schema checks across staging environments.\n"
        "Mentored four engineers."
    )
    res = _submit_sample(resume_text=resume_text, cover_letter="Short cover letter note.")
    assert res.status_code == 201
    payload = res.json()
    app_id = payload["application_id"]
    assert app_id

    with isolated_test_db() as db:
        row = db.get(ApplicationRecord, app_id)
        assert row is not None
        assert row.full_name == "Aakash Gupta"
        assert row.resume_filename == "resume.pdf"
        assert row.resume_file_type == "pdf"
        assert row.has_cover_letter is True
        assert row.cover_letter_word_count == 4
        assert row.review_status == "pending_review"
        # Verify raw resume text is NOT persisted in the DB
        serialized = json.dumps({
            "writing": row.writing_analysis_json,
            "behavioral": row.behavioral_analysis_json,
            "notes": row.recruiter_notes,
        })
        assert secret_phrase not in serialized


def test_list_applications_pagination_and_filters():
    r1 = _submit_sample(name="Candidate One", email="one@example.com")
    r2 = _submit_sample(name="Candidate Two", email="two@example.com", website="http://bot.example")
    assert r1.status_code == 201
    assert r2.status_code == 201

    # Default list returns newest first
    list_res = client.get("/api/v1/applications")
    assert list_res.status_code == 200
    body = list_res.json()
    assert body["total"] == 2
    assert len(body["items"]) == 2
    assert body["items"][0]["full_name"] == "Candidate Two"

    # Filter by behavioral observation
    bot_only = client.get(
        "/api/v1/applications",
        params={"behavioral_observation": "Automated Submission Indicators Detected"},
    )
    assert bot_only.status_code == 200
    assert bot_only.json()["total"] == 1
    assert bot_only.json()["items"][0]["full_name"] == "Candidate Two"

    # Pagination limit/offset
    page = client.get("/api/v1/applications", params={"limit": 1, "offset": 1})
    assert page.status_code == 200
    assert page.json()["total"] == 2
    assert len(page.json()["items"]) == 1
    assert page.json()["items"][0]["full_name"] == "Candidate One"


def test_get_application_detail_and_404():
    submit_res = _submit_sample()
    app_id = submit_res.json()["application_id"]

    detail_res = client.get(f"/api/v1/applications/{app_id}")
    assert detail_res.status_code == 200
    detail = detail_res.json()
    assert detail["id"] == app_id
    assert detail["writing_analysis"]["resume"]["document_type"] == "resume"
    assert detail["behavioral_analysis"]["overall_observation"] == "Typical Human Interaction"

    missing_res = client.get("/api/v1/applications/non-existent-id")
    assert missing_res.status_code == 404


def test_update_recruiter_review_status_and_validation():
    submit_res = _submit_sample()
    app_id = submit_res.json()["application_id"]

    patch_res = client.patch(
        f"/api/v1/applications/{app_id}/review",
        json={"review_status": "shortlisted", "recruiter_notes": "Strong Python systems background."},
    )
    assert patch_res.status_code == 200
    updated = patch_res.json()
    assert updated["review_status"] == "shortlisted"
    assert updated["recruiter_notes"] == "Strong Python systems background."

    # Invalid status rejected by Pydantic Literal validation
    bad_res = client.patch(
        f"/api/v1/applications/{app_id}/review",
        json={"review_status": "auto_rejected"},
    )
    assert bad_res.status_code == 422

    # Missing ID returns 404
    missing_patch = client.patch(
        "/api/v1/applications/does-not-exist/review",
        json={"review_status": "reviewed"},
    )
    assert missing_patch.status_code == 404


def test_health_and_status_report_database_active():
    health = client.get("/health")
    assert health.status_code == 200
    assert health.json()["database"] == "connected"

    v1_status = client.get("/api/v1/status")
    assert v1_status.status_code == 200
    assert v1_status.json()["modules"]["database_persistence"] == "active"
