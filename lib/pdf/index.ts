import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { sanitizeDiagnosticData } from "@/lib/diagnostic-safety";
import { calculateFinancialProjection } from "@/lib/scoring";
import { ProposalDocument } from "@/lib/pdf/proposal-document";
import type { ProposalPdfModel } from "@/lib/pdf/types";
import type { DiagnosticData } from "@/types/diagnostic";

export type ProposalPdfPayload = DiagnosticData & {
  generatedAt?: string;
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
  const projection = calculateFinancialProjection(payload);
  const visibilityIndex = calculateDataVisibilityIndex(payload);
  const priority = getImplementationPriority(payload, visibilityIndex);

  return {
    payload,
    generatedAt: generatedAt ?? new Date().toISOString(),
    projection,
    visibilityIndex,
    priority
  };
}

function calculateDataVisibilityIndex(payload: DiagnosticData) {
  const score =
    payload.scores.trackingMaturityScore * 0.42 +
    (100 - payload.scores.attributionLossScore) * 0.38 +
    payload.scores.serverSideOpportunityScore * 0.2;

  return Math.max(0, Math.min(100, Math.round(score)));
}

function getImplementationPriority(
  payload: DiagnosticData,
  visibilityIndex: number
) {
  if (
    visibilityIndex < 45 ||
    payload.scores.attributionLossScore >= 75 ||
    payload.scores.serverSideOpportunityScore >= 85
  ) {
    return "Critica";
  }

  if (
    visibilityIndex < 65 ||
    payload.scores.attributionLossScore >= 55 ||
    payload.scores.serverSideOpportunityScore >= 70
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
