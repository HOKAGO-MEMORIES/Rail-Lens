export type AnalysisStatus =
  | "COMPLETE"
  | "NEEDS_MORE_IMAGES"
  | "UNSUPPORTED"
  | "ERROR";

export type Preference =
  | "EASIEST"
  | "SUBWAY_ONLY"
  | "NO_SEPARATE_TICKET"
  | "FASTEST_VISIBLE";

export type TicketRequirement =
  | "SEPARATE_TICKET_REQUIRED"
  | "TRANSIT_CARD_GENERALLY_ACCEPTED"
  | "NEEDS_CONFIRMATION";

export type TransportCategory =
  | "METROPOLITAN_SUBWAY"
  | "HIGH_SPEED_RAIL"
  | "INTERCITY_RAIL"
  | "RAILWAY_UNSPECIFIED"
  | "WALK"
  | "BUS_EXCLUDED"
  | "UNKNOWN";

export interface Trip {
  origin: string | null;
  destination: string | null;
}

export interface Recommendation {
  title: string;
  durationText: string;
  transferCount: number | null;
  transportCategories: TransportCategory[];
  ticketRequirement: TicketRequirement;
  reasons: string[];
  steps: any[];
}

export interface VisibleAlternative {
  title: string;
  durationText: string;
  transferCount: number | null;
  transportCategories: TransportCategory[];
  ticketRequirement: TicketRequirement;
  notes: string[];
}

export interface TransportExplanation {
  label: string;
  category: TransportCategory;
  ticketRequirement: TicketRequirement;
  explanation: string;
}

export interface CompleteResponse {
  status: "COMPLETE";
  trip: Trip;
  recommendation: Recommendation;
  visibleAlternatives: VisibleAlternative[];
  transportExplanations: TransportExplanation[];
  visibleFacts: string[];
  interpretation: string[];
  needsConfirmation: string[];
  excludedBusNotice: boolean;
  disclaimer: string;
}

export interface NeedsMoreImagesResponse {
  status: "NEEDS_MORE_IMAGES";
  trip: Trip;
  request: {
    title: string;
    reason: string;
    requestedCapture: string;
  };
  visibleFacts: string[];
  excludedBusNotice: boolean;
}

export interface UnsupportedResponse {
  status: "UNSUPPORTED";
  title: string;
  message: string;
  suggestion: string;
}

export interface ErrorResponse {
  status: "ERROR";
  code: string;
  message: string;
  retryable: boolean;
}

export type AnalyzeResponse =
  | CompleteResponse
  | NeedsMoreImagesResponse
  | UnsupportedResponse
  | ErrorResponse;
