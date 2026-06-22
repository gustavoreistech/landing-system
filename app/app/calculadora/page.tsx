import type { Metadata } from "next";
import { DiagnosticCalculator } from "@/components/calculator/diagnostic-calculator";

export const metadata: Metadata = {
  title: "Diagnóstico | Soberior",
  description: "Diagnóstico de visibilidade e governança de dados de marketing."
};

export default function CalculadoraPage() {
  return <DiagnosticCalculator />;
}
