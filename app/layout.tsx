import { Manrope, Bricolage_Grotesque, Nunito } from "next/font/google";
import type { Metadata } from "next";
import "./globals.css";
import "./saas.css";
import "./friendly.css";
import "./pede360.css";
import "./menu-customization.css";
import "./order-receipt.css";
import { Toaster } from "sonner";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", preload: false });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", preload: false });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", preload: false });

export const metadata: Metadata = {
  title: "PEDE360 — Gestão de Pedidos",
  applicationName: "PEDE360",
  description:
    "PEDE360: sua operação completa para cardápio digital, pedidos, PDV e delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={[manrope.variable, bricolage.variable, nunito.variable].join(" ")}>
      <body>
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
