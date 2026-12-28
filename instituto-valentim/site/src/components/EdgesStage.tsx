"use client";

import React, { useEffect, useRef } from "react";
import { mountEdges, type EdgesColors } from "@/lib/edges-shader";

interface EdgesStageProps extends React.HTMLAttributes<HTMLElement> {
  colors?: EdgesColors;
  children: React.ReactNode;
}

/**
 * Palco com o shader Moldura (ProfitizeBuild): luz com grão nas bordas que
 * acompanha o ponteiro e mantém o centro escuro para leitura limpa.
 */
export function EdgesStage({
  colors,
  children,
  className = "",
  style,
  ...rest
}: EdgesStageProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return mountEdges(el, colors);
  }, [colors]);

  return (
    <section
      ref={ref}
      className={`relative isolate overflow-hidden bg-black ${className}`}
      style={style}
      {...rest}
    >
      {children}
    </section>
  );
}
