import type { Metadata } from "next";
import { ExecutiveDashboard } from "@/components/dashboard/executive-dashboard";

export const metadata: Metadata = {
  title: "Diagnóstico Executivo | Soberior",
  description: "Dashboard executivo de visibilidade e qualidade dos dados de marketing."
};

export default function DiagnosticoPage() {
  return <ExecutiveDashboard />;
}
