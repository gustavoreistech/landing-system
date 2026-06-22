"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Ban,
  BarChart3,
  Cookie,
  Database,
  Globe,
  MonitorSmartphone,
  ServerCog,
  ShieldCheck,
  ShoppingCart,
  Signal,
  UserRound
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CallGuidanceCard } from "@/components/dashboard/call-guidance-card";
import { CallFlowNav } from "@/components/dashboard/call-flow-nav";

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 }
};

const educationBlocks = [
  {
    title: "100 vendas reais",
    description: "O cliente comprou, o pedido existe e a receita entrou.",
    icon: ShoppingCart
  },
  {
    title: "Vendas visiveis nas plataformas",
    description: "Meta, Google e GA4 podem enxergar menos do que aconteceu.",
    icon: Ban
  },
  {
    title: "Eventos nao registrados",
    description: "Quando tudo depende do navegador, parte da visibilidade pode ser reduzida.",
    icon: Signal
  },
  {
    title: "Impacto nos algoritmos",
    description: "As campanhas podem decidir com uma leitura menor da operacao.",
    icon: BarChart3
  }
];

const simpleExplanations = [
  {
    title: "O navegador coleta parte dos eventos",
    description:
      "Parte dos sinais de visitas, leads e compras nasce no navegador do usuario.",
    icon: MonitorSmartphone
  },
  {
    title: "Safari/ITP pode reduzir cookies",
    description:
      "Alguns navegadores limitam identificadores, janela de atribuicao e persistencia de dados.",
    icon: Cookie
  },
  {
    title: "Parte dos sinais pode nao chegar completa",
    description:
      "Algumas configuracoes do usuario podem impedir que sinais cheguem completos as plataformas.",
    icon: Ban
  },
  {
    title: "Meta, Google e GA4 podem receber dados incompletos",
    description:
      "A venda aconteceu, mas o relatorio pode enxergar menos eventos do que a operacao real.",
    icon: Database
  },
  {
    title: "Server-side reduz dependencia exclusiva do navegador",
    description:
      "Server-side nao e apenas uma implementacao tecnica. E uma camada de governanca para dados de marketing.",
    icon: ServerCog
  }
];

export function EducationFlow() {
  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground">
      <section className="container space-y-16">
        <CallFlowNav currentStep="educacao" />
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto max-w-4xl space-y-7 py-10 text-center"
        >
          <div className="mx-auto inline-flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Soberior · Engenharia de Dados e Soberania Digital
          </div>
          <div className="space-y-5">
            <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">
              Voce nao esta necessariamente perdendo vendas. Pode estar
              perdendo visibilidade delas.
            </h1>
            <p className="mx-auto max-w-3xl text-lg leading-8 text-muted-foreground">
              Quanto da sua operacao as plataformas realmente enxergam? Antes
              de falar em tecnologia, vamos entender se os relatorios mostram a
              mesma realidade que o caixa mostra.
            </p>
          </div>
          <Card className="mx-auto max-w-3xl border-primary/30 bg-primary/10 p-5 text-left">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Pergunta de abertura
            </p>
            <p className="mt-2 text-xl font-semibold">
              Voce acredita que Meta, Google e GA4 enxergam 100% das suas
              conversoes hoje?
            </p>
          </Card>
        </motion.div>

        <CallGuidanceCard
          opening="Antes de olhar qualquer numero, quero validar uma premissa: as plataformas realmente enxergam a mesma operacao que aparece no seu caixa?"
          explanation="Use esta tela para criar consciencia do problema em menos de dois minutos. A ideia nao e assustar o lead; e mostrar que venda real, evento rastreado e conversao atribuida nao sao necessariamente a mesma coisa."
          nextStep="Depois da pergunta, avance para os quatro cards e conecte cada um ao impacto em decisao de midia."
        />

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {educationBlocks.map((block, index) => (
            <motion.div
              key={block.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              variants={fadeUp}
              transition={{ duration: 0.45, delay: index * 0.06 }}
            >
              <Card className="h-full bg-card/85 p-6">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <block.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-semibold">{block.title}</h2>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  {block.description}
                </p>
              </Card>
            </motion.div>
          ))}
        </div>

        <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <Card className="bg-card/85 p-6 sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              O que acontece hoje
            </p>
            <h2 className="mt-4 text-3xl font-semibold tracking-normal">
              Depender apenas do navegador deixa a leitura mais fragil
            </h2>
            <div className="mt-8 grid gap-4">
              {simpleExplanations.map((item) => (
                <div
                  key={item.title}
                  className="grid grid-cols-[auto_1fr] gap-4 rounded-lg border border-border bg-background/50 p-4"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{item.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid gap-4">
            <TrackingDiagram
              title="Modelo fragil"
              description="Quando tudo depende do navegador, a visibilidade entre venda e plataformas pode ficar parcial."
              nodes={[
                { label: "Usuario", icon: UserRound },
                { label: "Navegador", icon: Globe },
                { label: "Meta / Google / GA4", icon: BarChart3 }
              ]}
              tone="risk"
            />
            <TrackingDiagram
              title="Modelo recomendado"
              description="A camada server-side ajuda a criar governanca, qualificar sinais e reduzir dependencia exclusiva do navegador."
              nodes={[
                { label: "Usuario", icon: UserRound },
                { label: "Navegador", icon: Globe },
                { label: "Camada Server-Side", icon: ServerCog },
                { label: "Meta / Google / GA4 / CRM", icon: Database }
              ]}
              tone="recommended"
            />
          </div>
        </section>

        <Card className="bg-card/85 p-6 text-center shadow-glow sm:p-8">
          <h2 className="text-2xl font-semibold">
            Agora vamos transformar essa leitura em numeros do seu negocio.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
            A calculadora usa investimento, receita, trafego e maturidade de
            dados para estimar riscos de atribuicao e oportunidades de
            governanca. Nao prometemos aumento de vendas; buscamos criar uma
            base mais confiavel para decisao de midia.
          </p>
          <Button asChild size="lg" className="mt-7">
            <Link href="/app/calculadora">
              Comecar diagnostico
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </Card>
      </section>
    </main>
  );
}

type DiagramNode = {
  label: string;
  icon: LucideIcon;
};

function TrackingDiagram({
  title,
  description,
  nodes,
  tone
}: {
  title: string;
  description: string;
  nodes: DiagramNode[];
  tone: "risk" | "recommended";
}) {
  return (
    <Card className="bg-card/85 p-6 sm:p-8">
      <div className="space-y-3">
        <p
          className={
            tone === "recommended"
              ? "text-sm font-semibold uppercase tracking-[0.18em] text-primary"
              : "text-sm font-semibold uppercase tracking-[0.18em] text-accent"
          }
        >
          {title}
        </p>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      <div className="mt-7 grid gap-3">
        {nodes.map((node, index) => (
          <div key={node.label} className="grid gap-3">
            <div className="flex items-center gap-3 rounded-lg border border-border bg-background/55 p-4">
              <div
                className={
                  tone === "recommended"
                    ? "flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary"
                    : "flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent"
                }
              >
                <node.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <span className="font-medium">{node.label}</span>
            </div>
            {index < nodes.length - 1 ? (
              <div className="ml-5 h-5 w-px bg-border" aria-hidden="true" />
            ) : null}
          </div>
        ))}
      </div>
    </Card>
  );
}
