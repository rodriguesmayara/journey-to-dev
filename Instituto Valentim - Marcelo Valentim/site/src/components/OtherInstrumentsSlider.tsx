"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { CURSOS_INSTRUMENTOS_DATA } from "@/data/cursosInstrumentos";

export function OtherInstrumentsSlider({
  currentSlug,
}: {
  currentSlug: string;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const others = CURSOS_INSTRUMENTOS_DATA.cursos.filter(
    (item) => item.slug !== currentSlug
  );

  const scrollByAmount = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 260, behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--marca)]">
            Explore outras modalidades
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl">
            Conheça os outros instrumentos
          </h2>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Deslizar instrumentos para a esquerda"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--borda-clara)] bg-[var(--creme)] text-[var(--tinta)] transition-colors hover:border-[var(--marca)] hover:text-[var(--marca)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Deslizar instrumentos para a direita"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--borda-clara)] bg-[var(--creme)] text-[var(--tinta)] transition-colors hover:border-[var(--marca)] hover:text-[var(--marca)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {others.map((item) => (
          <Link
            key={item.slug}
            href={`/cursos/${item.slug}`}
            className="group flex min-w-[235px] shrink-0 snap-start items-center gap-3.5 rounded-2xl border border-[var(--borda-clara)] bg-[var(--creme)] p-3.5 pr-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--marca)] hover:shadow-md sm:min-w-[255px]"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--escuro)] p-1.5 shadow-inner">
              <img
                src={item.coverImage}
                alt={`Desenho de ${item.nome}`}
                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--marca)]">
                {item.ordem} · {item.familia}
              </p>
              <p className="truncate font-display text-lg text-[var(--tinta)]">
                {item.nome}
              </p>
            </div>

            <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--tinta-suave)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--marca)]" />
          </Link>
        ))}
      </div>
    </section>
  );
}
