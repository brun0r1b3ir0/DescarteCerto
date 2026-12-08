import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import Cabecalho from "@/components/Cabecalho";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Descarte Certo",
  description: "Mapa colaborativo de pontos de descarte de lixo eletrônico.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${bricolage.variable} ${figtree.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans lg:h-dvh">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[2000] focus:rounded-md focus:bg-superficie focus:px-4 focus:py-2 focus:text-tinta"
        >
          Pular para o conteúdo
        </a>
        <Cabecalho />
        <main id="conteudo" className="flex flex-1 flex-col lg:min-h-0">
          {children}
        </main>
      </body>
    </html>
  );
}
