import {
  Activity,
  BarChart3,
  Blocks,
  BotOff,
  BriefcaseBusiness,
  CheckCircle2,
  CloudCog,
  Cookie,
  DatabaseZap,
  Gauge,
  GraduationCap,
  LineChart,
  Megaphone,
  MousePointerClick,
  Radar,
  ScanSearch,
  ServerCog,
  ShoppingCart,
  Target,
  UsersRound
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type IconCard = {
  title: string;
  description: string;
  icon: LucideIcon;
};

export type AudienceCard = {
  title: string;
  icon: LucideIcon;
};

export const problemCards: IconCard[] = [
  {
    title: "Safari e ITP reduzem cookies",
    description:
      "Janelas de atribuicao e persistencia de identificadores ficam mais curtas em navegadores restritivos.",
    icon: Cookie
  },
  {
    title: "Sinais podem nao chegar completos",
    description:
      "Parte dos eventos pode nao ser entregue com qualidade suficiente para leitura de midia.",
    icon: BotOff
  },
  {
    title: "Plataformas recebem dados incompletos",
    description:
      "Meta, Google e GA4 passam a enxergar uma amostra menor do comportamento real do usuario.",
    icon: Blocks
  },
  {
    title: "Campanhas decidem com menos sinais",
    description:
      "As plataformas podem tomar decisoes com uma visao parcial da sua operacao.",
    icon: Activity
  }
];

export const solutionCards: IconCard[] = [
  {
    title: "Diagnostico de confiabilidade dos dados",
    description:
      "Leitura da qualidade dos sinais enviados para Meta, Google, GA4 e demais plataformas.",
    icon: ScanSearch
  },
  {
    title: "Auditoria de visibilidade",
    description:
      "Identificacao de lacunas que podem afetar atribuicao, governanca e leitura de performance.",
    icon: Radar
  },
  {
    title: "Calculo de perda de atribuicao",
    description:
      "Estimativa de receita invisivel nos relatorios com base em volume, canais e maturidade de tracking.",
    icon: Gauge
  },
  {
    title: "Recomendacao de governanca server-side",
    description:
      "Plano para reduzir dependencia exclusiva do navegador e melhorar qualidade dos sinais.",
    icon: ServerCog
  }
];

export const audienceCards: AudienceCard[] = [
  { title: "Ecommerce", icon: ShoppingCart },
  { title: "Infoproduto", icon: GraduationCap },
  { title: "Lead Generation", icon: UsersRound },
  { title: "SaaS", icon: CloudCog },
  { title: "Midia paga", icon: Megaphone }
];

export const benefitCards: IconCard[] = [
  {
    title: "Melhor visibilidade de conversoes",
    description:
      "Mais clareza sobre eventos que hoje podem nao aparecer corretamente nas plataformas.",
    icon: BarChart3
  },
  {
    title: "Melhor qualidade de dados",
    description:
      "Identificacao de lacunas tecnicas que afetam consistencia, deduplicacao e parametros.",
    icon: DatabaseZap
  },
  {
    title: "Melhor match com Meta e Google",
    description:
      "Recomendacoes para melhorar qualidade dos sinais de forma segura e consentida.",
    icon: Target
  },
  {
    title: "Diagnostico tecnico e financeiro",
    description:
      "Traducao de falhas de tracking em impacto potencial nos relatorios e na otimizacao.",
    icon: LineChart
  },
  {
    title: "Plano de acao personalizado",
    description:
      "Priorizacao objetiva para evoluir confiabilidade, governanca e visibilidade dos dados.",
    icon: CheckCircle2
  },
  {
    title: "Decisoes com mais contexto",
    description:
      "Base mais confiavel para avaliar canais, campanhas e criativos sem promessas irreais.",
    icon: BriefcaseBusiness
  }
];

export const platformOptions = ["Meta", "Google", "TikTok", "Todos"] as const;

export type PlatformOption = (typeof platformOptions)[number];

export const investmentOptions = [
  "Ate R$ 10 mil",
  "R$ 10 mil a R$ 50 mil",
  "R$ 50 mil a R$ 150 mil",
  "Acima de R$ 150 mil"
] as const;

export type InvestmentOption = (typeof investmentOptions)[number];

export const diagnosticSignals = [
  "Qualidade dos Sinais",
  "Governança de Dados",
  "Visibilidade Meta",
  "Visibilidade Google",
  "Infraestrutura Server-Side",
  "Soberania Digital"
];

export const heroMetrics = [
  { label: "Vendas reais", value: "100", icon: MousePointerClick },
  { label: "Visiveis nas plataformas", value: "70-85", icon: BarChart3 },
  { label: "Sinais em risco", value: "15-30%", icon: Gauge }
];
