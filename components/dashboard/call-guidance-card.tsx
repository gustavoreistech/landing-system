"use client";

import { MessageSquareText } from "lucide-react";
import { Card } from "@/components/ui/card";

type CallGuidanceCardProps = {
  opening: string;
  explanation: string;
  nextStep?: string;
};

export function CallGuidanceCard({
  opening,
  explanation,
  nextStep
}: CallGuidanceCardProps) {
  return (
    <Card className="border-primary/25 bg-primary/10 p-5">
      <div className="grid gap-4 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div className="grid grid-cols-[auto_1fr] gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <MessageSquareText className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Frase de abertura
            </p>
            <p className="mt-2 text-base font-semibold leading-6 text-foreground">
              {opening}
            </p>
          </div>
        </div>
        <div className="rounded-lg border border-primary/20 bg-background/45 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Como explicar ao cliente
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {explanation}
          </p>
          {nextStep ? (
            <p className="mt-3 text-sm font-semibold text-foreground">{nextStep}</p>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
