from pydantic import BaseModel, Field
from typing import List, Optional, Literal

AnalysisStatus = Literal[
    "COMPLETE",
    "NEEDS_MORE_IMAGES",
    "UNSUPPORTED",
    "ERROR"
]

Preference = Literal[
    "EASIEST",
    "SUBWAY_ONLY",
    "NO_SEPARATE_TICKET",
    "FASTEST_VISIBLE"
]

TicketRequirement = Literal[
    "SEPARATE_TICKET_REQUIRED",
    "TRANSIT_CARD_GENERALLY_ACCEPTED",
    "NEEDS_CONFIRMATION"
]

TransportCategory = Literal[
    "METROPOLITAN_SUBWAY",
    "HIGH_SPEED_RAIL",
    "INTERCITY_RAIL",
    "RAILWAY_UNSPECIFIED",
    "WALK",
    "BUS_EXCLUDED",
    "UNKNOWN"
]

class Trip(BaseModel):
    origin: Optional[str] = None
    destination: Optional[str] = None

class Recommendation(BaseModel):
    title: str
    durationText: str
    transferCount: Optional[int] = None
    transportCategories: List[TransportCategory]
    ticketRequirement: TicketRequirement
    reasons: List[str]
    steps: List[str]

class VisibleAlternative(BaseModel):
    title: str
    durationText: str
    transferCount: Optional[int] = None
    transportCategories: List[TransportCategory]
    ticketRequirement: TicketRequirement
    notes: List[str]

class TransportExplanation(BaseModel):
    label: str
    category: TransportCategory
    ticketRequirement: TicketRequirement
    explanation: str

class NeedsMoreImagesRequest(BaseModel):
    title: str
    reason: str
    requestedCapture: str

class BaseAnalysisResponse(BaseModel):
    status: AnalysisStatus

class CompleteResponse(BaseAnalysisResponse):
    status: Literal["COMPLETE"] = "COMPLETE"
    trip: Trip
    recommendation: Recommendation
    visibleAlternatives: List[VisibleAlternative]
    transportExplanations: List[TransportExplanation]
    visibleFacts: List[str]
    interpretation: List[str]
    needsConfirmation: List[str]
    excludedBusNotice: bool
    disclaimer: str

class NeedsMoreImagesResponse(BaseAnalysisResponse):
    status: Literal["NEEDS_MORE_IMAGES"] = "NEEDS_MORE_IMAGES"
    trip: Trip
    request: NeedsMoreImagesRequest
    visibleFacts: List[str]
    excludedBusNotice: bool

class UnsupportedResponse(BaseAnalysisResponse):
    status: Literal["UNSUPPORTED"] = "UNSUPPORTED"
    title: str
    message: str
    suggestion: str

class ErrorResponse(BaseAnalysisResponse):
    status: Literal["ERROR"] = "ERROR"
    code: str
    message: str
    retryable: bool

class GeminiResponseWrapper(BaseModel):
    status: str = Field(description="Must be COMPLETE, NEEDS_MORE_IMAGES, or UNSUPPORTED")
    trip: Optional[Trip] = None
    recommendation: Optional[Recommendation] = None
    visibleAlternatives: Optional[List[VisibleAlternative]] = None
    transportExplanations: Optional[List[TransportExplanation]] = None
    visibleFacts: Optional[List[str]] = None
    interpretation: Optional[List[str]] = None
    needsConfirmation: Optional[List[str]] = None
    excludedBusNotice: Optional[bool] = None
    disclaimer: Optional[str] = None
    request: Optional[NeedsMoreImagesRequest] = None
    title: Optional[str] = None
    message: Optional[str] = None
    suggestion: Optional[str] = None
