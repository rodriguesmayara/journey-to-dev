"use client";

import React, { useEffect, useRef, useState } from "react";

interface Instrument3DShowcaseProps {
  src: string;
  alt: string;
}

/**
 * Exibe o recorte transparente do instrumento em perspectiva 3D interativa,
 * sem caixa de fundo, com inclinação suave ao passar o ponteiro e sombra no chão.
 */
export function Instrument3DShowcase({ src, alt }: Instrument3DShowcaseProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 6, ry: -10, sx: 8 });
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || hovered) return;

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const ry = -8 + Math.sin(t * 0.9) * 7;
      const rx = 5 + Math.cos(t * 0.7) * 4;
      setTilt({ rx, ry, sx: -ry * 0.8 });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hovered]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      rx: -ny * 14,
      ry: nx * 18,
      sx: -nx * 14,
    });
  };

  return (
    <div
      ref={wrapRef}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") setHovered(true);
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        setHovered(false);
        setTilt({ rx: 6, ry: -10, sx: 8 });
      }}
      className="relative mx-auto flex w-full max-w-md flex-col items-center justify-center py-4 [perspective:900px]"
      style={{ touchAction: "pan-y" }}
    >
      <div
        className="relative w-full transition-transform duration-300 ease-out [transform-style:preserve-3d]"
        style={{
          transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateZ(18px)`,
        }}
      >
        <img
          src={src}
          alt={alt}
          className="mx-auto aspect-square w-full max-w-[360px] object-contain drop-shadow-[0_24px_28px_rgba(22,25,20,0.28)]"
          style={{ transform: "translateZ(26px)" }}
        />
      </div>

      {/* Sombra suave no chão acompanhando a perspectiva */}
      <div
        aria-hidden="true"
        className="mt-2 h-5 w-56 rounded-full bg-[var(--tinta)]/20 blur-md transition-transform duration-300 ease-out"
        style={{ transform: `translateX(${tilt.sx.toFixed(1)}px)` }}
      />
    </div>
  );
}
