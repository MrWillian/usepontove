import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--serif",
  fallback: ["Georgia", "serif"],
  adjustFontFallback: false,
});

const sans = Jost({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--sans",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Ponto Vê Ateliê",
  description:
    "Peças de crochê feitas 100% à mão na Bahia, com envio para todo o Brasil. Peças prontas e sob medida.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
