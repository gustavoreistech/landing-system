import type { Metadata } from "next";
import { AuditWorkflow } from "@/components/audit/audit-workflow";

export const metadata: Metadata = {
  title: "Auditoria | Soberior",
  description: "Auditoria automática de visibilidade e governança de dados."
};

export default function AuditoriaPage() {
  return <AuditWorkflow />;
}
