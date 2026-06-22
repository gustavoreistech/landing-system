import type { FinancialProjection } from "@/lib/scoring";
import type { DiagnosticData } from "@/types/diagnostic";

export type ProposalPdfModel = {
  payload: DiagnosticData;
  generatedAt: string;
  projection: FinancialProjection;
  visibilityIndex: number;
  priority: string;
};
