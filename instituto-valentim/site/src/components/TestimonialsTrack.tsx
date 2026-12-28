"use client";

import React, { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";

interface TestimonialItem {
  id: string;
  quote: string;
  name: string;
  role: string;
  modality: string;
}

const DEMO_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "dep-1",
    quote:
      "Comecei do zero achando que não tinha coordenação para as duas mãos. Na primeira aula já saí tocando uma melodia simples, e isso me deu confiança para continuar.",
    name: "Aluno(a) de Piano — [substituir pelo nome real]",
    role: "Aulas online ao vivo",
    modality: "Piano",
  },
  {
    id: "dep-2",
    quote:
      "O diferencial do Marcelo é a escuta. Ele não impõe um livro chato: adapta os exercícios para as músicas que eu realmente quero tocar em casa.",
    name: "Aluno(a) de Teclado — [substituir pelo nome real]",
    role: "Aulas online ao vivo",
    modality: "Teclado",
  },
  {
    id: "dep-3",
    quote:
      "Eu cantava sentindo cansaço na garganta. Com os ajustes de respiração e apoio, passei a cantar com muito mais leveza e segurança.",
    name: "Aluno(a) de Canto — [substituir pelo nome real]",
    role: "Aulas online ao vivo",
    modality: "Canto",
  },
  {
    id: "dep-4",
    quote:
      "Antes de comprar o primeiro teclado, fiz a assessoria e economizei dinheiro escolhendo um modelo ideal para o meu espaço e objetivo.",
    name: "Aluno(a) de Assessoria — [substituir pelo nome real]",
    role: "Escolha de instrumento",
    modality: "Assessoria",
  },
  {
    id: "dep-5",
    quote:
      "Voltei a tocar violão depois de anos parado. O plano semanal respeitou minha rotina corrida e me fez recuperar o prazer de estudar música.",
    name: "Aluno(a) de Violão — [substituir pelo nome real]",
    role: "Presencial · Santo André",
    modality: "Violão",
  },
];

export function TestimonialsTrack() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [step, setStep] = useState(0);

  const scrollByCard = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth = 360;
    el.scrollBy({ left: dir * cardWidth, behavior: "smooth" });
    setStep((s) =>
      Math.max(0, Math.min(DEMO_TESTIMONIALS.length - 1, s + dir))
    );
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[var(--tinta-suave)]">
          <span>0{step + 1}</span>
          <span className="h-px w-10 bg-[var(--tinta)]/30" />
          <span>0{DEMO_TESTIMONIALS.length}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Depoimento anterior"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--borda-clara)] bg-[var(--creme)] text-[var(--tinta)] hover:bg-[var(--escuro)] hover:text-[var(--creme)]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Próximo depoimento"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--borda-clara)] bg-[var(--creme)] text-[var(--tinta)] hover:bg-[var(--escuro)] hover:text-[var(--creme)]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Trilho horizontal inspirado na Taveira & Sodré */}
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
      >
        {DEMO_TESTIMONIALS.map((item) => (
          <article
            key={item.id}
            className="flex w-[310px] shrink-0 snap-start flex-col justify-between rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--creme)] p-7 sm:w-[360px]"
          >
            <div>
              <div className="flex items-center justify-between">
                <Quote className="h-6 w-6 text-[var(--marca)]" />
                <span className="rounded-full bg-[var(--papel)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--tinta-suave)]">
                  {item.modality}
                </span>
              </div>
              <p className="mt-5 text-base leading-relaxed text-[var(--tinta)]">
                “{item.quote}”
              </p>
            </div>

            <div className="mt-6 border-t border-[var(--borda-clara)] pt-4">
              <p className="text-sm font-semibold text-[var(--tinta)]">
                {item.name}
              </p>
              <p className="text-xs text-[var(--tinta-suave)]">{item.role}</p>
            </div>
          </article>
        ))}
      </div>

      <p className="mt-4 text-xs text-[var(--tinta-suave)]">
        * Os relatos acima são modelos ilustrativos de estrutura e devem ser
        substituídos pelos depoimentos reais autorizados pelos alunos.
      </p>
    </div>
  );
}
