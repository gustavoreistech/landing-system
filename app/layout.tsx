import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "Attribution Loss Platform | Soberior",
  description:
    "Diagnostico para e-commerces e negocios digitais avaliarem confiabilidade dos dados, recuperacao de atribuicao e qualidade dos sinais enviados para Meta, Google e GA4.",
  metadataBase: new URL("https://attribution-loss-diagnostic.example"),
  openGraph: {
    title: "Attribution Loss Platform",
    description:
      "Descubra se suas decisoes de midia estao sendo tomadas com dados confiaveis.",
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
