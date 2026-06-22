import type { AuditResult } from "@/types/audit";
import type { DiagnosticData } from "@/types/diagnostic";
import type { Scores } from "@/types/scoring";

export type ScoreInput = Pick<
  DiagnosticData,
  "leadInfo" | "mediaInfo" | "trafficInfo" | "trackingInfo"
> & {
  auditResult?: AuditResult;
};

export type FinancialProjection = {
  totalMonthlySpend: number;
  monthlyConversions: number;
  monthlyRevenue: number;
  averageOrderValue: number;
  estimatedLossRate: number;
  potentiallySubattributedConversions: number;
  potentiallyInvisibleRevenue: number;
  conservativeRecoveryRate: number;
  probableRecoveryRate: number;
  optimisticRecoveryRate: number;
  conservativeRecoveryPotential: number;
  probableRecoveryPotential: number;
  optimisticRecoveryPotential: number;
};

function clampScore(score: number) {
  return Math.max(0, Math.min(100, Math.round(toSafeNumber(score))));
}

function clampRate(rate: number, min: number, max: number) {
  return Math.max(min, Math.min(max, toSafeNumber(rate)));
}

function toSafeNumber(value: unknown) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : 0;
}

export function calculateScores(data: ScoreInput): Scores {
  const totalMonthlySpend =
    toSafeNumber(data.mediaInfo.metaAdsSpend) +
    toSafeNumber(data.mediaInfo.googleAdsSpend) +
    toSafeNumber(data.mediaInfo.tiktokAdsSpend);
  const auditMissingTags = data.auditResult?.missingTags.length ?? 0;
  const auditRisks = data.auditResult?.risks.join(" ").toLowerCase() ?? "";
  const knownCommercePlatform = [
    "Shopify",
    "WooCommerce",
    "VTEX",
    "Nuvemshop",
    "Tray",
    "Magento"
  ].includes(data.leadInfo.platform);

  let trackingMaturityScore = 86; // Índice de Maturidade de Dados
  let attributionLossScore = 14; // Índice de Risco de Perda de Visibilidade
  let serverSideOpportunityScore = 30; // Potencial de Evolução da Infraestrutura de Dados
  let leadFitScore = 44;

  if (!data.trackingInfo.usesMetaCapi) {
    trackingMaturityScore -= 12;
    attributionLossScore += 18;
    serverSideOpportunityScore += 16;
  }

  if (!data.trackingInfo.usesEnhancedConversions) {
    trackingMaturityScore -= 10;
    attributionLossScore += 15;
    serverSideOpportunityScore += 12;
  }

  if (!data.trackingInfo.usesConsentModeV2) {
    trackingMaturityScore -= 8;
    attributionLossScore += 12;
  }

  if (!data.trackingInfo.usesGa4) {
    trackingMaturityScore -= 14;
    attributionLossScore += 10;
  }

  if (!data.trackingInfo.usesGtm) {
    trackingMaturityScore -= 10;
    attributionLossScore += 7;
  }

  if (data.trafficInfo.safariIosPercentage !== null) {
    const safariIosPercentage = toSafeNumber(data.trafficInfo.safariIosPercentage);

    if (safariIosPercentage >= 35) {
      attributionLossScore += 14;
      serverSideOpportunityScore += 8;
    } else if (safariIosPercentage >= 20) {
      attributionLossScore += 8;
      serverSideOpportunityScore += 5;
    }
  }

  if (totalMonthlySpend >= 100000) {
    serverSideOpportunityScore += 26;
    leadFitScore += 24;
  } else if (totalMonthlySpend >= 50000) {
    serverSideOpportunityScore += 20;
    leadFitScore += 18;
  } else if (totalMonthlySpend >= 10000) {
    serverSideOpportunityScore += 12;
    leadFitScore += 10;
  }

  const monthlyConversionsInput = toSafeNumber(data.mediaInfo.monthlyConversions);

  if (monthlyConversionsInput >= 1000) {
    serverSideOpportunityScore += 14;
    leadFitScore += 12;
  } else if (monthlyConversionsInput >= 250) {
    serverSideOpportunityScore += 9;
    leadFitScore += 8;
  } else if (data.mediaInfo.monthlyConversions >= 50) {
    serverSideOpportunityScore += 5;
    leadFitScore += 4;
  }

  if (data.trackingInfo.externalCheckout) {
    trackingMaturityScore -= 9;
    attributionLossScore += 13;
    serverSideOpportunityScore += 8;
  }

  if (data.trackingInfo.usesExternalGateway) {
    attributionLossScore += 6;
  }

  if (!data.trackingInfo.usesCrm) {
    trackingMaturityScore -= 7;
    leadFitScore -= 4;
  } else {
    serverSideOpportunityScore += 11;
    leadFitScore += 9;
  }

  if (data.trackingInfo.hasLogin) {
    serverSideOpportunityScore += 8;
    leadFitScore += 6;
  }

  if (auditMissingTags >= 5) {
    attributionLossScore += 12;
    trackingMaturityScore -= 8;
  } else if (auditMissingTags >= 2) {
    attributionLossScore += 7;
    trackingMaturityScore -= 4;
  }

  if (auditRisks.includes("cookie banner nao") || auditRisks.includes("ausente")) {
    attributionLossScore += 8;
  }

  if (knownCommercePlatform) {
    serverSideOpportunityScore += 7;
    leadFitScore += 7;
  } else {
    leadFitScore -= 3;
  }

  leadFitScore += Math.round(serverSideOpportunityScore * 0.18);
  leadFitScore += Math.round(attributionLossScore * 0.12);

  return {
    trackingMaturityScore: clampScore(trackingMaturityScore),
    attributionLossScore: clampScore(attributionLossScore),
    serverSideOpportunityScore: clampScore(serverSideOpportunityScore),
    leadFitScore: clampScore(leadFitScore)
  };
}

export function calculateFinancialProjection(
  data: Pick<DiagnosticData, "mediaInfo" | "scores">
): FinancialProjection {
  const totalMonthlySpend =
    toSafeNumber(data.mediaInfo.metaAdsSpend) +
    toSafeNumber(data.mediaInfo.googleAdsSpend) +
    toSafeNumber(data.mediaInfo.tiktokAdsSpend);
  const monthlyConversions = toSafeNumber(data.mediaInfo.monthlyConversions);
  const monthlyRevenue = toSafeNumber(data.mediaInfo.monthlyRevenue);
  const averageOrderValue =
    toSafeNumber(data.mediaInfo.averageOrderValue) ||
    (monthlyConversions > 0 ? monthlyRevenue / monthlyConversions : 0);
  const estimatedLossRate = clampRate(
    0.08 +
      data.scores.attributionLossScore * 0.0022 +
      data.scores.serverSideOpportunityScore * 0.0008,
    0.05,
    0.3
  );
  const conservativeRecoveryRate = clampRate(
    0.05 + data.scores.serverSideOpportunityScore * 0.0003,
    0.05,
    0.08
  );
  const probableRecoveryRate = clampRate(
    0.09 + data.scores.attributionLossScore * 0.0009,
    0.09,
    0.18
  );
  const optimisticRecoveryRate = clampRate(
    0.19 + data.scores.serverSideOpportunityScore * 0.0011,
    0.19,
    0.3
  );
  const potentiallySubattributedConversions =
    monthlyConversions * estimatedLossRate;
  const potentiallyInvisibleRevenue = monthlyRevenue * estimatedLossRate;

  return {
    totalMonthlySpend,
    monthlyConversions,
    monthlyRevenue,
    averageOrderValue,
    estimatedLossRate,
    potentiallySubattributedConversions,
    potentiallyInvisibleRevenue,
    conservativeRecoveryRate,
    probableRecoveryRate,
    optimisticRecoveryRate,
    conservativeRecoveryPotential:
      potentiallyInvisibleRevenue * conservativeRecoveryRate,
    probableRecoveryPotential: potentiallyInvisibleRevenue * probableRecoveryRate,
    optimisticRecoveryPotential:
      potentiallyInvisibleRevenue * optimisticRecoveryRate
  };
}

export function getLeadFitLabel(score: number) {
  if (score >= 70) {
    return "Cliente ideal";
  }

  if (score >= 40) {
    return "Medio fit";
  }

  return "Baixo fit";
}
