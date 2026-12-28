import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VitrolaPlayer } from "@/components/VitrolaPlayer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { SITE_CONFIG } from "@/data/instituto";

export const metadata: Metadata = {
  title: {
    default: `${SITE_CONFIG.name} | Aulas de Música Online e em Santo André`,
    template: `%s | ${SITE_CONFIG.shortName}`,
  },
  description:
    "Aulas individuais de piano, teclado, canto, violão, baixo, flauta doce e teoria musical com o professor Marcelo Valentim. 30 anos de ensino no seu ritmo, online e em Santo André.",
  openGraph: {
    title: SITE_CONFIG.name,
    description:
      "A música tem o seu jeito. Aulas personalizadas com 30 anos de experiência.",
    locale: "pt_BR",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MusicSchool",
  name: SITE_CONFIG.name,
  alternateName: SITE_CONFIG.acronym,
  description:
    "Ensino musical personalizado com foco em aulas online ao vivo e atendimento presencial em Santo André (SP).",
  url: SITE_CONFIG.domainPlaceholder,
  telephone: "+55-11-96689-9665",
  areaServed: [
    { "@type": "City", name: "Santo André" },
    { "@type": "Country", name: "Brasil" },
  ],
  sameAs: [SITE_CONFIG.instagramUrl],
  founder: {
    "@type": "Person",
    name: SITE_CONFIG.teacher,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" data-theme="chill">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-screen flex flex-col">
        <a
          href="#conteudo-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--destaque)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[var(--escuro)]"
        >
          Pular para o conteúdo
        </a>

        <Navbar />
        <main id="conteudo-principal" className="flex-1">
          {children}
        </main>
        <Footer />
        <VitrolaPlayer />
        <WhatsAppFloat />
        <div className="grain-overlay" aria-hidden="true" />
      </body>
    </html>
  );
}
