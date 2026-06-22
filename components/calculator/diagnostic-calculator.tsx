"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Controller,
  type FieldPath,
  type UseFormReturn,
  useForm
} from "react-hook-form";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CircleDollarSign,
  Globe2,
  Radar,
  ShieldCheck
} from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { CallGuidanceCard } from "@/components/dashboard/call-guidance-card";
import { CallFlowNav } from "@/components/dashboard/call-flow-nav";
import { formatCurrency } from "@/lib/formatters";
import { calculateScores } from "@/lib/scoring";
import { saveDiagnosticData } from "@/lib/storage";
import type { AuditResult } from "@/types/audit";
import type { DiagnosticData } from "@/types/diagnostic";
import type {
  BuyingDecisionTime,
  CommercePlatform,
  LeadSegment,
  TrackingInfo
} from "@/types/lead";

const leadSegments = [
  "Ecommerce",
  "Lead Gen",
  "Infoproduto",
  "SaaS",
  "Outro"
] as const satisfies readonly LeadSegment[];

const commercePlatforms = [
  "Shopify",
  "WooCommerce",
  "VTEX",
  "Nuvemshop",
  "Tray",
  "Magento",
  "Custom",
  "Outro"
] as const satisfies readonly CommercePlatform[];

const buyingDecisionTimes = [
  "Mesmo dia",
  "1-3 dias",
  "4-7 dias",
  "8-14 dias",
  "15+ dias"
] as const satisfies readonly BuyingDecisionTime[];

const requiredText = z.string().min(2, "Preencha este campo.");
const moneyNumber = z.coerce.number().min(0, "Informe um valor maior ou igual a zero.");
const positiveNumber = z.coerce.number().min(0, "Informe um numero valido.");
const percentageNumber = z.coerce
  .number()
  .min(0, "Minimo 0%.")
  .max(100, "Maximo 100%.");

const calculatorSchema = z.object({
  leadInfo: z.object({
    companyName: requiredText,
    contactName: requiredText,
    email: z.string().email("Informe um email valido."),
    whatsapp: z.string().min(8, "Informe um WhatsApp valido."),
    website: z.string().url("Informe uma URL com https:// ou http://."),
    segment: z.enum(leadSegments),
    platform: z.enum(commercePlatforms)
  }),
  mediaInfo: z.object({
    metaAdsSpend: moneyNumber,
    googleAdsSpend: moneyNumber,
    tiktokAdsSpend: moneyNumber,
    monthlyRevenue: moneyNumber,
    averageOrderValue: moneyNumber,
    monthlyConversions: positiveNumber,
    currentRoas: positiveNumber,
    currentCpa: moneyNumber
  }),
  trafficInfo: z.object({
    monthlySessions: positiveNumber,
    mobilePercentage: percentageNumber,
    safariIosPercentage: z.preprocess(
      (value) => (value === "" || value === null ? null : Number(value)),
      z.number().min(0).max(100).nullable()
    ),
    buyingDecisionTime: z.enum(buyingDecisionTimes)
  }),
  trackingInfo: z.object({
    usesGtm: z.boolean(),
    usesGa4: z.boolean(),
    usesMetaPixel: z.boolean(),
    usesMetaCapi: z.boolean(),
    usesGoogleAdsTracking: z.boolean(),
    usesEnhancedConversions: z.boolean(),
    usesTiktokPixel: z.boolean(),
    usesTiktokEventsApi: z.boolean(),
    usesConsentModeV2: z.boolean(),
    usesCrm: z.boolean(),
    hasLogin: z.boolean(),
    sameDomainCheckout: z.boolean(),
    externalCheckout: z.boolean(),
    usesExternalGateway: z.boolean()
  })
});

type CalculatorFormValues = z.infer<typeof calculatorSchema>;
type CalculatorFieldPath = FieldPath<CalculatorFormValues>;
type TrackingFieldName = `trackingInfo.${keyof TrackingInfo}`;

const steps: Array<{
  title: string;
  description: string;
  icon: typeof Building2;
  fields: CalculatorFieldPath[];
}> = [
  {
    title: "Dados da empresa",
    description: "Contexto comercial e operacional do lead.",
    icon: Building2,
    fields: [
      "leadInfo.companyName",
      "leadInfo.contactName",
      "leadInfo.email",
      "leadInfo.whatsapp",
      "leadInfo.website",
      "leadInfo.segment",
      "leadInfo.platform"
    ]
  },
  {
    title: "Dados de midia",
    description: "Volume de investimento, receita e eficiencia atual.",
    icon: CircleDollarSign,
    fields: [
      "mediaInfo.metaAdsSpend",
      "mediaInfo.googleAdsSpend",
      "mediaInfo.tiktokAdsSpend",
      "mediaInfo.monthlyRevenue",
      "mediaInfo.averageOrderValue",
      "mediaInfo.monthlyConversions",
      "mediaInfo.currentRoas",
      "mediaInfo.currentCpa"
    ]
  },
  {
    title: "Dados de trafego",
    description: "Ambiente de navegacao e tempo de decisao.",
    icon: Globe2,
    fields: [
      "trafficInfo.monthlySessions",
      "trafficInfo.mobilePercentage",
      "trafficInfo.safariIosPercentage",
      "trafficInfo.buyingDecisionTime"
    ]
  },
  {
    title: "Tracking atual",
    description: "Confiabilidade dos dados e riscos de mensuracao.",
    icon: Radar,
    fields: [
      "trackingInfo.usesGtm",
      "trackingInfo.usesGa4",
      "trackingInfo.usesMetaPixel",
      "trackingInfo.usesMetaCapi",
      "trackingInfo.usesGoogleAdsTracking",
      "trackingInfo.usesEnhancedConversions",
      "trackingInfo.usesTiktokPixel",
      "trackingInfo.usesTiktokEventsApi",
      "trackingInfo.usesConsentModeV2",
      "trackingInfo.usesCrm",
      "trackingInfo.hasLogin",
      "trackingInfo.sameDomainCheckout",
      "trackingInfo.externalCheckout",
      "trackingInfo.usesExternalGateway"
    ]
  }
];

const defaultValues: CalculatorFormValues = {
  leadInfo: {
    companyName: "",
    contactName: "",
    email: "",
    whatsapp: "",
    website: "",
    segment: "Ecommerce",
    platform: "Shopify"
  },
  mediaInfo: {
    metaAdsSpend: 0,
    googleAdsSpend: 0,
    tiktokAdsSpend: 0,
    monthlyRevenue: 0,
    averageOrderValue: 0,
    monthlyConversions: 0,
    currentRoas: 0,
    currentCpa: 0
  },
  trafficInfo: {
    monthlySessions: 0,
    mobilePercentage: 70,
    safariIosPercentage: null,
    buyingDecisionTime: "1-3 dias"
  },
  trackingInfo: {
    usesGtm: true,
    usesGa4: true,
    usesMetaPixel: true,
    usesMetaCapi: false,
    usesGoogleAdsTracking: true,
    usesEnhancedConversions: false,
    usesTiktokPixel: false,
    usesTiktokEventsApi: false,
    usesConsentModeV2: false,
    usesCrm: false,
    hasLogin: false,
    sameDomainCheckout: true,
    externalCheckout: false,
    usesExternalGateway: true
  }
};

export function DiagnosticCalculator() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const form = useForm<CalculatorFormValues>({
    resolver: zodResolver(calculatorSchema),
    defaultValues,
    mode: "onBlur"
  });

  const watchedValues = form.watch();
  const progress = ((currentStep + 1) / steps.length) * 100;
  const activeStep = steps[currentStep];

  async function handleNext() {
    const isValid = await form.trigger(activeStep.fields, {
      shouldFocus: true
    });

    if (isValid) {
      setCurrentStep((step) => Math.min(step + 1, steps.length - 1));
    }
  }

  function handleBack() {
    setCurrentStep((step) => Math.max(step - 1, 0));
  }

  function handleSubmit(values: CalculatorFormValues) {
    const auditResult = createInitialAuditResult();
    const scores = calculateScores(values);
    const diagnosticData: DiagnosticData = {
      ...values,
      auditResult,
      scores
    };

    saveDiagnosticData(diagnosticData);
    router.push("/app/auditoria");
  }

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground">
      <section className="container space-y-8">
        <CallFlowNav currentStep="calculadora" />
        <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
          <div className="space-y-6">
            <header className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Soberior · Diagnóstico assistido
              </div>
              <div className="max-w-3xl space-y-3">
                <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">
                  Vamos traduzir sua operacao em riscos e oportunidades de
                  mensuracao.
                </h1>
                <p className="text-base leading-7 text-muted-foreground">
                  Preencha junto com o cliente. Enquanto os dados entram, a
                  leitura consultiva mostra o que pode estar afetando qualidade
                  dos sinais, recuperacao de atribuicao e tomada de decisao.
                </p>
              </div>
            </header>

            <CallGuidanceCard
              opening="Agora vou transformar sua operacao em uma leitura objetiva de risco, oportunidade e prioridade."
              explanation="Preencha em voz alta com o cliente e use os insights laterais para comentar o impacto comercial de cada resposta. O objetivo e parecer uma conversa guiada, nao um formulario tecnico."
              nextStep="Ao final, conecte os dados declarados com a auditoria automatica do site."
            />

            <Card className="bg-card/85 p-5 shadow-glow sm:p-6">
              <div className="mb-6 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Etapa {currentStep + 1} de {steps.length}
                    </p>
                    <h2 className="mt-1 text-2xl font-semibold">
                      {activeStep.title}
                    </h2>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                    <activeStep.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                </div>
                <p className="text-sm leading-6 text-muted-foreground">
                  {activeStep.description}
                </p>
                <div className="h-2 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <form onSubmit={form.handleSubmit(handleSubmit)}>
                <motion.div
                  key={currentStep}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24 }}
                >
                  {currentStep === 0 ? <CompanyStep form={form} /> : null}
                  {currentStep === 1 ? <MediaStep form={form} /> : null}
                  {currentStep === 2 ? <TrafficStep form={form} /> : null}
                  {currentStep === 3 ? <TrackingStep form={form} /> : null}
                </motion.div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-between">
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full sm:w-auto"
                    onClick={handleBack}
                    disabled={currentStep === 0}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Voltar
                  </Button>

                  {currentStep < steps.length - 1 ? (
                    <Button type="button" className="w-full sm:w-auto" onClick={handleNext}>
                      Proximo
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button type="submit" className="w-full sm:w-auto">
                      Continuar para auditoria
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </form>
            </Card>
          </div>

          <ConsultativeReading values={watchedValues} currentStep={currentStep} />
        </div>
      </section>
    </main>
  );
}

type FormApi = UseFormReturn<CalculatorFormValues>;

function CompanyStep({ form }: { form: FormApi }) {
  const {
    register,
    formState: { errors }
  } = form;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <TextField
        label="Nome da empresa"
        error={errors.leadInfo?.companyName?.message}
      >
        <Input {...register("leadInfo.companyName")} />
      </TextField>
      <TextField
        label="Nome do responsavel"
        error={errors.leadInfo?.contactName?.message}
      >
        <Input {...register("leadInfo.contactName")} />
      </TextField>
      <TextField label="Email" error={errors.leadInfo?.email?.message}>
        <Input type="email" {...register("leadInfo.email")} />
      </TextField>
      <TextField label="WhatsApp" error={errors.leadInfo?.whatsapp?.message}>
        <Input inputMode="tel" {...register("leadInfo.whatsapp")} />
      </TextField>
      <TextField label="Site" error={errors.leadInfo?.website?.message}>
        <Input placeholder="https://seudominio.com.br" {...register("leadInfo.website")} />
      </TextField>
      <TextField label="Segmento" error={errors.leadInfo?.segment?.message}>
        <Select {...register("leadInfo.segment")}>
          {leadSegments.map((segment) => (
            <option key={segment} value={segment}>
              {segment}
            </option>
          ))}
        </Select>
      </TextField>
      <TextField
        label="Plataforma"
        error={errors.leadInfo?.platform?.message}
        className="sm:col-span-2"
      >
        <Select {...register("leadInfo.platform")}>
          {commercePlatforms.map((platform) => (
            <option key={platform} value={platform}>
              {platform}
            </option>
          ))}
        </Select>
      </TextField>
    </div>
  );
}

function MediaStep({ form }: { form: FormApi }) {
  const {
    register,
    formState: { errors }
  } = form;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <NumberField
        label="Investimento mensal em Meta Ads"
        error={errors.mediaInfo?.metaAdsSpend?.message}
      >
        <Input type="number" min="0" {...register("mediaInfo.metaAdsSpend")} />
      </NumberField>
      <NumberField
        label="Investimento mensal em Google Ads"
        error={errors.mediaInfo?.googleAdsSpend?.message}
      >
        <Input type="number" min="0" {...register("mediaInfo.googleAdsSpend")} />
      </NumberField>
      <NumberField
        label="Investimento mensal em TikTok Ads"
        error={errors.mediaInfo?.tiktokAdsSpend?.message}
      >
        <Input type="number" min="0" {...register("mediaInfo.tiktokAdsSpend")} />
      </NumberField>
      <NumberField
        label="Receita mensal online"
        error={errors.mediaInfo?.monthlyRevenue?.message}
      >
        <Input type="number" min="0" {...register("mediaInfo.monthlyRevenue")} />
      </NumberField>
      <NumberField
        label="Ticket medio"
        error={errors.mediaInfo?.averageOrderValue?.message}
      >
        <Input type="number" min="0" {...register("mediaInfo.averageOrderValue")} />
      </NumberField>
      <NumberField
        label="Vendas/leads mensais"
        error={errors.mediaInfo?.monthlyConversions?.message}
      >
        <Input type="number" min="0" {...register("mediaInfo.monthlyConversions")} />
      </NumberField>
      <NumberField label="ROAS atual" error={errors.mediaInfo?.currentRoas?.message}>
        <Input type="number" min="0" step="0.1" {...register("mediaInfo.currentRoas")} />
      </NumberField>
      <NumberField label="CPA/CAC atual" error={errors.mediaInfo?.currentCpa?.message}>
        <Input type="number" min="0" {...register("mediaInfo.currentCpa")} />
      </NumberField>
    </div>
  );
}

function TrafficStep({ form }: { form: FormApi }) {
  const {
    control,
    register,
    formState: { errors }
  } = form;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <NumberField
        label="Sessoes mensais"
        error={errors.trafficInfo?.monthlySessions?.message}
      >
        <Input type="number" min="0" {...register("trafficInfo.monthlySessions")} />
      </NumberField>
      <NumberField
        label="Percentual mobile"
        error={errors.trafficInfo?.mobilePercentage?.message}
      >
        <Input
          type="number"
          min="0"
          max="100"
          {...register("trafficInfo.mobilePercentage")}
        />
      </NumberField>
      <TextField
        label="Percentual Safari/iOS"
        error={errors.trafficInfo?.safariIosPercentage?.message}
      >
        <Controller
          control={control}
          name="trafficInfo.safariIosPercentage"
          render={({ field }) => (
            <div className="grid gap-2">
              <Input
                type="number"
                min="0"
                max="100"
                disabled={field.value === null}
                value={field.value ?? ""}
                onChange={(event) =>
                  field.onChange(
                    event.target.value === "" ? "" : Number(event.target.value)
                  )
                }
              />
              <button
                type="button"
                className="inline-flex w-fit items-center gap-2 rounded-lg border border-border bg-secondary px-3 py-2 text-xs font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
                onClick={() => field.onChange(field.value === null ? 0 : null)}
              >
                {field.value === null ? (
                  <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                ) : null}
                Nao sei
              </button>
            </div>
          )}
        />
      </TextField>
      <TextField
        label="Tempo medio de decisao"
        error={errors.trafficInfo?.buyingDecisionTime?.message}
      >
        <Select {...register("trafficInfo.buyingDecisionTime")}>
          {buyingDecisionTimes.map((time) => (
            <option key={time} value={time}>
              {time}
            </option>
          ))}
        </Select>
      </TextField>
    </div>
  );
}

function TrackingStep({ form }: { form: FormApi }) {
  const trackingFields: Array<{ name: TrackingFieldName; label: string }> =
    useMemo(
      () => [
        { name: "trackingInfo.usesGtm", label: "Usa GTM?" },
        { name: "trackingInfo.usesGa4", label: "Usa GA4?" },
        { name: "trackingInfo.usesMetaPixel", label: "Usa Meta Pixel?" },
        { name: "trackingInfo.usesMetaCapi", label: "Usa Meta CAPI?" },
        {
          name: "trackingInfo.usesGoogleAdsTracking",
          label: "Usa Google Ads Conversion Tracking?"
        },
        {
          name: "trackingInfo.usesEnhancedConversions",
          label: "Usa Enhanced Conversions?"
        },
        { name: "trackingInfo.usesTiktokPixel", label: "Usa TikTok Pixel?" },
        {
          name: "trackingInfo.usesTiktokEventsApi",
          label: "Usa TikTok Events API?"
        },
        { name: "trackingInfo.usesConsentModeV2", label: "Usa Consent Mode V2?" },
        { name: "trackingInfo.usesCrm", label: "Usa CRM?" },
        { name: "trackingInfo.hasLogin", label: "Tem login/cadastro?" },
        {
          name: "trackingInfo.sameDomainCheckout",
          label: "Checkout e no mesmo dominio?"
        },
        { name: "trackingInfo.externalCheckout", label: "Checkout externo?" },
        { name: "trackingInfo.usesExternalGateway", label: "Usa gateway externo?" }
      ],
      []
    );

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {trackingFields.map((field) => (
        <BooleanToggle
          key={field.name}
          control={form.control}
          name={field.name}
          label={field.label}
        />
      ))}
    </div>
  );
}

function BooleanToggle({
  control,
  name,
  label
}: {
  control: FormApi["control"];
  name: TrackingFieldName;
  label: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <button
          type="button"
          aria-pressed={Boolean(field.value)}
          onClick={() => field.onChange(!field.value)}
          className={
            field.value
              ? "flex min-h-14 items-center justify-between gap-3 rounded-lg border border-primary/40 bg-primary/15 px-4 py-3 text-left text-sm font-medium text-foreground transition-colors"
              : "flex min-h-14 items-center justify-between gap-3 rounded-lg border border-border bg-background/55 px-4 py-3 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/60"
          }
        >
          <span>{label}</span>
          <span
            className={
              field.value
                ? "rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground"
                : "rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground"
            }
          >
            {field.value ? "Sim" : "Nao"}
          </span>
        </button>
      )}
    />
  );
}

function TextField({
  label,
  error,
  className,
  children
}: {
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className ? `grid gap-2 ${className}` : "grid gap-2"}>
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs font-medium text-accent">{error}</p> : null}
    </div>
  );
}

function NumberField(props: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return <TextField {...props} />;
}

function ConsultativeReading({
  values,
  currentStep
}: {
  values: CalculatorFormValues;
  currentStep: number;
}) {
  const totalSpend =
    Number(values.mediaInfo.metaAdsSpend || 0) +
    Number(values.mediaInfo.googleAdsSpend || 0) +
    Number(values.mediaInfo.tiktokAdsSpend || 0);
  const insights = getConsultativeInsights(values, totalSpend);

  return (
    <aside className="lg:sticky lg:top-8 lg:h-fit">
      <Card className="bg-card/85 p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          Leitura consultiva em tempo real
        </p>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Use estes pontos para conduzir a conversa sem parecer uma entrevista
          tecnica.
        </p>
        <div className="mt-5 space-y-4">
          <SummaryItem label="Empresa" value={values.leadInfo.companyName || "-"} />
          <SummaryItem label="Responsavel" value={values.leadInfo.contactName || "-"} />
          <SummaryItem label="Segmento" value={values.leadInfo.segment} />
          <SummaryItem label="Plataforma" value={values.leadInfo.platform} />
          <SummaryItem label="Investimento total" value={formatCurrency(totalSpend)} />
          <SummaryItem
            label="Receita mensal"
            value={formatCurrency(values.mediaInfo.monthlyRevenue)}
          />
          <SummaryItem
            label="Mobile"
            value={`${values.trafficInfo.mobilePercentage || 0}%`}
          />
          <SummaryItem
            label="Safari/iOS"
            value={
              values.trafficInfo.safariIosPercentage === null
                ? "Nao sei"
                : `${values.trafficInfo.safariIosPercentage || 0}%`
            }
          />
        </div>
        <div className="mt-6 rounded-lg border border-border bg-background/50 p-4">
          <p className="text-sm font-medium">Etapa atual</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {currentStep + 1}. {steps[currentStep].title}
          </p>
        </div>
        <div className="mt-5 grid gap-3">
          {insights.map((insight) => (
            <div
              key={insight}
              className="rounded-lg border border-primary/25 bg-primary/10 p-3 text-sm leading-6 text-foreground"
            >
              {insight}
            </div>
          ))}
        </div>
      </Card>
    </aside>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <strong className="max-w-36 text-right text-sm font-semibold text-foreground">
        {value}
      </strong>
    </div>
  );
}

function createInitialAuditResult(): AuditResult {
  return {
    detectedTags: [],
    missingTags: [],
    risks: [],
    evidences: [],
    platformGuess: "Pendente de auditoria",
    checkoutRisk: "medium",
    consentRisk: "medium",
    technicalSummary:
      "Auditoria ainda nao executada. Dados preparados para a proxima etapa."
  };
}

function getConsultativeInsights(
  values: CalculatorFormValues,
  totalSpend: number
) {
  const insights: string[] = [];

  if (totalSpend > 30000) {
    insights.push("Alto potencial de impacto em qualidade de dados.");
  }

  if (!values.trackingInfo.usesMetaCapi) {
    insights.push("Risco elevado de menor qualidade de sinais para Meta Ads.");
  }

  if (!values.trackingInfo.usesEnhancedConversions) {
    insights.push("O Google Ads pode estar recebendo menos sinais qualificados.");
  }

  if (values.trackingInfo.usesCrm) {
    insights.push("Boa oportunidade para melhorar matching e governanca com dados de CRM.");
  }

  if (values.trackingInfo.externalCheckout) {
    insights.push("Possivel risco de perda de visibilidade na etapa de checkout.");
  }

  if (
    values.trafficInfo.safariIosPercentage !== null &&
    values.trafficInfo.safariIosPercentage >= 25
  ) {
    insights.push("Participacao relevante de Safari/iOS aumenta a importancia de reduzir dependencia exclusiva do navegador.");
  }

  if (!insights.length) {
    insights.push("Preencha os dados para revelar riscos e oportunidades da operacao.");
  }

  return insights;
}
