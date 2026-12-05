import io
from reportlab.pdfgen import canvas
from fastapi.testclient import TestClient

from app.main import app
from app.api.v1.applications import redact_pii
from app.services.writing_analyzer import (
    MANDATORY_DISCLAIMER,
    analyze_writing_patterns,
)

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


def test_empty_text_returns_insufficient():
    res = analyze_writing_patterns("", "resume")
    assert res.overall_observation == "Insufficient Text for Analysis"
    assert res.word_count == 0
    assert res.sentence_count == 0
    assert res.indicators == []
    assert res.disclaimer == MANDATORY_DISCLAIMER


def test_insufficient_text_guardrail():
    res = analyze_writing_patterns("Short resume. Only ten words here. Not enough text.", "cover_letter")
    assert res.overall_observation == "Insufficient Text for Analysis"
    assert res.document_type == "cover_letter"
    assert res.disclaimer == MANDATORY_DISCLAIMER


def test_malformed_punctuation_only_input():
    res = analyze_writing_patterns("... --- !!! ??? *** ### 12345 67890", "resume")
    assert res.overall_observation == "Insufficient Text for Analysis"
    assert res.word_count == 0
    assert res.sentence_count == 0


def test_natural_writing_observed():
    natural_text = (
        "Built a distributed telemetry collector in Go that cut ingestion latency by forty percent. "
        "Earlier, I maintained legacy billing scripts for small retail clients across three regions. "
        "When our primary database hit connection limits during holiday traffic, I redesigned the pooling layer and wrote automated failover checks. "
        "Outside work, I mentor junior engineers on debugging memory leaks and reading flame graphs. "
        "My recent project focused on streaming invoice PDFs directly from object storage without temporary disk buffers."
    )
    res = analyze_writing_patterns(natural_text, "resume")
    assert res.overall_observation == "Natural Variation Observed"
    assert len(res.indicators) == 5
    for ind in res.indicators:
        assert ind.finding
        assert ind.explanation
        assert ind.limitation_note


def test_uniform_sentence_rhythm_flagged():
    # 6 sentences each with 10 words -> CV = 0.0 -> Elevated Repetition on rhythm
    uniform_text = (
        "I built a fast web service for the retail team. "
        "I wrote clean unit tests for the billing API module. "
        "I deployed the docker container onto our staging cloud cluster. "
        "I reviewed pull requests from junior engineers every single morning. "
        "I updated the schema migration scripts before the Friday release. "
        "I monitored latency metrics across all regional database read replicas."
    )
    res = analyze_writing_patterns(uniform_text, "resume")
    rhythm = next(i for i in res.indicators if "Rhythm" in i.indicator_name)
    assert rhythm.observation_level == "Elevated Repetition"
    assert "CV 0.00" in rhythm.measured_value


def test_repetitive_vocabulary_and_ngrams():
    repetitive_text = (
        "Managed cloud platform operations and cloud platform deployments for enterprise cloud platform teams. "
        "Delivered cloud platform automation and cloud platform monitoring across cloud platform environments. "
        "Optimized cloud platform reliability while scaling cloud platform services for global cloud platform users. "
        "Led cloud platform migrations and documented cloud platform workflows for internal engineering groups."
    )
    res = analyze_writing_patterns(repetitive_text, "resume")
    lex = next(i for i in res.indicators if "Lexical" in i.indicator_name)
    ngram = next(i for i in res.indicators if "N-Gram" in i.indicator_name)
    assert lex.observation_level in ("Moderate Pattern Overlap", "Elevated Repetition")
    assert ngram.observation_level == "Elevated Repetition"
    assert any("cloud platform" in e for e in ngram.evidence)


def test_repeated_openings_and_transitions():
    text = (
        "Additionally, I designed reliable backend services for high-volume retail customers. "
        "Additionally, I configured automated deployment pipelines across multiple staging clusters. "
        "Furthermore, I collaborated with product managers on quarterly roadmap planning. "
        "Furthermore, I mentored junior developers on Python testing best practices. "
        "Moreover, I documented API contracts for external partner integrations."
    )
    res = analyze_writing_patterns(text, "cover_letter")
    rep = next(i for i in res.indicators if "Opening" in i.indicator_name)
    assert rep.observation_level == "Elevated Repetition"
    assert any("additionally" in e.lower() for e in rep.evidence)


def test_formulaic_single_match_not_elevated():
    single_match_text = (
        "I have a proven track record of shipping reliable backend systems for healthcare teams. "
        "Last year, I migrated twelve legacy batch jobs to asynchronous workers using Python. "
        "When customer traffic doubled in November, I tuned database indexes and eliminated slow queries. "
        "I enjoy pairing with designers to simplify complex onboarding workflows for new users."
    )
    res = analyze_writing_patterns(single_match_text, "cover_letter")
    formulaic = next(i for i in res.indicators if "Formulaic" in i.indicator_name)
    assert formulaic.observation_level == "Natural Variation Observed"
    assert "1 match(es)" in formulaic.measured_value


def test_formulaic_multiple_matches_elevated():
    multi_match_text = (
        "As a results-driven professional with a proven track record, I thrive in a dynamic environment. "
        "I consistently delve into complex challenges and deliver outcomes that are a testament to my dedication. "
        "In any fast-paced environment, I leverage cutting-edge tools to exceed expectations every quarter. "
        "I am passionate about excellence and always think outside the box when solving problems."
    )
    res = analyze_writing_patterns(multi_match_text, "cover_letter")
    formulaic = next(i for i in res.indicators if "Formulaic" in i.indicator_name)
    assert formulaic.observation_level == "Elevated Repetition"


def test_pii_redacted_in_evidence():
    text_with_pii = (
        "Contact candidate@example.com or 555-123-4567 for references regarding this proven track record. "
        "Furthermore, I built scalable Python services for enterprise analytics teams across Europe. "
        "Furthermore, I led database migrations and improved query latency by thirty percent overall. "
        "Furthermore, I mentored five junior engineers on automated testing and code review."
    )
    res = analyze_writing_patterns(text_with_pii, "resume", sanitize_fn=redact_pii)
    joined_evidence = " ".join(e for ind in res.indicators for e in ind.evidence)
    assert "candidate@example.com" not in joined_evidence
    assert "555-123-4567" not in joined_evidence


def test_api_submit_analyzes_resume_and_cover_letter_separately():
    resume_text = (
        "Senior Engineer building distributed Python APIs.\n"
        "Cut p95 latency by thirty-five percent across production endpoints by introducing Redis read-through caching and query batching.\n"
        "Led migration from legacy cron jobs to FastAPI background workers.\n"
        "Collaborated closely with security engineers on defensive file validation, memory stream limits, and automated regression suites.\n"
        "Mentored junior developers."
    )
    cover_letter_text = (
        "As a results-driven professional with a proven track record, I thrive in a dynamic environment. "
        "I delve into hard engineering problems as a testament to my focus on quality. "
        "In a fast-paced environment, I leverage cutting-edge practices for reliable software."
    )
    pdf_bytes = _make_pdf(resume_text)
    response = client.post(
        "/api/v1/applications/submit",
        data={
            "full_name": "Aakash Gupta",
            "email": "aakash@example.com",
            "cover_letter": cover_letter_text,
        },
        files={"resume": ("resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["writing_analysis"] is not None
    assert data["writing_analysis"]["resume"]["document_type"] == "resume"
    assert data["writing_analysis"]["resume"]["overall_observation"] == "Natural Variation Observed"
    assert data["writing_analysis"]["cover_letter"]["document_type"] == "cover_letter"
    assert data["writing_analysis"]["cover_letter"]["overall_observation"] in (
        "Moderate Pattern Overlap",
        "Elevated Repetition",
    )
    assert data["writing_analysis"]["disclaimer"] == MANDATORY_DISCLAIMER
