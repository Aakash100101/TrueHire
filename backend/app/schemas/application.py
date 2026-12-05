from pydantic import BaseModel, EmailStr, Field
from typing import List, Literal, Optional


ObservationLevel = Literal[
    "Natural Variation Observed",
    "Moderate Pattern Overlap",
    "Elevated Repetition",
    "Insufficient Text for Analysis",
]

BehavioralObservationLevel = Literal[
    "Typical Human Interaction",
    "Unusual Timing or Interaction Signals",
    "Automated Submission Indicators Detected",
    "Limited Telemetry Available",
]

ReviewStatus = Literal[
    "pending_review",
    "reviewed",
    "shortlisted",
    "archived",
]


class ResumeMetadata(BaseModel):
    filename: str
    format: str
    file_size_bytes: int
    char_count: int
    word_count: int


class WritingIndicator(BaseModel):
    indicator_name: str
    measured_value: str
    observation_level: ObservationLevel
    finding: str
    explanation: str
    evidence: List[str] = Field(default_factory=list)
    limitation_note: str


class DocumentWritingAnalysis(BaseModel):
    document_type: Literal["resume", "cover_letter"]
    overall_observation: ObservationLevel
    summary: str
    word_count: int
    sentence_count: int
    indicators: List[WritingIndicator] = Field(default_factory=list)
    disclaimer: str


class ApplicationWritingAnalysis(BaseModel):
    resume: DocumentWritingAnalysis
    cover_letter: Optional[DocumentWritingAnalysis] = None
    disclaimer: str


class BehavioralIndicator(BaseModel):
    indicator_name: str
    measured_value: str
    observation_level: BehavioralObservationLevel
    finding: str
    explanation: str
    evidence: List[str] = Field(default_factory=list)
    limitation_note: str


class BehavioralAnalysis(BaseModel):
    overall_observation: BehavioralObservationLevel
    summary: str
    indicators: List[BehavioralIndicator] = Field(default_factory=list)
    disclaimer: str


class ApplicationSubmissionResponse(BaseModel):
    status: str = "success"
    message: str
    application_id: Optional[str] = None
    full_name: str
    email: EmailStr
    has_cover_letter: bool
    cover_letter_char_count: int
    resume: ResumeMetadata
    extracted_text_preview: str
    writing_analysis: Optional[ApplicationWritingAnalysis] = None
    behavioral_analysis: Optional[BehavioralAnalysis] = None
    timestamp: str


class ApplicationSummary(BaseModel):
    id: str
    full_name: str
    email: str
    resume_filename: str
    resume_file_type: str
    resume_word_count: int
    resume_char_count: int
    has_cover_letter: bool
    cover_letter_word_count: Optional[int] = None
    writing_overall_observation: str
    behavioral_overall_observation: str
    review_status: ReviewStatus
    recruiter_notes: Optional[str] = None
    created_at: str


class ApplicationListResponse(BaseModel):
    total: int
    limit: int
    offset: int
    items: List[ApplicationSummary]


class ApplicationDetailResponse(ApplicationSummary):
    writing_analysis: ApplicationWritingAnalysis
    behavioral_analysis: BehavioralAnalysis


class ApplicationReviewUpdate(BaseModel):
    review_status: ReviewStatus
    recruiter_notes: Optional[str] = Field(default=None, max_length=2000)
