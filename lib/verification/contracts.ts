export type VerificationStatus = "ok" | "not_configured" | "error";

export type ServiceCheck = {
  service: "search" | "vector";
  status: VerificationStatus;
  latencyMs: number;
  details?: Record<string, unknown>;
  error?: string;
};

export type ProbeObservation = {
  probe: string;
  outcome: "confirmed" | "rejected" | "inconclusive";
  details: Record<string, unknown>;
};
