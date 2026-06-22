"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CircleDollarSign,
  ClipboardCheck,
  DatabaseZap,
  Gauge,
  LineChart,
  ServerCog,
  ShieldCheck,
  Target,
  TrendingUp
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CallGuidanceCard } from "@/components/dashboard/call-guidance-card";
import { CallFlowNav } from "@/components/dashboard/call-flow-nav";
import { ProposalActions } from "@/components/proposal/proposal-actions";
import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent
} from "@/lib/formatters";
import {
  calculateFinancialProjection,
  calculateScores
} from "@/lib/scoring";
import { getDiagnosticData, saveDiagnosticData } from "@/lib/storage";
import type { DiagnosticData } from "@/types/diagnostic";

type PriorityLevel = "Baixa" | "Media" | "Alta" | "Critica";

const priorityPlan = [
  {
    title: "Qualidade de sinais para Meta",
    technicalImpact: "Camada mais confiavel para eventos e menor dependencia exclusiva do navegador.",
    mediaImpact: "Melhor qualidade de sinal para otimizacao, atribuicao e remarketing Meta.",
    complexity: "Media",
    businessValue: "Alto"
  },
  {
    title: "Qualidade de conversoes para Google",
    technicalImpact: "Envio consentido e qualificado de sinais para melhorar matching.",
    mediaImpact: "Mais confiabilidade para campanhas Google Ads e leitura de conversao.",
    complexity: "Baixa a media",
    businessValue: "Alto"
  },
  {
    title: "Governanca de consentimento",
    technicalImpact: "Padronizacao de consentimento para Google e GA4.",
    mediaImpact: "Menos perda de modelagem e maior previsibilidade em relatorios.",
    complexity: "Media",
    businessValue: "Alto"
  },
  {
    title: "Camada server-side de governanca",
    technicalImpact: "Camada propria para qualificar, organizar e distribuir eventos.",
    mediaImpact: "Reduz dependencia exclusiva do navegador e melhora consistencia dos sinais.",
    complexity: "Alta",
    businessValue: "Muito alto"
  },
  {
    title: "Governanca CRM/backend",
    technicalImpact: "Conexao entre vendas, leads, clientes e plataformas de midia.",
    mediaImpact: "Melhor matching e possibilidade de eventos de qualidade superior.",
    complexity: "Media a alta",
    businessValue: "Muito alto"
  },
  {
    title: "Monitoramento e QA",
    technicalImpact: "Rotina de validacao de eventos, deduplicacao e match quality.",
    mediaImpact: "Evita regressao e mantem confianca nos dados ao longo do tempo.",
    complexity: "Baixa",
    businessValue: "Alto"
  }
];

export function ExecutiveDashboard() {
  const [diagnosticData, setDiagnosticData] = useState<DiagnosticData | null>(null);
  const [presentationMode, setPresentationMode] = useState(false);

  useEffect(() => {
    const storedData = getDiagnosticData();

    if (!storedData) {
      return;
    }

    const scores = calculateScores(storedData);
    const recalculatedData = { ...storedData, scores };
    saveDiagnosticData(recalculatedData);
    setDiagnosticData(recalculatedData);
  }, []);

  if (!diagnosticData) {
    return <MissingDiagnosticState />;
  }

  const visibilityIndex = calculateDataVisibilityIndex(diagnosticData);
  const priority = getImplementationPriority(diagnosticData, visibilityIndex);

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground">
      <section className="container space-y-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="lg:flex-1">
            <CallFlowNav currentStep="diagnostico" />
          </div>
          <Button
            type="button"
            variant={presentationMode ? "default" : "secondary"}
            onClick={() => setPresentationMode((current) => !current)}
            className="w-full lg:w-auto"
          >
            {presentationMode ? "Modo completo" : "Modo apresentacao"}
          </Button>
        </div>
        <ExecutiveHeader data={diagnosticData} />
        <CallGuidanceCard
          opening="Aqui esta a leitura executiva: quanto da sua operacao parece estar visivel para decisao de midia e onde esta a prioridade."
          explanation="Comece pelo Data Visibility Index, depois mostre receita possivelmente invisivel e prioridade. Evite abrir a conversa pelos detalhes tecnicos; eles entram como justificativa depois."
          nextStep="Feche a apresentacao perguntando: faz sentido avancarmos com a proposta?"
        />
        <HeroDiagnostic
          data={diagnosticData}
          visibilityIndex={visibilityIndex}
          priority={priority}
        />
        <ImpactGrid data={diagnosticData} />
        <VisibilityFunnel data={diagnosticData} />
        {!presentationMode ? <PlatformDiagnosis data={diagnosticData} /> : null}
        {!presentationMode ? <Benchmark visibilityIndex={visibilityIndex} /> : null}
        <MeaningSection />
        <RecommendedPriorities />
        <CommercialCta data={diagnosticData} />
      </section>
    </main>
  );
}

function MissingDiagnosticState() {
  return (
    <main className="min-h-screen bg-background px-4 py-16 text-foreground">
      <section className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-2xl items-center">
        <Card className="w-full bg-card/85 p-8 text-center shadow-glow">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
            <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-6 text-3xl font-semibold">
            Nenhum diagnostico foi encontrado.
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Preencha a calculadora para gerar o painel executivo, as estimativas
            financeiras e a proposta comercial.
          </p>
          <Button asChild size="lg" className="mt-7">
            <Link href="/app/calculadora">Voltar para calculadora</Link>
          </Button>
        </Card>
      </section>
    </main>
  );
}

function ExecutiveHeader({ data }: { data: DiagnosticData }) {
  return (
    <header className="grid gap-6 rounded-lg border border-border bg-card/85 p-6 shadow-glow lg:grid-cols-[1fr_auto] lg:items-end">
      <div className="space-y-5">
        <div className="inline-flex w-fit items-center gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Soberior · Engenharia de Dados e Soberania Digital
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">
            {data.leadInfo.companyName}
          </h1>
          <p className="break-all text-base text-muted-foreground">
            {data.leadInfo.website}
          </p>
        </div>
      </div>
      <div className="grid gap-3 text-sm sm:grid-cols-3 lg:min-w-[30rem]">
        <HeaderMeta label="Segmento" value={data.leadInfo.segment} />
        <HeaderMeta label="Plataforma" value={data.leadInfo.platform} />
        <HeaderMeta label="Data" value={formatDate(new Date())} />
      </div>
    </header>
  );
}

function HeroDiagnostic({
  data,
  visibilityIndex,
  priority
}: {
  data: DiagnosticData;
  visibilityIndex: number;
  priority: PriorityLevel;
}) {
  const projection = calculateFinancialProjection(data);

  return (
    <section className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
      <Card className="relative overflow-hidden border-primary/30 bg-primary/10 p-6 shadow-glow sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:items-center">
          <div className="flex h-44 w-44 items-center justify-center rounded-full border border-primary/35 bg-background/55">
            <div className="text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                Data Visibility
              </p>
              <p className="mt-2 text-6xl font-semibold">{visibilityIndex}</p>
              <p className="text-sm text-muted-foreground">/100</p>
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Indice de Visibilidade dos Dados
            </p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              {getVisibilityMessage(visibilityIndex)}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">
              Este indice combina maturidade dos dados, risco de perda de
              atribuicao e oportunidade de governanca para mostrar quanto da
              operacao parece estar visivel e bem mensurada.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <MiniMetric
                label="Receita invisivel"
                value={formatCurrency(projection.potentiallyInvisibleRevenue)}
              />
              <MiniMetric label="Prioridade" value={priority} />
              <MiniMetric
                label="Lead Fit"
                value={`${data.scores.leadFitScore}/100`}
              />
            </div>
          </div>
        </div>
      </Card>

      <Card className="bg-card/85 p-6 sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          O ponto comercial
        </p>
        <h2 className="mt-3 text-2xl font-semibold">
          As plataformas podem estar tomando decisoes com uma visao parcial da
          realidade.
        </h2>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          Nao prometemos aumento de vendas. Criamos uma infraestrutura para que
          suas decisoes de midia sejam tomadas com dados mais confiaveis. Parte
          da receita pode estar invisivel nos relatorios, afetando leitura de
          ROAS, CPA e escala.
        </p>
      </Card>
    </section>
  );
}

function ImpactGrid({ data }: { data: DiagnosticData }) {
  const projection = calculateFinancialProjection(data);
  const metrics = [
    {
      label: "Receita mensal informada",
      value: formatCurrency(projection.monthlyRevenue),
      icon: CircleDollarSign
    },
    {
      label: "Investimento em midia",
      value: formatCurrency(projection.totalMonthlySpend),
      icon: TrendingUp
    },
    {
      label: "Conversoes mensais",
      value: formatNumber(projection.monthlyConversions),
      icon: Target
    },
    {
      label: "Conversoes potencialmente subatribuidas",
      value: formatNumber(projection.potentiallySubattributedConversions),
      icon: AlertTriangle
    },
    {
      label: "Receita possivelmente invisivel",
      value: formatCurrency(projection.potentiallyInvisibleRevenue),
      icon: BarChart3
    }
  ];

  return (
    <Card className="bg-card/85 p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <CircleDollarSign className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Impacto financeiro
          </p>
          <h2 className="text-2xl font-semibold">
            Receita possivelmente invisivel nos relatorios
          </h2>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>
      <p className="mt-5 rounded-lg border border-border bg-background/55 p-4 text-sm leading-6 text-muted-foreground">
        Esse valor nao representa vendas novas garantidas. Representa uma
        estimativa de receita que pode nao estar sendo corretamente atribuida nas
        plataformas.
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <RecoveryCard
          label="Conservador"
          rate={projection.conservativeRecoveryRate}
          value={projection.conservativeRecoveryPotential}
        />
        <RecoveryCard
          label="Provavel"
          rate={projection.probableRecoveryRate}
          value={projection.probableRecoveryPotential}
        />
        <RecoveryCard
          label="Otimista"
          rate={projection.optimisticRecoveryRate}
          value={projection.optimisticRecoveryPotential}
        />
      </div>
    </Card>
  );
}

function VisibilityFunnel({ data }: { data: DiagnosticData }) {
  const projection = calculateFinancialProjection(data);
  const tracked = Math.max(
    0,
    projection.monthlyConversions -
      projection.potentiallySubattributedConversions
  );
  const attributed = tracked * 0.88;
  const algorithmSignals = attributed * (data.scores.trackingMaturityScore / 100);
  const steps = [
    { label: "Vendas reais", value: projection.monthlyConversions, percent: 1 },
    {
      label: "Eventos rastreados",
      value: tracked,
      percent: tracked / Math.max(projection.monthlyConversions, 1)
    },
    {
      label: "Conversoes atribuidas",
      value: attributed,
      percent: attributed / Math.max(projection.monthlyConversions, 1)
    },
    {
      label: "Sinais usados pelos algoritmos",
      value: algorithmSignals,
      percent: algorithmSignals / Math.max(projection.monthlyConversions, 1)
    }
  ];

  return (
    <Card className="bg-card/85 p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <LineChart className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-semibold">Funil de visibilidade</h2>
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        {steps.map((step, index) => (
          <div key={step.label} className="relative rounded-lg border border-border bg-background/55 p-4">
            <p className="text-sm text-muted-foreground">{step.label}</p>
            <p className="mt-2 text-3xl font-semibold">{formatNumber(step.value)}</p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${Math.max(8, Math.min(100, step.percent * 100))}%` }}
              />
            </div>
            {index < steps.length - 1 ? (
              <ArrowRight className="absolute -right-3 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-primary lg:block" />
            ) : null}
          </div>
        ))}
      </div>
    </Card>
  );
}

function PlatformDiagnosis({ data }: { data: DiagnosticData }) {
  const cards = buildPlatformDiagnosis(data);

  return (
    <Card className="bg-card/85 p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <DatabaseZap className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Diagnostico por plataforma
          </p>
          <h2 className="text-2xl font-semibold">
            Onde a qualidade de sinal pode estar quebrando
          </h2>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <PlatformCard key={card.title} {...card} />
        ))}
      </div>
    </Card>
  );
}

function Benchmark({ visibilityIndex }: { visibilityIndex: number }) {
  return (
    <Card className="bg-card/85 p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <Gauge className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-semibold">Benchmark de visibilidade</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <BenchmarkBar label="Tracking basico" value={55} caption="45-60" />
        <BenchmarkBar label="Seu cenario" value={visibilityIndex} caption={`${visibilityIndex}/100`} highlight />
        <BenchmarkBar label="Operacoes maduras" value={88} caption="85+" />
      </div>
    </Card>
  );
}

function MeaningSection() {
  const items = [
    "As plataformas de midia podem estar otimizando campanhas com uma visao parcial da realidade.",
    "Isso pode afetar leitura de ROAS, CPA, remarketing, publicos e decisoes de escala.",
    "A melhoria de mensuracao nao promete vendas novas; ela aumenta confianca sobre o que ja acontece.",
    "Server-side cria uma camada mais confiavel para coletar, enriquecer e distribuir eventos."
  ];

  return (
    <Card className="bg-card/85 p-6">
      <h2 className="text-2xl font-semibold">
        O que isso significa para sua operacao
      </h2>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {items.map((item) => (
          <div
            key={item}
            className="grid grid-cols-[auto_1fr] gap-3 rounded-lg border border-border bg-background/55 p-4"
          >
            <CheckCircle2 className="mt-1 h-4 w-4 text-primary" />
            <p className="text-sm leading-6 text-muted-foreground">{item}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function RecommendedPriorities() {
  return (
    <Card className="bg-card/85 p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <ServerCog className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Prioridades recomendadas
          </p>
          <h2 className="text-2xl font-semibold">
            Ordem sugerida para melhorar confiabilidade e governanca dos dados
          </h2>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {priorityPlan.map((item, index) => (
          <div key={item.title} className="rounded-lg border border-border bg-background/55 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Prioridade {index + 1}
            </p>
            <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
            <PriorityLine label="Impacto tecnico" value={item.technicalImpact} />
            <PriorityLine label="Impacto em midia" value={item.mediaImpact} />
            <div className="mt-4 grid grid-cols-2 gap-3">
              <MiniMetric label="Complexidade" value={item.complexity} />
              <MiniMetric label="Valor" value={item.businessValue} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function CommercialCta({ data }: { data: DiagnosticData }) {
  const leadFitScore = data.scores.leadFitScore;
  const message =
    leadFitScore >= 70
      ? "Este cenario tem alto potencial para um projeto de governanca de dados de marketing."
      : leadFitScore >= 40
        ? "Recomendamos um diagnostico tecnico complementar antes do projeto."
        : "Recomendamos corrigir fundamentos antes de um projeto completo.";

  return (
    <Card className="border-primary/30 bg-card/85 p-6 shadow-glow sm:p-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <TrendingUp className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Proximo passo comercial
          </p>
          <h2 className="mt-3 text-3xl font-semibold">{message}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            O proximo passo e transformar o diagnostico em um plano comercial:
            prioridades, governanca, cronograma, investimento e validacao da
            qualidade dos sinais.
          </p>
          <p className="mt-5 rounded-lg border border-primary/25 bg-primary/10 p-4 text-lg font-semibold text-foreground">
            Faz sentido avancarmos com a proposta?
          </p>
        </div>
        <div className="flex flex-col gap-3">
          {leadFitScore >= 70 ? (
            <>
              <ProposalActions data={data} />
              <Button variant="secondary" size="lg" className="w-full">
                Solicitar Contrato
              </Button>
              <Button variant="secondary" size="lg" className="w-full">
                Agendar proxima etapa
              </Button>
            </>
          ) : leadFitScore >= 40 ? (
            <>
              <ProposalActions data={data} />
              <Button variant="secondary" size="lg" className="w-full">
                Agendar analise complementar
              </Button>
            </>
          ) : (
            <Button asChild variant="secondary" size="lg" className="w-full">
              <Link href="/app/calculadora">Revisar diagnostico</Link>
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

function HeaderMeta({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/55 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/55 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}) {
  return (
    <div className="rounded-lg border border-border bg-background/55 p-4">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm leading-6 text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}

function RecoveryCard({
  label,
  rate,
  value
}: {
  label: string;
  rate: number;
  value: number;
}) {
  return (
    <div className="rounded-lg border border-primary/25 bg-primary/10 p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-xl font-semibold">{formatCurrency(value)}</p>
      <p className="mt-1 text-xs text-muted-foreground">
        {formatPercent(rate)} do valor possivelmente invisivel
      </p>
    </div>
  );
}

function PlatformCard({
  title,
  status,
  risk,
  problem,
  recommendation
}: {
  title: string;
  status: string;
  risk: string;
  problem: string;
  recommendation: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-background/55 p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        <span className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
          {risk}
        </span>
      </div>
      <p className="mt-4 text-sm font-medium text-primary">{status}</p>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">{problem}</p>
      <p className="mt-3 text-sm font-medium text-foreground">{recommendation}</p>
    </div>
  );
}

function BenchmarkBar({
  label,
  value,
  caption,
  highlight = false
}: {
  label: string;
  value: number;
  caption: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "rounded-lg border border-primary/35 bg-primary/10 p-4"
          : "rounded-lg border border-border bg-background/55 p-4"
      }
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">{label}</p>
        <span className="text-sm text-muted-foreground">{caption}</span>
      </div>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-secondary">
        <div className="h-full rounded-full bg-primary" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function PriorityLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="mt-4">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">{value}</p>
    </div>
  );
}

function calculateDataVisibilityIndex(data: DiagnosticData) {
  const score =
    data.scores.trackingMaturityScore * 0.42 +
    (100 - data.scores.attributionLossScore) * 0.38 +
    data.scores.serverSideOpportunityScore * 0.2;

  return Math.max(0, Math.min(100, Math.round(score)));
}

function getVisibilityMessage(score: number) {
  if (score <= 39) {
    return "Sua operacao possui baixa visibilidade dos dados de marketing.";
  }

  if (score <= 69) {
    return "Sua operacao possui visibilidade parcial e risco relevante de perda de atribuicao.";
  }

  if (score <= 84) {
    return "Sua operacao possui boa base, mas ainda ha oportunidades claras de melhoria.";
  }

  return "Sua operacao possui alta maturidade, com oportunidades pontuais de otimizacao.";
}

function getImplementationPriority(
  data: DiagnosticData,
  visibilityIndex: number
): PriorityLevel {
  if (
    visibilityIndex < 45 ||
    data.scores.attributionLossScore >= 75 ||
    data.scores.serverSideOpportunityScore >= 85
  ) {
    return "Critica";
  }

  if (
    visibilityIndex < 65 ||
    data.scores.attributionLossScore >= 55 ||
    data.scores.serverSideOpportunityScore >= 70
  ) {
    return "Alta";
  }

  if (visibilityIndex < 85) {
    return "Media";
  }

  return "Baixa";
}

function buildPlatformDiagnosis(data: DiagnosticData) {
  return [
    {
      title: "Meta Ads",
      status: data.trackingInfo.usesMetaPixel ? "Pixel identificado" : "Pixel nao confirmado",
      risk: data.trackingInfo.usesMetaCapi ? "Menor" : "Alto",
      problem: data.trackingInfo.usesMetaCapi
        ? "A base existe, mas ainda precisa validar consistencia e qualidade dos eventos."
        : "Sem camada server-side confirmada, a Meta pode receber menos sinais de compra e lead.",
      recommendation: "Melhorar governanca e qualidade dos sinais enviados para Meta."
    },
    {
      title: "Google Ads",
      status: data.trackingInfo.usesGoogleAdsTracking ? "Tracking ativo" : "Tracking incerto",
      risk: data.trackingInfo.usesEnhancedConversions ? "Menor" : "Medio/Alto",
      problem: data.trackingInfo.usesEnhancedConversions
        ? "A base de matching existe, mas exige QA de consentimento e qualidade."
        : "O Google pode estar recebendo menos sinais qualificados para conversao.",
      recommendation: "Melhorar qualidade de conversoes e validar governanca de consentimento."
    },
    {
      title: "GA4",
      status: data.trackingInfo.usesGa4 ? "GA4 informado" : "GA4 nao informado",
      risk: data.trackingInfo.usesGa4 ? "Medio" : "Alto",
      problem: data.trackingInfo.usesGa4
        ? "Eventos podem existir, mas precisam de consistencia entre navegador e camada de dados."
        : "Sem GA4 confiavel, a leitura executiva de funil fica limitada.",
      recommendation: "Validar eventos-chave e consistencia da mensuracao em GA4."
    },
    {
      title: "TikTok",
      status: data.trackingInfo.usesTiktokPixel ? "Pixel informado" : "Baixa cobertura",
      risk: data.trackingInfo.usesTiktokEventsApi ? "Menor" : "Medio",
      problem: data.trackingInfo.usesTiktokEventsApi
        ? "A integracao de eventos aumenta resiliencia, mas ainda precisa validacao de funil."
        : "Campanhas TikTok podem depender demais do navegador.",
      recommendation: "Avaliar melhoria de sinais TikTok se houver investimento relevante."
    },
    {
      title: "CRM/Backend",
      status: data.trackingInfo.usesCrm ? "CRM disponivel" : "CRM ausente",
      risk: data.trackingInfo.usesCrm ? "Oportunidade" : "Limitacao",
      problem: data.trackingInfo.usesCrm
        ? "Ha potencial para matching avancado e eventos de maior qualidade."
        : "Sem CRM, parte do enriquecimento e reconciliacao fica limitada.",
      recommendation: "Conectar CRM/backend a governanca de dados de marketing."
    }
  ];
}
