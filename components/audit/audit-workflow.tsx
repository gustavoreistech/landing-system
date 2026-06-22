"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Cookie,
  Loader2,
  ScanSearch,
  ServerCog,
  ShoppingCart,
  Tags,
  XCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CallGuidanceCard } from "@/components/dashboard/call-guidance-card";
import { CallFlowNav } from "@/components/dashboard/call-flow-nav";
import { getDiagnosticData, saveDiagnosticData } from "@/lib/storage";
import type { AuditResult } from "@/types/audit";
import type { DiagnosticData } from "@/types/diagnostic";

const progressCards = [
  { label: "Verificando sinais", icon: Tags },
  { label: "Verificando plataforma", icon: ServerCog },
  { label: "Verificando consentimento", icon: Cookie },
  { label: "Verificando checkout", icon: ShoppingCart },
  { label: "Consolidando riscos", icon: ClipboardCheck }
];

export function AuditWorkflow() {
  const router = useRouter();
  const [diagnosticData, setDiagnosticData] = useState<DiagnosticData | null>(null);
  const [url, setUrl] = useState("");
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [activeProgress, setActiveProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const storedDiagnostic = getDiagnosticData();
    setDiagnosticData(storedDiagnostic);

    if (storedDiagnostic?.leadInfo.website) {
      setUrl(storedDiagnostic.leadInfo.website);
    }
  }, []);

  useEffect(() => {
    if (!isAuditing) {
      setActiveProgress(0);
      return;
    }

    const interval = window.setInterval(() => {
      setActiveProgress((current) =>
        current >= progressCards.length - 1 ? current : current + 1
      );
    }, 900);

    return () => window.clearInterval(interval);
  }, [isAuditing]);

  const normalizedDisplayUrl = useMemo(() => normalizeUrlForDisplay(url), [url]);

  async function handleAudit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setAuditResult(null);

    const normalizedUrl = normalizeUrlForRequest(url);

    if (!normalizedUrl) {
      setErrorMessage("Informe uma URL valida para auditar o site.");
      return;
    }

    setIsAuditing(true);

    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ url: normalizedUrl })
      });

      const payload = (await response.json()) as AuditResult | { error?: string };

      if (!response.ok || isAuditError(payload)) {
        throw new Error(
          isAuditError(payload) && payload.error
            ? payload.error
            : "Nao foi possivel auditar o site agora."
        );
      }

      if (!isAuditResult(payload)) {
        throw new Error("A auditoria retornou uma resposta inesperada.");
      }

      setActiveProgress(progressCards.length - 1);
      setAuditResult(payload);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Nao foi possivel auditar o site agora. Tente novamente."
      );
    } finally {
      setIsAuditing(false);
    }
  }

  function handleContinue() {
    if (diagnosticData && auditResult) {
      saveDiagnosticData({
        ...diagnosticData,
        auditResult
      });
    }

    router.push("/app/diagnostico");
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground">
      <section className="container space-y-8">
        <CallFlowNav currentStep="auditoria" />
        <header className="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-end">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
              <ScanSearch className="h-4 w-4" aria-hidden="true" />
              Soberior · Investigação técnica
            </div>
            <div className="max-w-3xl space-y-3">
              <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">
                Auditoria automatica do site
              </h1>
              <p className="text-base leading-7 text-muted-foreground">
                Em poucos segundos, mostramos o que o site deixa aparente para
                as plataformas, quais lacunas podem afetar qualidade de dados e
                qual prioridade isso gera para midia.
              </p>
            </div>
          </div>
          <Card className="bg-card/85 p-5">
            <p className="text-sm font-semibold text-foreground">
              Site em analise
            </p>
            <p className="mt-2 break-all text-sm leading-6 text-muted-foreground">
              {normalizedDisplayUrl || "Nenhum site carregado da calculadora."}
            </p>
          </Card>
        </header>

        <CallGuidanceCard
          opening="Agora vamos comparar o que foi declarado com o que o site deixa visivel do lado de fora."
          explanation="Explique que a auditoria nao substitui uma validacao completa dentro das plataformas. Ela serve para mostrar stack aparente, lacunas iniciais e riscos que podem justificar uma investigacao mais profunda."
          nextStep="Depois da auditoria, destaque primeiro stack atual, lacunas e proxima prioridade."
        />

        <div className="grid gap-6 lg:grid-cols-[24rem_1fr]">
          <Card className="h-fit bg-card/85 p-5 shadow-glow sm:p-6">
            <form onSubmit={handleAudit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="audit-url">URL do site</Label>
                <Input
                  id="audit-url"
                  type="text"
                  inputMode="url"
                  placeholder="https://exemplo.com"
                  value={url}
                  onChange={(event) => setUrl(event.target.value)}
                  disabled={isAuditing}
                  required
                />
              </div>
              {errorMessage ? (
                <div className="rounded-lg border border-accent/35 bg-accent/10 p-4 text-sm leading-6 text-accent">
                  {errorMessage}
                </div>
              ) : null}
              <Button type="submit" size="lg" className="w-full" disabled={isAuditing}>
                {isAuditing ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ScanSearch className="h-4 w-4" aria-hidden="true" />
                )}
                Auditar Site
              </Button>
            </form>

            <div className="mt-6 grid gap-3">
              {progressCards.map((card, index) => {
                const isDone = auditResult !== null || activeProgress > index;
                const isActive = isAuditing && activeProgress === index;

                return (
                  <div
                    key={card.label}
                    className={
                      isDone || isActive
                        ? "grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg border border-primary/30 bg-primary/10 p-3"
                        : "grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg border border-border bg-background/50 p-3"
                    }
                  >
                    <div
                      className={
                        isDone || isActive
                          ? "flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary"
                          : "flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-muted-foreground"
                      }
                    >
                      <card.icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <span className="text-sm font-medium">{card.label}</span>
                    {isActive ? (
                      <Loader2
                        className="h-4 w-4 animate-spin text-primary"
                        aria-hidden="true"
                      />
                    ) : isDone ? (
                      <CheckCircle2
                        className="h-4 w-4 text-primary"
                        aria-hidden="true"
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>

          <div className="space-y-5">
            {isAuditing ? <LoadingPanel /> : null}
            {!isAuditing && !auditResult ? <EmptyState /> : null}
            {auditResult ? (
              <AuditResultPanel result={auditResult} onContinue={handleContinue} />
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}

function LoadingPanel() {
  return (
    <Card className="bg-card/85 p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold">Analisando a home do site</h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            Estamos procurando scripts, sinais de plataforma, CMP, consent mode,
            possiveis pistas de checkout externo e riscos tecnicos iniciais.
          </p>
        </div>
      </div>
    </Card>
  );
}

function EmptyState() {
  return (
    <Card className="bg-card/85 p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
          <ScanSearch className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold">Pronto para auditar</h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
            A auditoria usa Firecrawl quando a chave esta configurada. Sem a
            chave, a API retorna um mock util para manter a demonstracao em call.
          </p>
        </div>
      </div>
    </Card>
  );
}

function AuditResultPanel({
  result,
  onContinue
}: {
  result: AuditResult;
  onContinue: () => void;
}) {
  const commercialCards = buildAuditCommercialReading(result);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <Card className="bg-card/85 p-6 sm:p-8">
        <div className="grid gap-5 md:grid-cols-3">
          <ResultMetric label="Plataforma provavel" value={result.platformGuess} />
          <ResultMetric
            label="Risco de checkout"
            value={translateRisk(result.checkoutRisk)}
          />
          <ResultMetric
            label="Risco de consentimento"
            value={translateRisk(result.consentRisk)}
          />
        </div>
        <div className="mt-6 rounded-lg border border-border bg-background/55 p-4">
          <p className="text-sm font-semibold text-foreground">Resumo tecnico</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {result.technicalSummary}
          </p>
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {commercialCards.map((card) => (
          <Card key={card.title} className="bg-card/85 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              {card.title}
            </p>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {card.description}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ListCard
          title="Tags encontradas"
          items={result.detectedTags}
          emptyText="Nenhuma tag detectada."
          tone="success"
        />
        <ListCard
          title="Tags ausentes"
          items={result.missingTags}
          emptyText="Nenhuma ausencia relevante detectada."
          tone="warning"
        />
      </div>

      <ListCard
        title="O que isso pode significar para midia"
        items={result.risks}
        emptyText="Nenhum risco tecnico consolidado."
        tone="warning"
      />

      <Card className="bg-card/85 p-6">
        <h2 className="text-xl font-semibold">Evidencias encontradas</h2>
        <div className="mt-5 grid gap-3">
          {result.evidences.length ? (
            result.evidences.map((evidence) => (
              <div
                key={`${evidence.label}-${evidence.description}`}
                className="rounded-lg border border-border bg-background/55 p-4"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-semibold">{evidence.label}</p>
                  <span className="w-fit rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                    {evidence.source}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {evidence.description}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              Nenhuma evidencia detalhada encontrada.
            </p>
          )}
        </div>
      </Card>

      <div className="flex justify-end">
        <Button size="lg" onClick={onContinue}>
          Ver diagnostico executivo
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </motion.div>
  );
}

function buildAuditCommercialReading(result: AuditResult) {
  const hasMetaPixel = result.detectedTags.some((tag) =>
    tag.toLowerCase().includes("meta")
  );
  const hasMetaCapiGap = result.missingTags.some((tag) =>
    tag.toLowerCase().includes("capi")
  );
  const hasEnhancedGap = result.missingTags.some((tag) =>
    tag.toLowerCase().includes("enhanced")
  );
  const hasConsentGap =
    result.consentRisk !== "low" ||
    result.missingTags.some((tag) => tag.toLowerCase().includes("consent"));

  return [
    {
      title: "Stack atual",
      description: result.detectedTags.length
        ? `${result.detectedTags.slice(0, 4).join(", ")} foram encontrados ou indicados na leitura inicial.`
        : "Nao encontramos sinais claros de mensuracao na home; isso pede validacao manual."
    },
    {
      title: "Lacunas tecnicas",
      description:
        hasMetaPixel && hasMetaCapiGap
          ? "Meta Pixel encontrado, mas a camada de sinais server-side nao e detectavel pelo front. Valide no Events Manager."
          : hasEnhancedGap
            ? "Conversoes qualificadas para Google nao foram identificadas; a plataforma pode receber menos sinais confiaveis."
            : "As lacunas precisam ser confirmadas dentro das plataformas antes de definir prioridade."
    },
    {
      title: "Riscos de midia",
      description:
        hasConsentGap || result.checkoutRisk !== "low"
          ? "Consentimento ou checkout podem reduzir qualidade de sinal e deixar parte da receita invisivel nos relatorios."
          : "Nao ha sinal critico imediato, mas eventos de funil ainda precisam de QA."
    },
    {
      title: "Proxima prioridade",
      description:
        hasMetaCapiGap
          ? "Priorizar melhoria da qualidade dos sinais enviados para Meta."
          : hasConsentGap
            ? "Priorizar governanca de consentimento e validacao dos sinais enviados."
            : "Avancar para dashboard executivo e plano de melhoria da confiabilidade dos dados."
    }
  ];
}

function ResultMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background/55 p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-xl font-semibold text-foreground">{value}</p>
    </div>
  );
}

function ListCard({
  title,
  items,
  emptyText,
  tone
}: {
  title: string;
  items: string[];
  emptyText: string;
  tone: "success" | "warning";
}) {
  return (
    <Card className="bg-card/85 p-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="mt-5 grid gap-3">
        {items.length ? (
          items.map((item) => (
            <div
              key={item}
              className="grid grid-cols-[auto_1fr] gap-3 rounded-lg border border-border bg-background/55 p-3"
            >
              {tone === "success" ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 text-accent" />
              )}
              <span className="text-sm leading-6 text-muted-foreground">{item}</span>
            </div>
          ))
        ) : (
          <div className="grid grid-cols-[auto_1fr] gap-3 rounded-lg border border-border bg-background/55 p-3">
            <XCircle className="mt-0.5 h-4 w-4 text-muted-foreground" />
            <span className="text-sm leading-6 text-muted-foreground">
              {emptyText}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}

function normalizeUrlForRequest(value: string) {
  try {
    const trimmedValue = value.trim();
    const withProtocol = /^https?:\/\//i.test(trimmedValue)
      ? trimmedValue
      : `https://${trimmedValue}`;
    const parsedUrl = new URL(withProtocol);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return null;
    }

    return parsedUrl.toString();
  } catch {
    return null;
  }
}

function normalizeUrlForDisplay(value: string) {
  return normalizeUrlForRequest(value) ?? value;
}

function translateRisk(risk: AuditResult["checkoutRisk"] | AuditResult["consentRisk"]) {
  const riskMap = {
    low: "Baixo",
    medium: "Medio",
    high: "Alto"
  };

  return riskMap[risk];
}

function isAuditError(payload: AuditResult | { error?: string }): payload is {
  error?: string;
} {
  return "error" in payload;
}

function isAuditResult(payload: AuditResult | { error?: string }): payload is AuditResult {
  return (
    "detectedTags" in payload &&
    "missingTags" in payload &&
    "risks" in payload &&
    "evidences" in payload &&
    "platformGuess" in payload &&
    "checkoutRisk" in payload &&
    "consentRisk" in payload &&
    "technicalSummary" in payload
  );
}
