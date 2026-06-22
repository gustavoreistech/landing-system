import type { Metadata } from "next";
import { EducationFlow } from "@/components/education/education-flow";

export const metadata: Metadata = {
  title: "Educacao | Attribution Loss Platform",
  description: "Educacao interativa sobre perda de atribuicao."
};

export default function EducacaoPage() {
  return <EducationFlow />;
}
