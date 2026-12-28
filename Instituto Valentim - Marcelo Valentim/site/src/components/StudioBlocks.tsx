"use client";

import React, { useState } from "react";
import { STUDIO_STAGES } from "@/data/instituto";
import { ProgressiveBlurCard } from "@/components/ui/progressive-blur-card";

/**
 * Seção "Como funciona na prática / Da primeira conversa à autonomia":
 * exibe a foto da etapa no ProgressiveBlurCard (ProfitizeBuild) e permite
 * navegar pelas 4 etapas tanto pelos cartões à direita quanto pelo botão do cartão.
 */
export function StudioBlocks() {
  const [active, setActive] = useState(0);
  const stage = STUDIO_STAGES[active];

  const handleNext = () => {
    setActive((i) => (i + 1) % STUDIO_STAGES.length);
  };

  return (
    <section className="bg-[var(--marca)] py-20 text-[var(--creme)] sm:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--creme)]/75">
              Como funciona na prática
            </p>
            <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
              Da primeira conversa à autonomia.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--creme)]/80">
            Cada etapa respeita o seu momento — sem pressa e sem fórmula pronta.
          </p>
        </div>

        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Progressive Blur Card à esquerda */}
          <div className="flex justify-center lg:col-span-5">
            <ProgressiveBlurCard
              src={stage.image}
              alt={stage.title}
              title={stage.title}
              subtitle={stage.step}
              onAction={handleNext}
              actionLabel="Avançar para a próxima etapa"
              className="w-full max-w-[360px] sm:max-w-[420px] lg:max-w-[440px]"
            />
          </div>

          {/* Mobile (< lg): pílulas compactas + apenas o card da etapa ativa */}
          <div className="flex flex-col gap-3 lg:hidden">
            <div className="grid grid-cols-4 gap-2">
              {STUDIO_STAGES.map((item, idx) => {
                const isCurrent = idx === active;
                const [num, label] = item.step.split(" · ");
                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => setActive(idx)}
                    className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-1.5 py-2 text-center transition-all ${
                      isCurrent
                        ? "border-[var(--creme)] bg-[var(--escuro)] text-[var(--creme)] shadow-md"
                        : "border-white/20 bg-white/10 text-[var(--creme)]/80 hover:bg-white/15"
                    }`}
                  >
                    <span className="text-[10px] font-semibold tracking-[0.16em] text-[var(--destaque)]">
                      {num}
                    </span>
                    <span className="mt-0.5 line-clamp-1 text-[11px] font-medium">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-[var(--raio)] border border-[var(--creme)] bg-[var(--escuro)] p-5 text-[var(--creme)] shadow-lg">
              <p className="text-xs uppercase tracking-[0.18em] text-[var(--destaque)]">
                {stage.step}
              </p>
              <p className="mt-1 font-display text-xl">{stage.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed opacity-85">
                {stage.description}
              </p>
            </div>
          </div>

          {/* Desktop (>= lg): seletor completo das 4 etapas à direita */}
          <div className="hidden lg:col-span-7 lg:flex lg:flex-col lg:gap-3">
            {STUDIO_STAGES.map((item, idx) => {
              const isCurrent = idx === active;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActive(idx)}
                  className={`rounded-[var(--raio)] border p-5 text-left transition-all ${
                    isCurrent
                      ? "border-[var(--creme)] bg-[var(--escuro)] text-[var(--creme)] shadow-lg"
                      : "border-white/20 bg-white/10 text-[var(--creme)]/85 hover:bg-white/15"
                  }`}
                >
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--destaque)]">
                    {item.step}
                  </p>
                  <p className="mt-1 font-display text-xl">{item.title}</p>
                  <p className="mt-1 text-sm opacity-80">{item.description}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
