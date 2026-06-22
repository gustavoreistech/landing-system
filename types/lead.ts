export type LeadSegment =
  | "Ecommerce"
  | "Infoproduto"
  | "Lead Gen"
  | "SaaS"
  | "Outro";

export type AdPlatform = "Meta" | "Google" | "TikTok" | "Todos";

export type CommercePlatform =
  | "Shopify"
  | "WooCommerce"
  | "VTEX"
  | "Nuvemshop"
  | "Tray"
  | "Magento"
  | "Custom"
  | "Outro";

export type BuyingDecisionTime =
  | "Mesmo dia"
  | "1-3 dias"
  | "4-7 dias"
  | "8-14 dias"
  | "15+ dias";

export interface LeadInfo {
  companyName: string;
  contactName: string;
  email: string;
  whatsapp: string;
  website: string;
  segment: LeadSegment;
  platform: CommercePlatform;
}

export interface MediaInfo {
  metaAdsSpend: number;
  googleAdsSpend: number;
  tiktokAdsSpend: number;
  monthlyRevenue: number;
  averageOrderValue: number;
  monthlyConversions: number;
  currentRoas: number;
  currentCpa: number;
}

export interface TrafficInfo {
  monthlySessions: number;
  mobilePercentage: number;
  safariIosPercentage: number | null;
  buyingDecisionTime: BuyingDecisionTime;
}

export interface TrackingInfo {
  usesGtm: boolean;
  usesGa4: boolean;
  usesMetaPixel: boolean;
  usesMetaCapi: boolean;
  usesGoogleAdsTracking: boolean;
  usesEnhancedConversions: boolean;
  usesTiktokPixel: boolean;
  usesTiktokEventsApi: boolean;
  usesConsentModeV2: boolean;
  usesCrm: boolean;
  hasLogin: boolean;
  sameDomainCheckout: boolean;
  externalCheckout: boolean;
  usesExternalGateway: boolean;
}
