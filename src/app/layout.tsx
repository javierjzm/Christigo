import type { Metadata, Viewport } from "next";
import { Gabarito } from "next/font/google";
import "./globals.css";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito" });

export const metadata: Metadata = {
  title: { default: "Faithly, un pasaje de la Biblia al día", template: "%s | Faithly" },
  description: "Lee un pasaje breve cada día, con contexto y una pregunta para pensar.",
};
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#d3dfdb" },
    { media: "(prefers-color-scheme: dark)", color: "#101a2a" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={gabarito.variable}>
      <body>{children}</body>
    </html>
  );
}
