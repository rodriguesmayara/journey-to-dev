"use client";

import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, X, Disc3 } from "lucide-react";
import { VITROLA_TRACKS } from "@/data/instituto";

/**
 * Vitrola flutuante inspirada na Chill Records:
 * no canto inferior direito, gira devagar; ao clicar, abre a vitrola grande
 * para ouvir as 3 faixas de demonstração e trocar de disco.
 */
export function VitrolaPlayer() {
  const [open, setOpen] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const track = VITROLA_TRACKS[trackIdx];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") {
        setOpen(false);
      } else if (e.key === "ArrowRight") {
        setTrackIdx((i) => (i + 1) % VITROLA_TRACKS.length);
      } else if (e.key === "ArrowLeft") {
        setTrackIdx((i) => (i - 1 + VITROLA_TRACKS.length) % VITROLA_TRACKS.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
  }, [playing, trackIdx]);

  const handleOpen = () => {
    setOpen(true);
    setPlaying(true);
  };

  const handleClose = () => {
    setOpen(false);
    setPlaying(false);
  };

  const handleNext = () => {
    setTrackIdx((i) => (i + 1) % VITROLA_TRACKS.length);
    setPlaying(true);
  };

  const handlePrev = () => {
    setTrackIdx((i) => (i - 1 + VITROLA_TRACKS.length) % VITROLA_TRACKS.length);
    setPlaying(true);
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={track.audio}
        onEnded={handleNext}
        preload="none"
      />

      {/* Vitrola no canto inferior esquerdo */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Abrir vitrola e ouvir trechos musicais"
        className="group fixed bottom-4 left-4 z-40 flex items-center gap-2.5 rounded-full border border-[var(--borda-escura)] bg-[var(--escuro)]/95 p-2 text-left text-[var(--creme)] shadow-xl transition-transform hover:scale-105 sm:pr-4"
      >
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-full bg-[#121310] border border-white/15 ${
            playing
              ? "animate-[spin_1.8s_linear_infinite]"
              : "animate-[spin_9s_linear_infinite] group-hover:animate-[spin_2.5s_linear_infinite]"
          }`}
        >
          <Disc3 className="h-5 w-5 text-[var(--destaque)]" />
        </span>
        <span className="hidden flex-col sm:flex">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--destaque)]">
            {playing ? "Tocando agora" : "Ouvir na vitrola"}
          </span>
          <span className="text-xs font-medium text-[var(--creme)]">
            {track.title}
          </span>
        </span>
      </button>

      {/* Diálogo da Vitrola Grande */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Vitrola do Instituto Valentim"
          onClick={handleClose}
        >
          <div
            className="relative w-full max-w-2xl overflow-hidden rounded-[var(--raio)] border border-[var(--borda-escura)] bg-[var(--escuro)] p-6 text-[var(--creme)] shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Fechar vitrola"
              className="absolute right-4 top-4 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-[var(--creme)] hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid items-center gap-8 md:grid-cols-2">
              {/* Prato da vitrola + capa */}
              <div className="relative mx-auto flex h-56 w-56 items-center justify-center rounded-2xl border border-white/10 bg-[#141612] p-4 shadow-inner">
                <div
                  className={`relative flex h-44 w-44 items-center justify-center rounded-full bg-[#0d0e0b] shadow-xl ${
                    playing ? "animate-[spin_2.2s_linear_infinite]" : ""
                  }`}
                >
                  <div className="absolute inset-3 rounded-full border border-white/10" />
                  <div className="absolute inset-8 rounded-full border border-white/10" />
                  <img
                    src={track.cover}
                    alt={track.title}
                    className="h-16 w-16 rounded-full object-cover ring-2 ring-[var(--destaque)]"
                  />
                </div>
                {/* Braço da vitrola */}
                <div
                  className={`absolute right-4 top-4 h-24 w-1.5 origin-top rounded-full bg-[var(--creme)]/80 transition-transform duration-500 ${
                    playing ? "rotate-[24deg]" : "rotate-[4deg]"
                  }`}
                />
              </div>

              {/* Informações e controles */}
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--destaque)]">
                  {track.instrument}
                </p>
                <h2 className="mt-2 font-display text-3xl text-[var(--creme)]">
                  {track.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--creme)]/75">
                  {track.subtitle}
                </p>

                {/* Lista de faixas */}
                <div className="mt-5 space-y-2">
                  {VITROLA_TRACKS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setTrackIdx(idx);
                        setPlaying(true);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                        idx === trackIdx
                          ? "bg-[var(--marca)] text-white"
                          : "bg-white/5 text-[var(--creme)]/80 hover:bg-white/10"
                      }`}
                    >
                      <span>
                        0{idx + 1} · {item.title}
                      </span>
                      <span className="opacity-75">{item.instrument}</span>
                    </button>
                  ))}
                </div>

                {/* Controles */}
                <div className="mt-6 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Faixa anterior"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 hover:bg-white/10"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    aria-label={playing ? "Pausar" : "Tocar"}
                    className="pill-btn pill-btn-accent flex-1 justify-center"
                  >
                    {playing ? (
                      <>
                        <Pause className="h-4 w-4" /> Pausar
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4" /> Tocar faixa
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Próxima faixa"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 hover:bg-white/10"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
