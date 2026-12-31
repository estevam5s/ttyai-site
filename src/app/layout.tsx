import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "@fontsource-variable/inter";
import "@fontsource-variable/geist-mono";
import "./globals.css";
import { Progresso } from "@/components/ui/progresso";
import { URL_SITE } from "@/lib/marca";
import Abertura from "@/components/abertura";
const D = "Agente de IA para o terminal, em português. Lê o projeto, edita, roda comandos e mostra o que mudou. Para macOS, Windows e Linux, com o modelo que você escolher.";
export const metadata: Metadata = {
  metadataBase: new URL(URL_SITE), title: { default: "ttyai: o agente de IA que mora no seu terminal", template: "%s | ttyai" }, description: D, applicationName: "ttyai",
  authors: [{ name: "Estevam Souza", url: "https://www.estevamsouza.com.br" }], keywords: ["agente de IA no terminal", "IA para programar em português", "CLI de IA", "opencode em português", "assistente de código"], alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "ttyai", locale: "pt_BR", title: "ttyai: o agente de IA que mora no seu terminal", description: D, url: "/", images: [{ url: "/brand/og.png", width: 1200, height: 630, alt: "ttyai, agente de IA para o terminal" }] }, twitter: { card: "summary_large_image", images: ["/brand/og.png"] },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/brand/icone-32.png", sizes: "32x32" }], apple: "/brand/icone-180.png" }, manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#1a1a1a", width: "device-width", initialScale: 1 };
// o tema escolhido entra antes da primeira pintura, para a página não piscar
const TEMA = `try{if(localStorage.getItem("ttyai-site")==="claro")document.documentElement.dataset.tema="claro"}catch(e){}`;
export default function Raiz({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR" suppressHydrationWarning><body><script dangerouslySetInnerHTML={{ __html: TEMA }} /><Abertura /><a className="pular" href="#conteudo">Pular para o conteúdo</a><Suspense><Progresso /></Suspense>{children}</body></html>;
}
