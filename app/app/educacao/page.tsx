import type { Metadata } from "next";
import { EducationFlow } from "@/components/education/education-flow";

export const metadata: Metadata = {
  title: "Educação | Soberior",
  description: "Educação interativa sobre visibilidade e governança de dados."
};

export default function EducacaoPage() {
  return <EducationFlow />;
}
