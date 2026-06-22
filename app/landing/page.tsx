import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "Attribution Loss Platform | Diagnostico Soberior",
  description:
    "Avalie confiabilidade dos dados de marketing, recuperacao de atribuicao e qualidade dos sinais enviados para plataformas de midia."
};

export default function Landing() {
  return <LandingPage />;
}
