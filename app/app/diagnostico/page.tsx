import type { Metadata } from "next";
import { ExecutiveDashboard } from "@/components/dashboard/executive-dashboard";

export const metadata: Metadata = {
  title: "Diagnostico | Attribution Loss Platform",
  description: "Dashboard executivo do diagnostico."
};

export default function DiagnosticoPage() {
  return <ExecutiveDashboard />;
}
