import type { Metadata } from "next";
import { AuditWorkflow } from "@/components/audit/audit-workflow";

export const metadata: Metadata = {
  title: "Auditoria | Attribution Loss Platform",
  description: "Auditoria automatica do site."
};

export default function AuditoriaPage() {
  return <AuditWorkflow />;
}
