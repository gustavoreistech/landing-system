export type CheckoutRisk = "low" | "medium" | "high";

export type ConsentRisk = "low" | "medium" | "high";

export interface AuditEvidence {
  label: string;
  description: string;
  source: "html" | "script" | "network" | "manual" | "mock";
}

export interface AuditResult {
  detectedTags: string[];
  missingTags: string[];
  risks: string[];
  evidences: AuditEvidence[];
  platformGuess: string;
  checkoutRisk: CheckoutRisk;
  consentRisk: ConsentRisk;
  technicalSummary: string;
}
