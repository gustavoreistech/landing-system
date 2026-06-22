import type { AuditResult, ConsentRisk, CheckoutRisk } from "@/types/audit";
import type { DiagnosticData } from "@/types/diagnostic";
import type {
  BuyingDecisionTime,
  CommercePlatform,
  LeadSegment
} from "@/types/lead";
import type { Scores } from "@/types/scoring";

const leadSegments: LeadSegment[] = [
  "Ecommerce",
  "Infoproduto",
  "Lead Gen",
  "SaaS",
  "Outro"
];

const commercePlatforms: CommercePlatform[] = [
  "Shopify",
  "WooCommerce",
  "VTEX",
  "Nuvemshop",
  "Tray",
  "Magento",
  "Custom",
  "Outro"
];

const buyingDecisionTimes: BuyingDecisionTime[] = [
  "Mesmo dia",
  "1-3 dias",
  "4-7 dias",
  "8-14 dias",
  "15+ dias"
];

const risks: Array<CheckoutRisk | ConsentRisk> = ["low", "medium", "high"];

const evidenceSources = ["html", "script", "network", "manual", "mock"] as const;

export function sanitizeDiagnosticData(value: unknown): DiagnosticData | null {
  if (!isRecord(value)) {
    return null;
  }

  const leadInfo = isRecord(value.leadInfo) ? value.leadInfo : {};
  const mediaInfo = isRecord(value.mediaInfo) ? value.mediaInfo : {};
  const trafficInfo = isRecord(value.trafficInfo) ? value.trafficInfo : {};
  const trackingInfo = isRecord(value.trackingInfo) ? value.trackingInfo : {};
  const auditResult = sanitizeAuditResult(value.auditResult);
  const scores = sanitizeScores(value.scores);

  const companyName = readString(leadInfo.companyName);

  if (!companyName) {
    return null;
  }

  return {
    leadInfo: {
      companyName,
      contactName: readString(leadInfo.contactName) || "Nao informado",
      email: readString(leadInfo.email),
      whatsapp: readString(leadInfo.whatsapp),
      website: readString(leadInfo.website),
      segment: readUnion(leadInfo.segment, leadSegments, "Ecommerce"),
      platform: readUnion(leadInfo.platform, commercePlatforms, "Outro")
    },
    mediaInfo: {
      metaAdsSpend: readNumber(mediaInfo.metaAdsSpend),
      googleAdsSpend: readNumber(mediaInfo.googleAdsSpend),
      tiktokAdsSpend: readNumber(mediaInfo.tiktokAdsSpend),
      monthlyRevenue: readNumber(mediaInfo.monthlyRevenue),
      averageOrderValue: readNumber(mediaInfo.averageOrderValue),
      monthlyConversions: readNumber(mediaInfo.monthlyConversions),
      currentRoas: readNumber(mediaInfo.currentRoas),
      currentCpa: readNumber(mediaInfo.currentCpa)
    },
    trafficInfo: {
      monthlySessions: readNumber(trafficInfo.monthlySessions),
      mobilePercentage: clamp(readNumber(trafficInfo.mobilePercentage), 0, 100),
      safariIosPercentage:
        trafficInfo.safariIosPercentage === null
          ? null
          : clamp(readNumber(trafficInfo.safariIosPercentage), 0, 100),
      buyingDecisionTime: readUnion(
        trafficInfo.buyingDecisionTime,
        buyingDecisionTimes,
        "1-3 dias"
      )
    },
    trackingInfo: {
      usesGtm: readBoolean(trackingInfo.usesGtm),
      usesGa4: readBoolean(trackingInfo.usesGa4),
      usesMetaPixel: readBoolean(trackingInfo.usesMetaPixel),
      usesMetaCapi: readBoolean(trackingInfo.usesMetaCapi),
      usesGoogleAdsTracking: readBoolean(trackingInfo.usesGoogleAdsTracking),
      usesEnhancedConversions: readBoolean(trackingInfo.usesEnhancedConversions),
      usesTiktokPixel: readBoolean(trackingInfo.usesTiktokPixel),
      usesTiktokEventsApi: readBoolean(trackingInfo.usesTiktokEventsApi),
      usesConsentModeV2: readBoolean(trackingInfo.usesConsentModeV2),
      usesCrm: readBoolean(trackingInfo.usesCrm),
      hasLogin: readBoolean(trackingInfo.hasLogin),
      sameDomainCheckout: readBoolean(trackingInfo.sameDomainCheckout),
      externalCheckout: readBoolean(trackingInfo.externalCheckout),
      usesExternalGateway: readBoolean(trackingInfo.usesExternalGateway)
    },
    auditResult,
    scores
  };
}

function sanitizeAuditResult(value: unknown): AuditResult {
  const audit = isRecord(value) ? value : {};

  return {
    detectedTags: readStringArray(audit.detectedTags),
    missingTags: readStringArray(audit.missingTags),
    risks: readStringArray(audit.risks),
    evidences: Array.isArray(audit.evidences)
      ? audit.evidences.filter(isRecord).map((evidence) => ({
          label: readString(evidence.label) || "Evidencia",
          description: readString(evidence.description) || "Sem descricao.",
          source: readUnion(evidence.source, evidenceSources, "manual")
        }))
      : [],
    platformGuess: readString(audit.platformGuess) || "Nao identificado",
    checkoutRisk: readUnion(audit.checkoutRisk, risks, "medium"),
    consentRisk: readUnion(audit.consentRisk, risks, "medium"),
    technicalSummary:
      readString(audit.technicalSummary) ||
      "Resumo tecnico indisponivel para este diagnostico."
  };
}

function sanitizeScores(value: unknown): Scores {
  const scores = isRecord(value) ? value : {};

  return {
    trackingMaturityScore: clamp(readNumber(scores.trackingMaturityScore), 0, 100),
    attributionLossScore: clamp(readNumber(scores.attributionLossScore), 0, 100),
    serverSideOpportunityScore: clamp(
      readNumber(scores.serverSideOpportunityScore),
      0,
      100
    ),
    leadFitScore: clamp(readNumber(scores.leadFitScore), 0, 100)
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function readNumber(value: unknown) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : 0;
}

function readBoolean(value: unknown) {
  return value === true;
}

function readStringArray(value: unknown) {
  return Array.isArray(value)
    ? value.map(readString).filter(Boolean).slice(0, 24)
    : [];
}

function readUnion<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  return typeof value === "string" && allowed.includes(value as T)
    ? (value as T)
    : fallback;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(value)));
}
