import json
import math
from typing import Any, Dict, List, Optional, Tuple

from app.schemas.application import (
    BehavioralAnalysis,
    BehavioralIndicator,
    BehavioralObservationLevel,
)

FAST_SUBMISSION_THRESHOLD_MS = 3000

BEHAVIORAL_DISCLAIMER = (
    "Behavioral signals are informational observations, not proof of automated spam "
    "or dishonesty. Candidates must never be automatically rejected without human review."
)


def _safe_non_negative_int(value: Any) -> Optional[int]:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    if math.isnan(value) or math.isinf(value) or value < 0:
        return None
    return int(value)


def _parse_telemetry(raw_telemetry: Optional[str]) -> Tuple[Optional[Dict[str, Any]], bool]:
    """Parses optional client telemetry JSON safely. Returns (parsed_dict, is_malformed)."""
    if raw_telemetry is None or not raw_telemetry.strip():
        return None, False
    try:
        parsed = json.loads(raw_telemetry)
    except (ValueError, TypeError):
        return None, True
    if not isinstance(parsed, dict):
        return None, True
    return parsed, False


def _evaluate_honeypot(website: Optional[str]) -> BehavioralIndicator:
    clean_value = (website or "").strip()
    triggered = bool(clean_value)
    if triggered:
        return BehavioralIndicator(
            indicator_name="Honeypot Trap Check",
            measured_value="Populated (triggered)",
            observation_level="Automated Submission Indicators Detected",
            finding="Concealed honeypot field was populated during submission.",
            explanation=(
                "A hidden form field excluded from keyboard navigation and screen readers "
                "contained input, which commonly occurs when automated scripts fill all DOM inputs."
            ),
            evidence=[f"Honeypot field length: {len(clean_value)} character(s)"],
            limitation_note=(
                "Aggressive browser autofill extensions can occasionally populate hidden fields; "
                "never reject without human verification."
            ),
        )
    return BehavioralIndicator(
        indicator_name="Honeypot Trap Check",
        measured_value="Untouched (empty)",
        observation_level="Typical Human Interaction",
        finding="Concealed honeypot field remained empty.",
        explanation=(
            "The hidden trap field was not modified, consistent with standard interactive form use."
        ),
        evidence=["Honeypot field: empty"],
        limitation_note=(
            "Advanced headless scripts can skip hidden fields, so an untouched honeypot "
            "is only one signal among several."
        ),
    )


def _evaluate_timing(telemetry: Optional[Dict[str, Any]], malformed: bool) -> BehavioralIndicator:
    if malformed or telemetry is None:
        return BehavioralIndicator(
            indicator_name="Form Completion Timing",
            measured_value="Unavailable",
            observation_level="Limited Telemetry Available",
            finding="Completion timing telemetry was not provided or could not be parsed.",
            explanation="Elapsed submission time could not be measured for this request.",
            evidence=["Telemetry payload missing or malformed" if malformed else "No telemetry submitted"],
            limitation_note="Direct API clients or privacy-hardened browsers may omit timing telemetry.",
        )

    elapsed_ms = _safe_non_negative_int(telemetry.get("elapsed_ms"))
    if elapsed_ms is None:
        return BehavioralIndicator(
            indicator_name="Form Completion Timing",
            measured_value="Unavailable",
            observation_level="Limited Telemetry Available",
            finding="Valid elapsed timing was not included in telemetry.",
            explanation="Expected a non-negative millisecond duration from form load or first interaction.",
            evidence=["Missing or invalid elapsed_ms value"],
            limitation_note="Clock or client restrictions can prevent accurate elapsed time reporting.",
        )

    seconds = elapsed_ms / 1000.0
    if elapsed_ms < FAST_SUBMISSION_THRESHOLD_MS:
        return BehavioralIndicator(
            indicator_name="Form Completion Timing",
            measured_value=f"{seconds:.2f}s ({elapsed_ms} ms)",
            observation_level="Unusual Timing or Interaction Signals",
            finding=f"Form was submitted in {seconds:.2f}s, faster than typical manual completion.",
            explanation=(
                "Completing name, email, and file selection in under 3 seconds is unusually fast "
                "for manual entry and may reflect scripted or automated submission."
            ),
            evidence=[f"Elapsed time: {elapsed_ms} ms (< {FAST_SUBMISSION_THRESHOLD_MS} ms threshold)"],
            limitation_note=(
                "One-click browser autofill combined with drag-and-drop can occasionally produce "
                "very fast submissions."
            ),
        )

    return BehavioralIndicator(
        indicator_name="Form Completion Timing",
        measured_value=f"{seconds:.1f}s",
        observation_level="Typical Human Interaction",
        finding=f"Form was completed in {seconds:.1f}s, within normal human pacing.",
        explanation="Submission duration reflects realistic reading, typing, and file selection time.",
        evidence=[f"Elapsed time: {elapsed_ms} ms"],
        limitation_note="Slow completion times are treated neutrally, as applicants often pause to review their resume.",
    )


def _evaluate_interaction(telemetry: Optional[Dict[str, Any]], malformed: bool) -> BehavioralIndicator:
    if malformed or telemetry is None:
        return BehavioralIndicator(
            indicator_name="Client Interaction Telemetry",
            measured_value="Unavailable",
            observation_level="Limited Telemetry Available",
            finding="Interaction counts were not provided or could not be parsed.",
            explanation="Focus, keystroke count, paste count, and activity signals were unavailable.",
            evidence=["Telemetry payload missing or malformed" if malformed else "No interaction telemetry"],
            limitation_note="Direct API submissions or strict script blockers do not emit client interaction counts.",
        )

    focus_count = _safe_non_negative_int(telemetry.get("focus_count"))
    keystroke_count = _safe_non_negative_int(telemetry.get("keystroke_count"))
    paste_count = _safe_non_negative_int(telemetry.get("paste_count"))
    activity = telemetry.get("pointer_or_keyboard_activity")

    if focus_count is None or keystroke_count is None or paste_count is None or not isinstance(activity, bool):
        return BehavioralIndicator(
            indicator_name="Client Interaction Telemetry",
            measured_value="Incomplete",
            observation_level="Limited Telemetry Available",
            finding="Some interaction telemetry fields were missing or invalid.",
            explanation="Partial client interaction data cannot be reliably evaluated.",
            evidence=["One or more interaction fields missing"],
            limitation_note="Older clients or blocked event listeners may send incomplete telemetry.",
        )

    evidence = [
        f"Field focus events: {focus_count}",
        f"Keystroke count (numeric only): {keystroke_count}",
        f"Paste events: {paste_count}",
        f"Pointer/keyboard activity: {'detected' if activity else 'none'}",
    ]

    if focus_count == 0 and keystroke_count == 0 and not activity:
        return BehavioralIndicator(
            indicator_name="Client Interaction Telemetry",
            measured_value=f"0 focuses, 0 keystrokes, {paste_count} pastes",
            observation_level="Unusual Timing or Interaction Signals",
            finding="Submission occurred with zero recorded focus, keystroke, or pointer/keyboard activity.",
            explanation=(
                "Interactive browser submissions typically generate focus events and keyboard or pointer activity."
            ),
            evidence=evidence,
            limitation_note=(
                "Screen readers, voice-to-text tools, or automated form fillers can bypass standard keyboard/mouse events."
            ),
        )

    if keystroke_count == 0 and paste_count > 0:
        return BehavioralIndicator(
            indicator_name="Client Interaction Telemetry",
            measured_value=f"{focus_count} focuses, 0 keystrokes, {paste_count} pastes",
            observation_level="Unusual Timing or Interaction Signals",
            finding="Text fields were populated entirely via paste events with zero keystrokes.",
            explanation="Copy-pasting all fields without manual typing can indicate bulk submission workflows.",
            evidence=evidence,
            limitation_note=(
                "Applicants using password managers or pre-written cover letters often paste fields legitimately."
            ),
        )

    return BehavioralIndicator(
        indicator_name="Client Interaction Telemetry",
        measured_value=f"{focus_count} focuses, {keystroke_count} keystrokes, {paste_count} pastes",
        observation_level="Typical Human Interaction",
        finding="Form inputs showed normal interactive focus and typing/navigation activity.",
        explanation="Focus transitions and numeric keystroke/activity counts align with standard human input.",
        evidence=evidence,
        limitation_note="Numeric counts never record typed characters and are only assistive context.",
    )


def analyze_behavioral_signals(
    website: Optional[str] = None,
    raw_telemetry: Optional[str] = None,
) -> BehavioralAnalysis:
    """
    Evaluates honeypot, timing, and lightweight numeric interaction telemetry in memory.
    Never logs raw content, IP addresses, or browser fingerprints.
    """
    telemetry, malformed = _parse_telemetry(raw_telemetry)

    honeypot_ind = _evaluate_honeypot(website)
    timing_ind = _evaluate_timing(telemetry, malformed)
    interaction_ind = _evaluate_interaction(telemetry, malformed)
    indicators: List[BehavioralIndicator] = [honeypot_ind, timing_ind, interaction_ind]

    honeypot_triggered = honeypot_ind.observation_level == "Automated Submission Indicators Detected"
    unusual_count = sum(
        1 for ind in (timing_ind, interaction_ind)
        if ind.observation_level == "Unusual Timing or Interaction Signals"
    )
    limited_count = sum(
        1 for ind in (timing_ind, interaction_ind)
        if ind.observation_level == "Limited Telemetry Available"
    )

    overall: BehavioralObservationLevel
    if honeypot_triggered or unusual_count >= 2:
        overall = "Automated Submission Indicators Detected"
        summary = (
            "One or more strong automated submission indicators were observed "
            "(such as a populated honeypot or combined fast/zero-interaction signals). Human review is recommended."
        )
    elif unusual_count == 1:
        overall = "Unusual Timing or Interaction Signals"
        summary = (
            "An unusual timing or interaction pattern was observed; this can also result from "
            "autofill or assistive tools and requires human context."
        )
    elif limited_count == 2:
        overall = "Limited Telemetry Available"
        summary = (
            "Honeypot remained untouched, but client timing/interaction telemetry was unavailable or malformed."
        )
    else:
        overall = "Typical Human Interaction"
        summary = "Honeypot, completion pacing, and interaction activity are consistent with typical human submission."

    return BehavioralAnalysis(
        overall_observation=overall,
        summary=summary,
        indicators=indicators,
        disclaimer=BEHAVIORAL_DISCLAIMER,
    )
