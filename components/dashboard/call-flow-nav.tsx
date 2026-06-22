import Link from "next/link";
import {
  BarChart3,
  Calculator,
  FileText,
  GraduationCap,
  ScanSearch
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type CallFlowStep = {
  key: "educacao" | "calculadora" | "auditoria" | "diagnostico" | "proposta";
  label: string;
  href: string;
  icon: LucideIcon;
};

const callFlowSteps: CallFlowStep[] = [
  {
    key: "educacao",
    label: "Educacao",
    href: "/app/educacao",
    icon: GraduationCap
  },
  {
    key: "calculadora",
    label: "Diagnostico",
    href: "/app/calculadora",
    icon: Calculator
  },
  {
    key: "auditoria",
    label: "Auditoria",
    href: "/app/auditoria",
    icon: ScanSearch
  },
  {
    key: "diagnostico",
    label: "Resultado",
    href: "/app/diagnostico",
    icon: BarChart3
  },
  {
    key: "proposta",
    label: "Proposta",
    href: "/app/diagnostico",
    icon: FileText
  }
];

export function CallFlowNav({
  currentStep
}: {
  currentStep: CallFlowStep["key"];
}) {
  return (
    <nav
      aria-label="Fluxo da call comercial"
      className="rounded-lg border border-border bg-card/85 p-3 shadow-sm"
    >
      <div className="grid gap-2 sm:grid-cols-5">
        {callFlowSteps.map((step, index) => {
          const isActive = step.key === currentStep;
          const isDone = index < currentIndex;

          return (
            <Link
              key={step.key}
              href={step.href}
              className={
                isActive
                  ? "flex items-center gap-2 rounded-lg border border-primary/35 bg-primary/15 px-3 py-2 text-sm font-semibold text-primary"
                  : isDone
                    ? "flex items-center gap-2 rounded-lg border border-border bg-background/55 px-3 py-2 text-sm font-medium text-foreground"
                    : "flex items-center gap-2 rounded-lg border border-transparent px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary/60"
              }
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background/70">
                <step.icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="truncate">{step.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
  const currentIndex = callFlowSteps.findIndex((step) => step.key === currentStep);

  return (
    <nav
      aria-label="Fluxo da call comercial"
      className="rounded-lg border border-border bg-card/85 p-3 shadow-sm"
    >
      <div className="grid gap-2 sm:grid-cols-5">
        {callFlowSteps.map((step, index) => {
          const isActive = step.key === currentStep;
          const isDone = index < currentIndex;

          return (
            <Link
              key={step.key}
              href={step.href}
              className={
                isActive
                  ? "flex items-center gap-2 rounded-lg border border-primary/35 bg-primary/15 px-3 py-2 text-sm font-semibold text-primary"
                  : isDone
                    ? "flex items-center gap-2 rounded-lg border border-border bg-background/55 px-3 py-2 text-sm font-medium text-foreground"
                    : "flex items-center gap-2 rounded-lg border border-transparent px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary/60"
              }
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background/70">
                <step.icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="truncate">{step.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
