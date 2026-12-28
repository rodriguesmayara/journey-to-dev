"use client";

import React, { useEffect, useState } from "react";

export function DepoimentosHeroTitle() {
  const [step, setStep] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setStep(2);
      return;
    }

    const t1 = setTimeout(() => setStep(1), 60);
    const t2 = setTimeout(() => setStep(2), 780);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <h1 className="mt-3 font-display text-4xl leading-tight sm:text-6xl">
      <span
        className={`inline-block transition-all duration-700 ease-out ${
          step >= 1 ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        }`}
      >
        Uma rede de histórias.
      </span>
      <br />
      <span
        className={`inline-block text-[var(--destaque)] transition-all duration-700 ease-out ${
          step >= 2 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        }`}
      >
        Uma só família.
      </span>
    </h1>
  );
}
