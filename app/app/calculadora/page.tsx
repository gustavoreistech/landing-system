import type { Metadata } from "next";
import { DiagnosticCalculator } from "@/components/calculator/diagnostic-calculator";

export const metadata: Metadata = {
  title: "Calculadora | Attribution Loss Platform",
  description: "Calculadora diagnostica de perda potencial de atribuicao."
};

export default function CalculadoraPage() {
  return <DiagnosticCalculator />;
}
