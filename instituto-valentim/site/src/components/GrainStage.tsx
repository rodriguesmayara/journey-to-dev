"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { mountGrain, type MountGrainOptions } from "@/lib/grain-gradient";

interface FloatingNote {
  id: number;
  x: number;
  y: number;
  glyph: string;
  driftX: number;
  color: string;
}

const NOTE_GLYPHS = ["♪", "♫", "♩", "♬"];
const NOTE_COLORS = ["#efe6ce", "#a98447", "#f2bc55", "#ee8a63"];

interface GrainStageProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  grainOptions?: MountGrainOptions;
  /** Emite notas musicais flutuantes quando o visitante interage na área. */
  musicalNotes?: boolean;
}

/**
 * Palco com fundo em shader GrainGradient (Nebulosa) e emissão opcional
 * de notas musicais na interação do ponteiro/toque.
 */
export function GrainStage({
  children,
  grainOptions,
  musicalNotes = false,
  className = "",
  style,
  ...props
}: GrainStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [notes, setNotes] = useState<FloatingNote[]>([]);
  const lastSpawnRef = useRef(0);
  const nextIdRef = useRef(1);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    return mountGrain(el, grainOptions);
  }, [grainOptions]);

  const spawnNote = useCallback(
    (clientX: number, clientY: number, force = false) => {
      if (!musicalNotes) return;
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      const now = performance.now();
      if (!force && now - lastSpawnRef.current < 160) return;
      lastSpawnRef.current = now;

      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const id = nextIdRef.current++;
      const note: FloatingNote = {
        id,
        x: clientX - rect.left,
        y: clientY - rect.top,
        glyph: NOTE_GLYPHS[id % NOTE_GLYPHS.length],
        driftX: ((id % 5) - 2) * 14,
        color: NOTE_COLORS[id % NOTE_COLORS.length],
      };

      setNotes((prev) => [...prev.slice(-14), note]);
      window.setTimeout(() => {
        setNotes((prev) => prev.filter((item) => item.id !== id));
      }, 1250);
    },
    [musicalNotes]
  );

  return (
    <section
      ref={stageRef}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") spawnNote(e.clientX, e.clientY);
      }}
      onPointerDown={(e) => spawnNote(e.clientX, e.clientY, true)}
      className={`relative isolate overflow-hidden bg-[var(--escuro)] ${className}`}
      style={{
        clipPath: "inset(0)",
        ...style,
      }}
      {...props}
    >
      {musicalNotes && notes.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        >
          {notes.map((n) => (
            <span
              key={n.id}
              className="ivem-floating-note absolute select-none text-lg font-semibold sm:text-xl"
              style={
                {
                  left: n.x,
                  top: n.y,
                  color: n.color,
                  "--ivem-drift": `${n.driftX}px`,
                } as React.CSSProperties
              }
            >
              {n.glyph}
            </span>
          ))}
        </div>
      )}

      {children}

      <style>{`
        @keyframes ivem-note-float {
          0% {
            opacity: 0;
            transform: translate(-50%, -20%) scale(0.7);
          }
          20% {
            opacity: 0.95;
          }
          100% {
            opacity: 0;
            transform: translate(calc(-50% + var(--ivem-drift, 0px)), -64px) scale(1.18);
          }
        }
        .ivem-floating-note {
          animation: ivem-note-float 1.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
        }
        @media (prefers-reduced-motion: reduce) {
          .ivem-floating-note {
            display: none;
          }
        }
      `}</style>
    </section>
  );
}
