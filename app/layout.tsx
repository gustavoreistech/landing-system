import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "Soberior | Engenharia de Dados e Soberania Digital",
  description:
    "Diagnóstico de visibilidade, qualidade e governança de dados para empresas que dependem de mídia paga, analytics e infraestrutura server-side.",
  metadataBase: new URL("https://soberior.com.br"),
  openGraph: {
    title: "Soberior | Engenharia de Dados e Soberania Digital",
    description:
      "Descubra se suas decisões de mídia estão sendo tomadas com dados confiáveis.",
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
