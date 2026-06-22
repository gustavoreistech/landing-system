import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "Soberior | Diagnóstico de Visibilidade e Governança de Dados",
  description:
    "Avalie visibilidade, qualidade e governança dos dados de marketing para Meta, Google e GA4."
};

export default function Landing() {
  return <LandingPage />;
}
