import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Headphones,
  Sliders,
  Sparkles,
} from "lucide-react";
import { SITE_CONFIG } from "@/data/instituto";
import { MateriaisLibrary } from "@/components/MateriaisLibrary";
import { LaurelEquipmentDesk } from "@/components/LaurelEquipmentDesk";
import { CeruStudyRoutine } from "@/components/CeruStudyRoutine";

export const metadata: Metadata = {
  title: "Materiais e Sugestões do Professor",
  description:
    "Guia de equipamentos para iniciantes, rotina de estudo sem pressa e ferramentas recomendadas pelo professor Marcelo Valentim.",
};

const RECOMMENDED_TOOLS = [
  {
    icon: Sliders,
    category: "Afinação",
    name: "Afinador cromático",
    description:
      "Indispensável para violão, baixo e flauta antes de começar a estudar. Treina o ouvido desde o primeiro dia.",
    freeTool: {
      label: "Cifra Club Afinador",
      url: "https://www.cifraclub.com.br/afinador/",
    },
    paidTool: {
      label: "iStroboSoft (Peterson)",
      url: "https://www.petersontuners.com/products/istrobosoft/",
    },
  },
  {
    icon: Clock,
    category: "Ritmo",
    name: "Metrônomo digital ou app",
    description:
      "Ajuda a manter o pulso estável sem pressa — comece sempre em andamentos confortáveis e suba aos poucos.",
    freeTool: {
      label: "Soundbrenner App",
      url: "https://www.soundbrenner.com/the-metronome-app",
    },
    paidTool: {
      label: "Pro Metronome",
      url: "https://eumlab.com/pro-metronome/",
    },
  },
  {
    icon: Headphones,
    category: "Autoescuta",
    name: "Gravador de áudio ou vídeo do celular",
    description:
      "Gravar 30 segundos do próprio estudo revela detalhes de som e postura que não percebemos na hora.",
    freeTool: {
      label: "BandLab",
      url: "https://www.bandlab.com/",
    },
    paidTool: {
      label: "Moises Premium",
      url: "https://moises.ai/",
    },
  },
  {
    icon: BookOpen,
    category: "Organização",
    name: "Pasta de repertório e anotações",
    description:
      "Reunir suas cifras, partituras e marcações de dedilhado num só lugar evita perder o fio entre uma aula e outra.",
    freeTool: {
      label: "Google Drive",
      url: "https://drive.google.com/",
    },
    paidTool: {
      label: "forScore (iPad/iOS)",
      url: "https://forscore.co/",
    },
  },
];

export default function MateriaisPage() {
  return (
    <div className="bg-[var(--papel)] text-[var(--tinta)]">
      {/* Hero editorial compacto */}
      <section className="border-b border-[var(--borda-clara)] bg-[var(--escuro)] py-8 text-[var(--creme)] sm:py-10">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--destaque)]">
            Curadoria · {SITE_CONFIG.teacher}
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-3xl leading-tight sm:text-5xl">
            Materiais & Sugestões do Professor
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--creme)]/80 sm:text-base">
            Indicações sinceras para você escolher seu primeiro instrumento sem
            gastar errado, montar uma rotina leve de estudos e usar as
            ferramentas certas no dia a dia.
          </p>

          <div className="mt-5">
            <Link href="/assessoria" className="pill-btn pill-btn-accent">
              <span>Precisa de ajuda para escolher? Ver Assessoria</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Biblioteca dinâmica (Google Sheets CSV com fallback local) */}
      <MateriaisLibrary />

      {/* Bloco 1: Guia de equipamentos */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--marca)]">
            01 · Guia de equipamentos
          </p>
          <h2 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
            O que observar antes de comprar seu instrumento.
          </h2>
        </div>

        <LaurelEquipmentDesk />
      </section>

      {/* Bloco 2: Rotina de estudo sem pressa (layout Ceru) */}
      <CeruStudyRoutine />

      {/* Bloco 3: Ferramentas recomendadas */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--marca)]">
              03 · Ferramentas recomendadas
            </p>
            <h2 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
              Apoios práticos para ter ao lado do instrumento.
            </h2>
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs text-[var(--tinta-suave)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--destaque)]" />
            Apps e modelos exatos indicados conforme seu instrumento na aula
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {RECOMMENDED_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <article
                key={tool.name}
                className="flex flex-col justify-between rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--creme)] p-6"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--escuro)] text-[var(--destaque)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-4 text-[11px] uppercase tracking-[0.18em] text-[var(--marca)]">
                    {tool.category}
                  </p>
                  <h3 className="mt-1 font-display text-xl text-[var(--tinta)]">
                    {tool.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--tinta-suave)]">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-col gap-2 border-t border-[var(--borda-clara)] pt-4">
                  <a
                    href={tool.freeTool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-[38px] items-center justify-between gap-2 rounded-xl border border-[var(--marca)]/25 bg-[var(--marca)]/10 px-3 py-1.5 text-xs font-medium text-[var(--tinta)] transition-colors hover:bg-[var(--marca)]/18"
                  >
                    <span className="truncate">
                      <strong className="text-[var(--marca)]">Gratuita:</strong>{" "}
                      {tool.freeTool.label}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--marca)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                  <a
                    href={tool.paidTool.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-[38px] items-center justify-between gap-2 rounded-xl border border-[var(--borda-clara)] bg-[var(--papel)] px-3 py-1.5 text-xs font-medium text-[var(--tinta)] transition-colors hover:border-[var(--destaque)]/60"
                  >
                    <span className="truncate">
                      <strong className="text-[var(--acento-3)]">Paga:</strong>{" "}
                      {tool.paidTool.label}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--tinta-suave)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Chamada para Assessoria / Aula demonstrativa */}
        <div className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-[var(--raio)] border border-[var(--borda-escura)] bg-[var(--escuro)] p-8 text-[var(--creme)]">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl">
              Quer uma indicação para o seu orçamento?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--creme)]/80">
              Na Assessoria de Escolha de Instrumento, o professor{" "}
              {SITE_CONFIG.teacher} ajuda você a comparar opções reais antes de
              comprar.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contato" className="pill-btn pill-btn-accent">
              <span>Agendar conversa inicial</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/assessoria" className="pill-btn pill-btn-dark">
              Conhecer Assessoria
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
