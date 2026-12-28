"use client";

import React, { useEffect, useState } from "react";
import { LogoIvem } from "./LogoIvem";

/**
 * Abertura inspirada na Chill Records: disco girando no centro e leque de
 * listras que abre para revelar o Hero (pode ser pulada com ?pronto ou clique).
 */
export function OpeningCurtain() {
  const [visible, setVisible] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (params.has("pronto") || reduced) return;

    const alreadySeen = window.sessionStorage.getItem("ivem-abertura-vista");
    if (alreadySeen) return;

    setVisible(true);
    const t1 = window.setTimeout(() => {
      setOpening(true);
      window.sessionStorage.setItem("ivem-abertura-vista", "1");
    }, 900);
    const t2 = window.setTimeout(() => {
      setVisible(false);
    }, 1750);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--abertura)] text-[var(--creme)] transition-opacity duration-700 ${
        opening ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-hidden="true"
    >
      {/* Listras em faixa no rodapé da abertura */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col">
        <div className="h-1.5 bg-[var(--destaque)]" />
        <div className="h-1.5 bg-[var(--acento-3)]" />
        <div className="h-1.5 bg-[var(--acento-2)]" />
        <div className="h-2 bg-[var(--marca)]" />
      </div>

      {/* Disco girando com selo IVEM */}
      <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-white/10 bg-[#121310] shadow-2xl animate-[spin_5s_linear_infinite]">
        <div className="absolute inset-3 rounded-full border border-white/5" />
        <div className="absolute inset-7 rounded-full border border-white/5" />
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--marca)] p-2 shadow-inner">
          <LogoIvem showText={false} className="scale-90" />
        </div>
      </div>

      <p className="mt-6 font-display text-lg tracking-wide text-[var(--creme)]/85">
        Instituto Valentim de Ensino Musical
      </p>
      <button
        type="button"
        onClick={() => {
          window.sessionStorage.setItem("ivem-abertura-vista", "1");
          setVisible(false);
        }}
        className="mt-4 text-xs uppercase tracking-[0.2em] text-[var(--creme)]/55 hover:text-[var(--creme)]"
      >
        Entrar →
      </button>
    </div>
  );
}
