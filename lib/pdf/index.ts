import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { sanitizeDiagnosticData } from "@/lib/diagnostic-safety";
import { calculateFinancialProjection, calculateScores } from "@/lib/scoring";
import { ProposalDocument } from "@/lib/pdf/proposal-document";
import type { ProposalPdfModel } from "@/lib/pdf/types";
import type { DiagnosticData } from "@/types/diagnostic";
import type { Scores } from "@/types/scoring";

export type ProposalPdfPayload = DiagnosticData & {
  generatedAt?: string;
};

const defaultScores: Scores = {
  trackingMaturityScore: 0,
  attributionLossScore: 0,
  serverSideOpportunityScore: 0,
  leadFitScore: 0
};

export async function generateProposalPdf(
  payload: ProposalPdfPayload
): Promise<Uint8Array> {
  console.info("[proposal-pdf] Início da geração do PDF Soberior.", {
    companyName: payload?.leadInfo?.companyName ?? "desconhecido"
  });

  const safePayload = sanitizeProposalPayload(payload);
  const model = buildProposalModel(safePayload, payload.generatedAt);

  try {
    const pdfBuffer = await renderToBuffer(
      createElement(ProposalDocument, { model })
    );

    if (!(pdfBuffer instanceof Uint8Array) || pdfBuffer.byteLength === 0) {
      throw new Error("Gerador de PDF retornou conteudo vazio ou invalido.");
    }

    console.info("[proposal-pdf] PDF renderizado com sucesso.", {
      bytes: pdfBuffer.byteLength
    });

    return pdfBuffer;
  } catch (error) {
    const message = getErrorMessage(error);

    console.error("[proposal-pdf] Falha ao renderizar PDF premium.", {
      message
    });

    throw new Error(`Falha ao gerar proposta premium: ${message}`);
  }
}

function buildProposalModel(
  payload: DiagnosticData,
  generatedAt?: string
): ProposalPdfModel {
  const scores = normalizeScores(payload);
  const payloadWithScores = { ...payload, scores };
  const projection = calculateFinancialProjection(payloadWithScores);
  const visibilityIndex = calculateDataVisibilityIndex(scores);
  const priority = getImplementationPriority(scores, visibilityIndex);

  return {
    payload: payloadWithScores,
    generatedAt: generatedAt ?? new Date().toISOString(),
    projection,
    visibilityIndex,
    priority,
    scores
  };
}

function normalizeScores(payload: DiagnosticData): Scores {
  if (
    payload.scores &&
    typeof payload.scores.trackingMaturityScore === "number" &&
    typeof payload.scores.attributionLossScore === "number" &&
    typeof payload.scores.serverSideOpportunityScore === "number" &&
    typeof payload.scores.leadFitScore === "number"
  ) {
    console.info("[proposal-pdf] Scores encontrados no payload.");
    return payload.scores;
  }

  console.warn(
    "[proposal-pdf] Scores ausentes ou incompletos. Recalculando..."
  );

  try {
    const recalculated = calculateScores(payload);
    console.info("[proposal-pdf] Scores recalculados com sucesso.", recalculated);
    return recalculated;
  } catch (error) {
    console.error(
      "[proposal-pdf] Falha ao recalcular scores. Aplicando fallback seguro.",
      error
    );
    return { ...defaultScores };
  }
}

function calculateDataVisibilityIndex(scores: Scores) {
  const score =
    scores.trackingMaturityScore * 0.42 +
    (100 - scores.attributionLossScore) * 0.38 +
    scores.serverSideOpportunityScore * 0.2;

  return Math.max(0, Math.min(100, Math.round(score)));
}

function getImplementationPriority(
  scores: Scores,
  visibilityIndex: number
) {
  if (
    visibilityIndex < 45 ||
    scores.attributionLossScore >= 75 ||
    scores.serverSideOpportunityScore >= 85
  ) {
    return "Critica";
  }

  if (
    visibilityIndex < 65 ||
    scores.attributionLossScore >= 55 ||
    scores.serverSideOpportunityScore >= 70
  ) {
    return "Alta";
  }

  if (visibilityIndex < 85) {
    return "Media";
  }

  return "Baixa";
}

function sanitizeProposalPayload(
  payload: ProposalPdfPayload
): DiagnosticData {
  const safePayload = sanitizeDiagnosticData(payload);

  if (!safePayload) {
    throw new Error("Diagnostico incompleto para gerar proposta.");
  }

  return safePayload;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Erro desconhecido";
}
