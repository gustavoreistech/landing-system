import type { FinancialProjection } from "@/lib/scoring";
import type { DiagnosticData } from "@/types/diagnostic";
import type { Scores } from "@/types/scoring";

export type ProposalPdfModel = {
  payload: DiagnosticData;
  generatedAt: string;
  projection: FinancialProjection;
  visibilityIndex: number;
  priority: string;
  scores: Scores;
};
