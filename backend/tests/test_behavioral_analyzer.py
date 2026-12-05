import io
import json
from reportlab.pdfgen import canvas
from fastapi.testclient import TestClient

from app.main import app
from app.services.behavioral_analyzer import (
    BEHAVIORAL_DISCLAIMER,
    analyze_behavioral_signals,
)

client = TestClient(app)


def _make_pdf(text: str = "Candidate resume content for behavioral integration test.") -> bytes:
    buf = io.BytesIO()
    p = canvas.Canvas(buf)
    p.drawString(50, 750, text)
    p.save()
    return buf.getvalue()


def test_typical_human_interaction():
    telemetry = json.dumps({
        "elapsed_ms": 24500,
        "focus_count": 4,
        "keystroke_count": 48,
        "paste_count": 1,
        "pointer_or_keyboard_activity": True,
    })
    res = analyze_behavioral_signals(website="", raw_telemetry=telemetry)
    assert res.overall_observation == "Typical Human Interaction"
    assert res.disclaimer == BEHAVIORAL_DISCLAIMER
    assert len(res.indicators) == 3
    assert all(ind.observation_level == "Typical Human Interaction" for ind in res.indicators)
    assert all(ind.limitation_note for ind in res.indicators)


def test_triggered_honeypot():
    telemetry = json.dumps({
        "elapsed_ms": 15000,
        "focus_count": 3,
        "keystroke_count": 20,
        "paste_count": 0,
        "pointer_or_keyboard_activity": True,
    })
    res = analyze_behavioral_signals(website="https://spam-bot.example", raw_telemetry=telemetry)
    assert res.overall_observation == "Automated Submission Indicators Detected"
    honeypot = next(i for i in res.indicators if "Honeypot" in i.indicator_name)
    assert honeypot.observation_level == "Automated Submission Indicators Detected"


def test_fast_submission_flagged():
    telemetry = json.dumps({
        "elapsed_ms": 1200,
        "focus_count": 2,
        "keystroke_count": 10,
        "paste_count": 0,
        "pointer_or_keyboard_activity": True,
    })
    res = analyze_behavioral_signals(website="", raw_telemetry=telemetry)
    assert res.overall_observation == "Unusual Timing or Interaction Signals"
    timing = next(i for i in res.indicators if "Timing" in i.indicator_name)
    assert timing.observation_level == "Unusual Timing or Interaction Signals"


def test_zero_interaction_and_paste_only():
    zero_telemetry = json.dumps({
        "elapsed_ms": 10000,
        "focus_count": 0,
        "keystroke_count": 0,
        "paste_count": 0,
        "pointer_or_keyboard_activity": False,
    })
    res_zero = analyze_behavioral_signals(website="", raw_telemetry=zero_telemetry)
    assert res_zero.overall_observation == "Unusual Timing or Interaction Signals"

    paste_only = json.dumps({
        "elapsed_ms": 8000,
        "focus_count": 2,
        "keystroke_count": 0,
        "paste_count": 3,
        "pointer_or_keyboard_activity": True,
    })
    res_paste = analyze_behavioral_signals(website="", raw_telemetry=paste_only)
    assert res_paste.overall_observation == "Unusual Timing or Interaction Signals"


def test_missing_negative_and_malformed_telemetry():
    res_missing = analyze_behavioral_signals(website="", raw_telemetry=None)
    assert res_missing.overall_observation == "Limited Telemetry Available"

    res_malformed = analyze_behavioral_signals(website="", raw_telemetry="{not-valid-json")
    assert res_malformed.overall_observation == "Limited Telemetry Available"

    res_negative = analyze_behavioral_signals(
        website="",
        raw_telemetry=json.dumps({
            "elapsed_ms": -50,
            "focus_count": -1,
            "keystroke_count": 5,
            "paste_count": 0,
            "pointer_or_keyboard_activity": True,
        }),
    )
    assert res_negative.overall_observation == "Limited Telemetry Available"


def test_multi_signal_fast_plus_zero_interaction():
    telemetry = json.dumps({
        "elapsed_ms": 400,
        "focus_count": 0,
        "keystroke_count": 0,
        "paste_count": 0,
        "pointer_or_keyboard_activity": False,
    })
    res = analyze_behavioral_signals(website="", raw_telemetry=telemetry)
    assert res.overall_observation == "Automated Submission Indicators Detected"


def test_api_submit_behavioral_integration_and_non_blocking_honeypot():
    pdf_bytes = _make_pdf()
    human_telemetry = json.dumps({
        "elapsed_ms": 18000,
        "focus_count": 4,
        "keystroke_count": 32,
        "paste_count": 0,
        "pointer_or_keyboard_activity": True,
    })
    ok_res = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Aakash Gupta",
            "email": "aakash@example.com",
            "website": "",
            "telemetry": human_telemetry,
        },
        files={"resume": ("resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert ok_res.status_code == 201
    ok_data = ok_res.json()
    assert ok_data["behavioral_analysis"]["overall_observation"] == "Typical Human Interaction"
    assert ok_data["behavioral_analysis"]["disclaimer"] == BEHAVIORAL_DISCLAIMER

    # Triggered honeypot must NOT reject the HTTP submission
    bot_res = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Bot User",
            "email": "bot@example.com",
            "website": "http://spam.example",
            "telemetry": human_telemetry,
        },
        files={"resume": ("resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert bot_res.status_code == 201
    assert bot_res.json()["behavioral_analysis"]["overall_observation"] == "Automated Submission Indicators Detected"


def test_api_v1_status_reports_bot_detection_active():
    res = client.get("/api/v1/status")
    assert res.status_code == 200
    assert res.json()["modules"]["bot_detection_signals"] == "active"
