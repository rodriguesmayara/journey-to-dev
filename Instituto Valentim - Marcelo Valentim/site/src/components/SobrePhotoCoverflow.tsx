"use client";

import React from "react";
import GlassyCarousel, {
  type GlassyCarouselItem,
} from "@/components/ui/glassy-coverflow-carousel";

const SOBRE_MAIN_PHOTOS: GlassyCarouselItem[] = [
  {
    id: "marcelo-piano",
    title: "Marcelo Valentim",
    subtitle: "Ao piano na sala de aula",
    image: "/fotos/marcelo-valentim.jpg",
    accent: "#a98447",
    description:
      "Há 30 anos ensinando música com acolhimento, escuta e método adaptado para cada aluno.",
  },
  {
    id: "marcelo-caderno",
    title: "Bastidores e repertório",
    subtitle: "Preparação e estudo musical",
    image: "/fotos/marcelo-sobre-1.png",
    accent: "#4e6a44",
    description:
      "Acompanhamento próximo do repertório, partituras e anotações para você tocar com confiança.",
  },
  {
    id: "marcelo-feira",
    title: "Vivência musical",
    subtitle: "Instrumentos, áudio e prática",
    image: "/fotos/marcelo-sobre-2.jpg",
    accent: "#8a4a3a",
    description:
      "Pesquisa constante de instrumentos e sonoridades para orientar cada aluno na prática e na compra.",
  },
];

/**
 * Coverflow 3D compacto na coluna principal da página /sobre com as 3 fotos
 * do professor Marcelo Valentim.
 */
export function SobrePhotoCoverflow() {
  return (
    <div className="overflow-hidden rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--papel-suave)]">
      <GlassyCarousel
        items={SOBRE_MAIN_PHOTOS}
        layout="poster"
        initialIndex={0}
        autoPlay
        interval={5000}
        label="Fotos do professor Marcelo Valentim"
        className="[grid-template-rows:12px_minmax(0,1fr)_auto]"
        style={
          {
            height: 520,
            minHeight: 480,
            maxHeight: 540,
            "--color-background": "var(--papel-suave)",
            "--color-foreground": "var(--tinta)",
            "--color-card": "var(--creme)",
            "--color-card-foreground": "var(--tinta)",
            "--color-muted-foreground": "var(--tinta-suave)",
            "--color-border": "var(--borda-clara)",
            "--color-primary": "var(--marca)",
            "--color-primary-foreground": "var(--creme)",
            "--carousel-shadow-color": "var(--tinta)",
            "--carousel-font-display": "Gambarino, Georgia, serif",
            "--carousel-font-body": "'Golos Text', system-ui, sans-serif",
          } as React.CSSProperties
        }
      />
    </div>
  );
}
