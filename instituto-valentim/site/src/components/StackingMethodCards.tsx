"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { METHOD_PILLARS } from "@/data/instituto";

const PILLAR_IMAGES = [
  "/fotos/pilar-01-objetivo.jpg",
  "/fotos/pilar-02-ritmo.jpg",
  "/fotos/pilar-03-orientacao.jpg",
];

/**
 * Empilhamento de Elementos (Sticky Stacking Cards) com GSAP ScrollTrigger:
 * ao rolar a página inicial, cada pilar sobe e se empilha sobre o anterior,
 * dando foco unitário ao item da vez enquanto o cartão de baixo recua suavemente.
 */
export function StackingMethodCards() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".stack-card-item");
      cards.forEach((card, index) => {
        if (index === cards.length - 1) return;
        const nextCard = cards[index + 1];

        gsap.to(card, {
          scale: 0.95,
          opacity: 0.72,
          ease: "none",
          scrollTrigger: {
            trigger: nextCard,
            start: "top 75%",
            end: "top 25%",
            scrub: true,
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="mt-12 space-y-8 pb-8">
      {METHOD_PILLARS.map((pillar, idx) => {
        const topOffset = 88 + idx * 20;
        return (
          <article
            key={pillar.number}
            style={{ top: `${topOffset}px` }}
            className="stack-card-item sticky grid origin-top items-center gap-6 overflow-hidden rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--creme)] p-6 shadow-xl sm:p-9 lg:grid-cols-12"
          >
            <div className="lg:col-span-7">
              <div className="flex items-center justify-between gap-4">
                <span className="font-display text-4xl text-[var(--marca)] sm:text-5xl">
                  {pillar.number}
                </span>
                <span className="rounded-full border border-[var(--borda-clara)] bg-[var(--papel)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--tinta-suave)]">
                  Pilar {pillar.number} de 0{METHOD_PILLARS.length}
                </span>
              </div>

              <h3 className="mt-5 font-display text-3xl text-[var(--tinta)] sm:text-4xl">
                {pillar.title}
              </h3>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-[var(--tinta-suave)]">
                {pillar.description}
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-[var(--borda-clara)] bg-[var(--escuro)]">
                <img
                  src={PILLAR_IMAGES[idx] ?? PILLAR_IMAGES[0]}
                  alt={pillar.title}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
