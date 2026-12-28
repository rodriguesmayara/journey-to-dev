"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Esteira } from "@/components/Esteira";

const ParticleTunnelStage = dynamic(
  () =>
    import("@/components/ParticleTunnelStage").then(
      (mod) => mod.ParticleTunnelStage
    ),
  {
    ssr: false,
    loading: () => (
      <section className="relative overflow-hidden bg-[#221d17] pb-12 pt-24 text-[var(--creme)] sm:pb-16 sm:pt-28">
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="rounded-2xl border border-white/12 bg-[var(--escuro)]/80 p-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--destaque)]">
                Histórias reais · Nossa família
              </p>
              <h2 className="mt-2 font-display text-3xl leading-tight text-white sm:text-4xl">
                Quem já descobriu o próprio ritmo por aqui.
              </h2>
            </div>
          </div>
        </div>
        <Esteira />
      </section>
    ),
  }
);

/**
 * Seção de depoimentos na página inicial:
 * fundo Three.js Túnel de Partículas carregado sob demanda + Esteira de depoimentos.
 */
export function HomeTestimonialsBridge() {
  return (
    <ParticleTunnelStage className="pb-12 pt-24 text-[var(--creme)] sm:pb-16 sm:pt-28">
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <div className="rounded-2xl border border-white/12 bg-[var(--escuro)]/80 p-6 backdrop-blur-md">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--destaque)]">
              Histórias reais · Nossa família
            </p>
            <h2 className="mt-2 font-display text-3xl leading-tight text-white sm:text-4xl">
              Quem já descobriu o próprio ritmo por aqui.
            </h2>
          </div>
        </div>
      </div>

      <Esteira />
    </ParticleTunnelStage>
  );
}
