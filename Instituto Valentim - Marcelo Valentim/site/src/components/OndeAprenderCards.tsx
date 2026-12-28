"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Monitor, MapPin, Compass } from "lucide-react";
import { HoloCard } from "@/components/ui/holo-card";

/**
 * Seção "Onde aprender" com os 3 cartões usando HoloCard (inclinação 3D com mola,
 * folha holográfica e brilho), mantendo as cores atuais do tema e reservando
 * espaço de imagem (16:10) em cada cartão para as fotos futuras.
 */
export function OndeAprenderCards() {
  return (
    <div className="grid gap-8 md:grid-cols-3">
      {/* Card 1: Aulas Online ao Vivo (creme) */}
      <HoloCard
        aspect={0}
        maxTilt={12}
        label="Aulas Online ao Vivo"
        className="h-full"
        style={
          {
            "--hc-surface": "var(--creme)",
            "--hc-surface-2": "var(--papel)",
            "--hc-border": "var(--borda-clara)",
            "--hc-fg": "var(--tinta)",
            "--hc-muted": "var(--tinta-suave)",
            "--hc-blend": "soft-light",
            "--hc-foil-o": "0.42",
          } as React.CSSProperties
        }
      >
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--marca)] text-white">
                <Monitor className="h-5 w-5" />
              </div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--tinta-suave)]">
                01 · Foco Principal
              </span>
            </div>

            {/* Imagem do cartão 1 */}
            <div className="mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--borda-clara)] bg-[var(--papel)]">
              <img
                src="/fotos/onde-online.jpg"
                alt="Aulas online ao vivo com teclado e videochamada"
                className="h-full w-full object-cover"
              />
            </div>

            <h3 className="mt-5 font-display text-2xl text-[var(--tinta)]">
              Aulas Online ao Vivo
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--tinta-suave)]">
              Nosso foco principal: aulas individuais por vídeo com câmera
              posicionada, áudio claro, material enviado na hora e flexibilidade
              para qualquer cidade.
            </p>
          </div>
        </div>
      </HoloCard>

      {/* Card 2: Presencial em Santo André (creme) */}
      <HoloCard
        aspect={0}
        maxTilt={12}
        label="Presencial em Santo André"
        className="h-full"
        style={
          {
            "--hc-surface": "var(--creme)",
            "--hc-surface-2": "var(--papel)",
            "--hc-border": "var(--borda-clara)",
            "--hc-fg": "var(--tinta)",
            "--hc-muted": "var(--tinta-suave)",
            "--hc-blend": "soft-light",
            "--hc-foil-o": "0.42",
          } as React.CSSProperties
        }
      >
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--destaque)] text-[var(--escuro)]">
                <MapPin className="h-5 w-5" />
              </div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--tinta-suave)]">
                02 · Santo André
              </span>
            </div>

            {/* Imagem do cartão 2 */}
            <div className="mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--borda-clara)] bg-[var(--papel)]">
              <img
                src="/fotos/onde-presencial.jpg"
                alt="Aula presencial de piano em Santo André"
                className="h-full w-full object-cover"
              />
            </div>

            <h3 className="mt-5 font-display text-2xl text-[var(--tinta)]">
              Presencial em Santo André
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--tinta-suave)]">
              Atendimento presencial agendado em Santo André (SP) para quem
              prefere o encontro frente a frente com o instrumento.
            </p>
          </div>
        </div>
      </HoloCard>

      {/* Card 3: Assessoria & Mentoria (escuro) */}
      <HoloCard
        aspect={0}
        maxTilt={12}
        label="Assessoria e Mentoria"
        className="h-full"
        style={
          {
            "--hc-surface": "var(--escuro)",
            "--hc-surface-2": "var(--vinho)",
            "--hc-border": "var(--borda-escura)",
            "--hc-fg": "var(--creme)",
            "--hc-muted": "var(--creme-suave)",
            "--hc-blend": "color-dodge",
            "--hc-foil-o": "0.32",
          } as React.CSSProperties
        }
      >
        <div className="flex h-full flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--fogo-salmao)] text-[var(--escuro)]">
                <Compass className="h-5 w-5" />
              </div>
              <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--destaque)]">
                03 · Sob medida
              </span>
            </div>

            {/* Imagem do cartão 3 */}
            <div className="mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/15 bg-black/30">
              <img
                src="/fotos/onde-assessoria.jpg"
                alt="Assessoria e mentoria musical com caderno de estudos e instrumentos"
                className="h-full w-full object-cover"
              />
            </div>

            <h3 className="mt-5 font-display text-2xl text-[var(--creme)]">
              Assessoria & Mentoria
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--creme)]/80">
              Ainda vai comprar o instrumento, travou nos estudos ou precisa de
              reforço escolar musical? Temos um serviço sob medida.
            </p>
          </div>

          <Link
            href="/assessoria"
            className="pill-btn pill-btn-accent mt-2 w-full justify-between"
          >
            <span>Conhecer assessoria</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </HoloCard>
    </div>
  );
}
