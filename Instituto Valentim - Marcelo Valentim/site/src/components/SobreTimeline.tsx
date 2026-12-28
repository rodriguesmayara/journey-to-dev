"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PolaroidLineCarousel, {
  type Slide,
} from "@/components/ui/polaroid-line-carousel";

const TIMELINE_SLIDES: Slide[] = [
  {
    image: "/fotos/timeline-01-teclas-papel.jpg",
    title: "Aos 8 anos · Teclas no papel",
    caption:
      "Iniciou os estudos de órgão eletrônico com a mestra Márcia Vitoriano. Sem condições de adquirir o instrumento, desenhava teclas em folhas de sulfite para praticar a digitação.",
    alt: "Início dos estudos musicais na infância",
  },
  {
    image: "/fotos/timeline-02-trompete-teoria.jpg",
    title: "10 e 12 anos · Trompete e ensino",
    caption:
      "Aos 10 anos iniciou no trompete. Aos 12, já lecionava Teoria Musical na Igreja Evangélica Assembleia de Deus em Santo André, como o professor mais jovem da instituição.",
    alt: "Estudo e leitura de teoria musical",
  },
  {
    image: "/fotos/timeline-03-maestro-auxiliar.jpg",
    title: "Aos 13 anos · Maestro auxiliar",
    caption:
      "Convidado pelo Maestro Osmar para atuar como maestro auxiliar da banda da igreja — período em que também começou a atender seus primeiros alunos particulares.",
    alt: "Prática musical e primeiros alunos",
  },
  {
    image: "/fotos/timeline-04-aulas-em-casa.jpg",
    title: "Aos 14 anos · Aulas em casa",
    caption:
      "Iniciou os estudos com o mestre Robson Miguel e passou a ministrar aulas de teclado e órgão em sua própria residência.",
    alt: "Professor Marcelo Valentim ao teclado",
  },
  {
    image: "/fotos/timeline-05-escolas-cerimoniais.jpg",
    title: "Escolas e cerimoniais",
    caption:
      "Atuou como professor em diversas escolas de música em Santo André e São Paulo, além de trabalhos musicais em casamentos, debutantes e bodas de ouro.",
    alt: "Ensino presencial em Santo André e São Paulo",
  },
  {
    image: "/fotos/timeline-06-ministerios-gospel.jpg",
    title: "Artistas e ministérios gospel",
    caption:
      "Participou de trabalhos com Patrícia Estamos, Templo Soul, Banda Shine e o Ministério de Música da Igreja Batista Renovada Fonte de Água Viva.",
    alt: "Acompanhamento musical e ministérios",
  },
  {
    image: "/fotos/timeline-07-formacao-academica.jpg",
    title: "Formação acadêmica",
    caption:
      "Graduado em Licenciatura em Música, técnico em Regência e Teclado, com MBA em Gestão Escolar e Coordenação Pedagógica e pós-graduação lato sensu em Musicoterapia.",
    alt: "Formação e regência musical",
  },
  {
    image: "/fotos/timeline-08-especializacoes.jpg",
    title: "Especializações pedagógicas",
    caption:
      "Especializações nas metodologias Suzuki, Orff e ABA, além de capacitação para professores pelo programa Sopro Novo Yamaha.",
    alt: "Didática e ensino musical especializado",
  },
  {
    image: "/fotos/timeline-09-instituto-2024.jpg",
    title: "2024 · Instituto Valentim",
    caption:
      "Fundou o Instituto Valentim de Ensino Musical em 2024, onde já capacitou centenas de alunos com acompanhamento próximo e individual.",
    alt: "Palco do Instituto Valentim de Ensino Musical",
  },
];

/**
 * Linha do tempo interativa em formato de varal de polaroides (PolaroidLineCarousel)
 * para a página /sobre.
 */
export function SobreTimeline() {
  return (
    <section className="bg-[var(--escuro)] pt-16 text-[var(--creme)] sm:pt-20">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--destaque)]">
              Linha do tempo
            </p>
            <h2 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
              Das teclas no papel aos 8 anos ao Instituto Valentim.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--creme)]/75">
              Arraste o varal, clique em uma foto ou use as setas para percorrer
              essa história.
            </p>
          </div>

          <Link
            href="/contato"
            className="pill-btn pill-btn-accent shrink-0"
          >
            <span>Agendar aula demonstrativa</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="mt-8">
        <PolaroidLineCarousel
          slides={TIMELINE_SLIDES}
          height={600}
          cardWidth={280}
          sag={42}
          swing={1}
          autoplay={4500}
          background="var(--escuro)"
          ink="var(--creme)"
          string="rgba(239, 230, 206, 0.35)"
          ariaLabel="Linha do tempo do professor Marcelo Valentim"
        />
      </div>
    </section>
  );
}
