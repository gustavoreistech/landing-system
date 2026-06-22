import type { AuditEvidence, AuditResult } from "@/types/audit";

const FIRECRAWL_SCRAPE_URL = "https://api.firecrawl.dev/v1/scrape";
const REQUEST_TIMEOUT_MS = 12000;

type FirecrawlScrapeResponse = {
  success?: boolean;
  data?: {
    html?: string;
    markdown?: string;
    metadata?: Record<string, unknown>;
    links?: string[];
  };
  error?: string;
};

type DetectionContext = {
  url: string;
  html: string;
  markdown: string;
  metadataText: string;
  links: string[];
};

export async function auditWebsite(url: string): Promise<AuditResult> {
  const normalizedUrl = normalizeWebsiteUrl(url);
  const hasFirecrawlKey = Boolean(process.env.FIRECRAWL_API_KEY);

  if (!hasFirecrawlKey) {
    return createMockAuditResult(normalizedUrl);
  }

  try {
    const scrape = await scrapeHomePage(normalizedUrl);
    return analyzeWebsite({
      url: normalizedUrl,
      html: scrape.data?.html ?? "",
      markdown: scrape.data?.markdown ?? "",
      metadataText: JSON.stringify(scrape.data?.metadata ?? {}),
      links: scrape.data?.links ?? []
    });
  } catch {
    return {
      ...createMockAuditResult(normalizedUrl),
      risks: [
        "Nao foi possivel concluir a auditoria via Firecrawl neste momento.",
        "Resultado abaixo usa fallback mock para manter a call em andamento.",
        "Validar sinais e eventos manualmente antes de tomar decisoes comerciais."
      ],
      technicalSummary:
        "A auditoria Firecrawl falhou ou excedeu o tempo limite. Exibindo fallback util para continuidade comercial."
    };
  }
}

async function scrapeHomePage(url: string): Promise<FirecrawlScrapeResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(FIRECRAWL_SCRAPE_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}`
      },
      body: JSON.stringify({
        url,
        formats: ["html", "markdown", "links"],
        onlyMainContent: false,
        waitFor: 1500,
        timeout: REQUEST_TIMEOUT_MS
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error("Firecrawl request failed.");
    }

    const payload = (await response.json()) as FirecrawlScrapeResponse;

    if (payload.success === false) {
      throw new Error(payload.error ?? "Firecrawl returned an error.");
    }

    return payload;
  } finally {
    clearTimeout(timeout);
  }
}

function analyzeWebsite(context: DetectionContext): AuditResult {
  const content = [
    context.url,
    context.html,
    context.markdown,
    context.metadataText,
    context.links.join("\n")
  ].join("\n");
  const lowerContent = content.toLowerCase();

  const detections = {
    gtm: /googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]+/i.test(content),
    ga4: /gtag\/js|G-[A-Z0-9]+|google-analytics\.com\/g\/collect/i.test(content),
    metaPixel: /facebook\.net\/.*fbevents|fbq\(/i.test(content),
    tiktokPixel: /tiktok\.com\/i18n\/pixel|analytics\.tiktok\.com/i.test(content),
    googleAds: /AW-[0-9]+|googleadservices\.com|googleads\.g\.doubleclick\.net/i.test(
      content
    ),
    dataLayer: /dataLayer/i.test(content),
    consentMode: /gtag\(['"]consent['"]|ad_storage|analytics_storage/i.test(
      content
    ),
    cookieBanner:
      /cookiebot|onetrust|consentmanager|cookieyes|iubenda|usercentrics/i.test(
        lowerContent
      ),
    shopify: /shopify|cdn\.shopify\.com|myshopify\.com/i.test(content),
    woocommerce: /woocommerce|wp-content\/plugins\/woocommerce/i.test(content),
    vtex: /vtex|vtexassets|vteximg/i.test(content),
    nuvemshop: /nuvemshop|tiendanube/i.test(content),
    checkoutExternal: detectExternalCheckout(context)
  };

  const detectedTags = unique([
    detections.gtm ? "Google Tag Manager" : null,
    detections.ga4 ? "GA4" : null,
    detections.metaPixel ? "Meta Pixel" : null,
    detections.tiktokPixel ? "TikTok Pixel" : null,
    detections.googleAds ? "Google Ads Conversion Tracking" : null,
    detections.dataLayer ? "dataLayer" : null,
    detections.cookieBanner ? "Cookie banner" : null,
    detections.consentMode ? "Consent Mode" : null
  ]);

  const missingTags = unique([
    !detections.gtm ? "Google Tag Manager" : null,
    !detections.ga4 ? "GA4" : null,
    !detections.metaPixel ? "Meta Pixel" : null,
    !detections.tiktokPixel ? "TikTok Pixel" : null,
    !detections.googleAds ? "Google Ads Conversion Tracking" : null,
    !detections.cookieBanner ? "Cookie banner" : null,
    !detections.consentMode ? "Consent Mode V2" : null,
    "Meta CAPI nao detectavel pelo front",
    "Enhanced Conversions nao detectavel pelo front"
  ]);

  const risks = unique([
    !detections.cookieBanner
      ? "Cookie banner nao identificado na home; revisar consentimento e Consent Mode V2."
      : null,
    !detections.consentMode
      ? "Consent Mode nao identificado; Google Ads e GA4 podem operar com sinais limitados."
      : null,
    !detections.dataLayer
      ? "dataLayer nao identificado; eventos podem estar pouco padronizados."
      : null,
    detections.checkoutExternal
      ? "Possivel checkout externo; validar continuidade de cookies, parametros e eventos de compra."
      : null,
    "Sinais server-side e conversoes qualificadas exigem validacao por plataforma ou backend.",
    "Auditoria por home page nao substitui validacao completa de eventos de funil."
  ]);

  const evidences = buildEvidences(detections);
  const platformGuess = guessPlatform(detections);
  const checkoutRisk = detections.checkoutExternal ? "high" : "medium";
  const consentRisk =
    detections.cookieBanner && detections.consentMode
      ? "low"
      : detections.cookieBanner || detections.consentMode
        ? "medium"
        : "high";

  return {
    detectedTags,
    missingTags,
    risks,
    evidences,
    platformGuess,
    checkoutRisk,
    consentRisk,
    technicalSummary: buildTechnicalSummary({
      detectedTags,
      missingTags,
      platformGuess,
      checkoutRisk,
      consentRisk
    })
  };
}

function buildEvidences(detections: Record<string, boolean>): AuditEvidence[] {
  const evidenceMap: Array<[keyof typeof detections, AuditEvidence]> = [
    [
      "gtm",
      {
        label: "Google Tag Manager",
        description: "Foram encontrados sinais de container GTM na home.",
        source: "html"
      }
    ],
    [
      "ga4",
      {
        label: "GA4",
        description: "Foram encontrados sinais de gtag, Measurement ID ou coleta GA4.",
        source: "script"
      }
    ],
    [
      "metaPixel",
      {
        label: "Meta Pixel",
        description: "Foram encontrados sinais de fbevents.js ou chamada fbq.",
        source: "script"
      }
    ],
    [
      "tiktokPixel",
      {
        label: "TikTok Pixel",
        description: "Foram encontrados sinais de pixel TikTok.",
        source: "script"
      }
    ],
    [
      "dataLayer",
      {
        label: "dataLayer",
        description: "Foi encontrada referencia a dataLayer no codigo analisado.",
        source: "html"
      }
    ],
    [
      "cookieBanner",
      {
        label: "Cookie banner",
        description: "Foram encontrados sinais de CMP ou banner de consentimento.",
        source: "html"
      }
    ],
    [
      "consentMode",
      {
        label: "Consent Mode",
        description: "Foram encontrados sinais de gtag consent ou storage consent.",
        source: "script"
      }
    ],
    [
      "checkoutExternal",
      {
        label: "Checkout externo",
        description: "Foram encontrados links ou referencias que sugerem checkout externo.",
        source: "html"
      }
    ]
  ];

  return evidenceMap
    .filter(([key]) => detections[key])
    .map(([, evidence]) => evidence);
}

function buildTechnicalSummary({
  detectedTags,
  missingTags,
  platformGuess,
  checkoutRisk,
  consentRisk
}: Pick<
  AuditResult,
  "detectedTags" | "missingTags" | "platformGuess" | "checkoutRisk" | "consentRisk"
>) {
  return [
    `Plataforma provavel: ${platformGuess}.`,
    `Tags encontradas: ${detectedTags.length || 0}.`,
    `Pontos ausentes ou nao detectaveis: ${missingTags.length || 0}.`,
    `Risco de checkout: ${translateRisk(checkoutRisk)}.`,
    `Risco de consentimento: ${translateRisk(consentRisk)}.`
  ].join(" ");
}

function createMockAuditResult(url: string): AuditResult {
  const seed = deterministicSeed(url);
  const hasCookieBanner = seed % 2 === 0;
  const checkoutIsUncertain = seed % 5 !== 0;

  return {
    detectedTags: ["Google Tag Manager", "GA4", "Meta Pixel", "dataLayer"],
    missingTags: [
      "Meta CAPI nao detectavel pelo front",
      "Enhanced Conversions nao detectavel pelo front",
      hasCookieBanner ? "Consent Mode V2 nao confirmado" : "Cookie banner"
    ],
    risks: [
      "A camada server-side da Meta nao e detectavel pelo front-end.",
      "Enhanced Conversions nao e detectavel pelo front-end.",
      hasCookieBanner
        ? "Cookie banner encontrado ou provavel; validar Consent Mode V2."
        : "Cookie banner ausente ou incerto; revisar consentimento.",
      checkoutIsUncertain
        ? "Checkout externo incerto; validar dominio, gateway e evento Purchase."
        : "Checkout parece sem evidencia critica no mock.",
      "Eventos server-side exigem validacao por plataforma ou backend."
    ],
    evidences: [
      {
        label: "GTM encontrado",
        description: "Mock identificou container Google Tag Manager no site.",
        source: "mock"
      },
      {
        label: "GA4 encontrado",
        description: "Mock identificou tag GA4 no site.",
        source: "mock"
      },
      {
        label: "Meta Pixel encontrado",
        description: "Mock identificou pixel client-side da Meta.",
        source: "mock"
      },
      {
        label: hasCookieBanner
          ? "Cookie banner encontrado ou provavel"
          : "Cookie banner ausente ou incerto",
        description:
          "Resultado temporario ate a auditoria Firecrawl real ser configurada.",
        source: "mock"
      }
    ],
    platformGuess: inferPlatformFromUrl(url),
    checkoutRisk: checkoutIsUncertain ? "medium" : "low",
    consentRisk: hasCookieBanner ? "medium" : "high",
    technicalSummary:
      "Auditoria mock: sinais client-side principais encontrados, mas governanca server-side, conversoes qualificadas, checkout e consentimento precisam de validacao."
  };
}

function deterministicSeed(value: string) {
  return Array.from(value).reduce(
    (accumulator, char) => accumulator + char.charCodeAt(0),
    0
  );
}

function detectExternalCheckout(context: DetectionContext) {
  const currentHost = new URL(context.url).hostname.replace(/^www\./, "");
  const checkoutKeywords =
    /checkout\.|\/checkout|pagseguro|pagar\.me|mercadopago|stripe|paypal|yampi|appmax|cartpanda|shopify\.com\/checkouts/i;

  if (checkoutKeywords.test(context.html) || checkoutKeywords.test(context.markdown)) {
    return true;
  }

  return context.links.some((link) => {
    try {
      const parsed = new URL(link, context.url);
      const linkHost = parsed.hostname.replace(/^www\./, "");
      return (
        parsed.href.toLowerCase().includes("checkout") && linkHost !== currentHost
      );
    } catch {
      return false;
    }
  });
}

function guessPlatform(detections: {
  shopify: boolean;
  woocommerce: boolean;
  vtex: boolean;
  nuvemshop: boolean;
}) {
  if (detections.shopify) {
    return "Shopify";
  }

  if (detections.woocommerce) {
    return "WooCommerce";
  }

  if (detections.vtex) {
    return "VTEX";
  }

  if (detections.nuvemshop) {
    return "Nuvemshop";
  }

  return "Nao identificado";
}

function inferPlatformFromUrl(url: string) {
  const normalizedUrl = url.toLowerCase();

  if (normalizedUrl.includes("shopify") || normalizedUrl.includes("myshopify")) {
    return "Shopify";
  }

  if (normalizedUrl.includes("nuvemshop") || normalizedUrl.includes("tiendanube")) {
    return "Nuvemshop";
  }

  if (normalizedUrl.includes("woocommerce")) {
    return "WooCommerce";
  }

  if (normalizedUrl.includes("vtex")) {
    return "VTEX";
  }

  return "Nao identificado";
}

function normalizeWebsiteUrl(url: string) {
  const trimmedUrl = url.trim();
  const urlWithProtocol = /^https?:\/\//i.test(trimmedUrl)
    ? trimmedUrl
    : `https://${trimmedUrl}`;
  const parsedUrl = new URL(urlWithProtocol);

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("Invalid URL protocol.");
  }

  if (isPrivateOrLocalHost(parsedUrl.hostname)) {
    throw new Error("Private or local URLs are not allowed.");
  }

  return parsedUrl.toString();
}

function isPrivateOrLocalHost(hostname: string) {
  const host = hostname.toLowerCase();

  return (
    host === "localhost" ||
    host.endsWith(".local") ||
    host === "0.0.0.0" ||
    host === "127.0.0.1" ||
    host.startsWith("10.") ||
    host.startsWith("192.168.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
  );
}

function unique(values: Array<string | null>) {
  return Array.from(new Set(values.filter(Boolean))) as string[];
}

function translateRisk(risk: AuditResult["checkoutRisk"] | AuditResult["consentRisk"]) {
  const riskMap = {
    low: "baixo",
    medium: "medio",
    high: "alto"
  };

  return riskMap[risk];
}
