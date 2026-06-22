"use client";

import { FormEvent, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  TrendingDown
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { IconCard } from "@/components/landing/icon-card";
import { SectionHeading } from "@/components/landing/section-heading";
import {
  audienceCards,
  benefitCards,
  diagnosticSignals,
  heroMetrics,
  investmentOptions,
  platformOptions,
  problemCards,
  solutionCards,
  type InvestmentOption,
  type PlatformOption
} from "@/lib/landing-data";

type LeadFormState = {
  name: string;
  company: string;
  email: string;
  whatsapp: string;
  website: string;
  investment: InvestmentOption | "";
  platform: PlatformOption | "";
};

const initialFormState: LeadFormState = {
  name: "",
  company: "",
  email: "",
  whatsapp: "",
  website: "",
  investment: "",
  platform: ""
};

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 }
};

export function LandingPage() {
  const router = useRouter();
  const [form, setForm] = useState<LeadFormState>(initialFormState);

  function updateField<Key extends keyof LeadFormState>(
    key: Key,
    value: LeadFormState[Key]
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload = {
      ...form,
      submittedAt: new Date().toISOString(),
      source: "soberior-diagnostic"
    };

    try {
      window.localStorage.setItem(
        "soberior-diagnostic-lead",
        JSON.stringify(payload)
      );
    } catch {
      // Lead capture still advances when browser storage is unavailable.
    }

    router.push("/app/educacao");
  }

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <Hero />
      <ProblemSection />
      <ComparisonSection />
      <SolutionSection />
      <AudienceSection />
      <BenefitsSection />
      <LeadCaptureSection
        form={form}
        onChange={updateField}
        onSubmit={handleSubmit}
      />
      <Footer />
    </main>
  );
}

function Hero() {
  return (
    <section className="relative min-h-[92vh] px-4 pb-14 pt-6 sm:pb-20">
      <div className="container">
        <nav className="flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary" />
            <div>
              <p className="text-sm font-bold text-foreground">Soberior</p>
              <p className="text-xs text-muted-foreground">Engenharia de Dados e Soberania Digital</p>
            </div>
          </div>
          <Button asChild variant="secondary" size="default">
            <a href="#diagnostico">Iniciar agora</a>
          </Button>
        </nav>

        <div className="grid min-h-[72vh] items-center gap-12 py-10 lg:grid-cols-[1.04fr_0.96fr]">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="max-w-3xl space-y-8"
          >
            <div className="inline-flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-sm text-primary">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Diagnóstico gratuito de visibilidade e governança de dados
            </div>
            <div className="space-y-5">
              <h1 className="text-4xl font-semibold tracking-normal text-foreground sm:text-5xl lg:text-6xl">
                Descubra quanto da sua operação pode estar invisível para Meta, Google e GA4
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
                Faça um diagnóstico de visibilidade e governança de dados para entender se suas campanhas estão tomando decisões com sinais incompletos.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <a href="#diagnostico">
                  Iniciar Diagnóstico Gratuito
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <a href="#como-funciona">Entender como funciona</a>
              </Button>
            </div>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            transition={{ duration: 0.55, delay: 0.12, ease: "easeOut" }}
            className="relative"
          >
            <div className="rounded-lg border border-border bg-card/75 p-4 shadow-glow backdrop-blur">
              <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
                <div>
                  <p className="text-sm text-muted-foreground">Visibilidade estimada</p>
                  <p className="text-2xl font-semibold">Índice de Visibilidade dos Dados</p>
                </div>
                <div className="rounded-lg bg-accent/15 px-3 py-2 text-sm font-semibold text-accent">
                  Auditoria
                </div>
              </div>
              <div className="space-y-4">
                {heroMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="grid grid-cols-[auto_1fr_auto] items-center gap-3 rounded-lg border border-border bg-background/55 p-4"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
                      <metric.icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {metric.label}
                    </span>
                    <strong className="text-xl text-foreground">{metric.value}</strong>
                  </div>
                ))}
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {diagnosticSignals.map((signal) => (
                  <div
                    key={signal}
                    className="rounded-lg border border-border bg-secondary/60 px-3 py-2 text-center text-xs font-medium text-muted-foreground"
                  >
                    {signal}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function ProblemSection() {
  return (
    <section className="px-4 py-20">
      <div className="container space-y-12">
        <SectionHeading
          eyebrow="O problema"
          title="As plataformas podem estar vendo apenas parte da sua operacao"
          description="A jornada real continua acontecendo, mas a visibilidade dos dados pode ser reduzida quando tudo depende exclusivamente do navegador."
        />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {problemCards.map((card) => (
            <IconCard key={card.title} {...card} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ComparisonSection() {
  return (
    <section className="px-4 py-20">
      <div className="container">
        <div className="grid items-center gap-8 rounded-lg border border-border bg-card/75 p-6 shadow-glow md:grid-cols-[0.9fr_1.1fr] md:p-8">
          <div className="space-y-4">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Comparativo
            </p>
            <h2 className="text-3xl font-semibold tracking-normal sm:text-4xl">
              100 vendas reais nem sempre viram 100 conversoes bem atribuidas
            </h2>
            <p className="text-base leading-7 text-muted-foreground">
              O diagnostico estima potencial de recuperacao de atribuicao,
              receita possivelmente invisivel nos relatorios e qualidade dos
              sinais enviados para as plataformas.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <MetricPanel
              label="Vendas reais"
              value="100"
              caption="Eventos que ocorreram no negocio"
              tone="primary"
            />
            <MetricPanel
              label="Visiveis nas plataformas"
              value="70-85"
              caption="Faixa estimada apos perdas de sinal"
              tone="accent"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function MetricPanel({
  label,
  value,
  caption,
  tone
}: {
  label: string;
  value: string;
  caption: string;
  tone: "primary" | "accent";
}) {
  return (
    <Card className="bg-background/60 p-6">
      <div
        className={
          tone === "primary"
            ? "mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary"
            : "mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-accent/15 text-accent"
        }
      >
        {tone === "primary" ? (
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        ) : (
          <TrendingDown className="h-5 w-5" aria-hidden="true" />
        )}
      </div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-5xl font-semibold tracking-normal">{value}</p>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">{caption}</p>
    </Card>
  );
}

function SolutionSection() {
  return (
    <section id="como-funciona" className="px-4 py-20">
      <div className="container space-y-12">
        <SectionHeading
          eyebrow="A solucao"
          title="Um diagnostico claro para priorizar governanca de dados de marketing"
          description="A analise combina contexto de negocio e leitura tecnica para transformar perda de visibilidade em um plano de acao executivo."
        />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {solutionCards.map((card) => (
            <IconCard key={card.title} {...card} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AudienceSection() {
  return (
    <section className="px-4 py-20">
      <div className="container space-y-12">
        <SectionHeading
          eyebrow="Para quem e"
          title="Projetado para negocios digitais que dependem de midia paga"
          description="Quanto maior a dependencia de midia paga, maior a necessidade de confiar nos dados usados para decidir investimento, CPA, ROAS e escala."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {audienceCards.map((card) => (
            <Card key={card.title} className="bg-card/80 p-5">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <card.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold">{card.title}</h3>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

function BenefitsSection() {
  return (
    <section className="px-4 py-20">
      <div className="container space-y-12">
        <SectionHeading
          eyebrow="Beneficios"
          title="Mais confianca para interpretar performance e escalar midia"
          description="O foco e reduzir zonas cegas de mensuracao e organizar os proximos passos com impacto claro para marketing, dados e tomada de decisao."
        />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {benefitCards.map((card) => (
            <IconCard key={card.title} {...card} />
          ))}
        </div>
      </div>
    </section>
  );
}

type LeadCaptureSectionProps = {
  form: LeadFormState;
  onChange: <Key extends keyof LeadFormState>(
    key: Key,
    value: LeadFormState[Key]
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

function LeadCaptureSection({
  form,
  onChange,
  onSubmit
}: LeadCaptureSectionProps) {
  return (
    <section id="diagnostico" className="px-4 py-20">
      <div className="container grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
            Diagnostico gratuito
          </p>
          <h2 className="text-3xl font-semibold tracking-normal sm:text-4xl">
            Receba uma leitura inicial da visibilidade dos seus dados de midia
          </h2>
          <p className="text-base leading-7 text-muted-foreground">
            Informe os dados principais para entender se parte da receita pode
            estar invisivel nos relatorios e quais sinais precisam de mais
            confiabilidade.
          </p>
        </div>

        <Card className="bg-card/85 p-5 sm:p-6">
          <form className="grid gap-4" onSubmit={onSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nome" id="name">
                <Input
                  id="name"
                  name="name"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={(event) => onChange("name", event.target.value)}
                />
              </Field>
              <Field label="Empresa" id="company">
                <Input
                  id="company"
                  name="company"
                  required
                  autoComplete="organization"
                  value={form.company}
                  onChange={(event) => onChange("company", event.target.value)}
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" id="email">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => onChange("email", event.target.value)}
                />
              </Field>
              <Field label="WhatsApp" id="whatsapp">
                <Input
                  id="whatsapp"
                  name="whatsapp"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  value={form.whatsapp}
                  onChange={(event) => onChange("whatsapp", event.target.value)}
                />
              </Field>
            </div>
            <Field label="Site" id="website">
              <Input
                id="website"
                name="website"
                type="url"
                required
                placeholder="https://seudominio.com.br"
                autoComplete="url"
                value={form.website}
                onChange={(event) => onChange("website", event.target.value)}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Investimento mensal em midia" id="investment">
                <Select
                  id="investment"
                  name="investment"
                  required
                  value={form.investment}
                  onChange={(event) =>
                    onChange("investment", event.target.value as InvestmentOption)
                  }
                >
                  <option value="" disabled>
                    Selecione
                  </option>
                  {investmentOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Plataforma principal" id="platform">
                <Select
                  id="platform"
                  name="platform"
                  required
                  value={form.platform}
                  onChange={(event) =>
                    onChange("platform", event.target.value as PlatformOption)
                  }
                >
                  <option value="" disabled>
                    Selecione
                  </option>
                  {platformOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Button type="submit" size="lg" className="mt-2 w-full">
              Iniciar Diagnostico Gratuito
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
        </Card>
      </div>
    </section>
  );
}

function Field({
  label,
  id,
  children
}: {
  label: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border px-4 py-8">
      <div className="container flex flex-col gap-3 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <p>Attribution Loss Diagnostic</p>
        <p className="max-w-3xl">
          As estimativas apresentadas sao projecoes de perda de atribuicao e
          qualidade de dados. Nao representam garantia de aumento de vendas,
          ROAS ou receita.
        </p>
      </div>
    </footer>
  );
}
