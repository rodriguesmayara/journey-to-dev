import type { Metadata } from "next";
import { SoluaContactCard } from "@/components/SoluaContactCard";
import { DowelFaq } from "@/components/DowelFaq";

export const metadata: Metadata = {
  title: "Contato e Aula Experimental",
  description:
    "Agende sua conversa inicial ou aula experimental de música online ou em Santo André com o professor Marcelo Valentim.",
};

const CONTACT_STEPS = [
  {
    number: "01",
    title: "Escolha o formato",
    body: "Aulas individuais 100% online ao vivo para todo o Brasil ou presenciais em Santo André.",
  },
  {
    number: "02",
    title: "Conversa inicial",
    body: "Entendemos seu objetivo, sua rotina na semana e se você já possui instrumento.",
  },
  {
    number: "03",
    title: "Aula demonstrativa",
    body: "Você experimenta o método na prática já tocando ou cantando desde o início.",
  },
];

export default function ContatoPage() {
  return (
    <div className="bg-[var(--papel)] text-[var(--tinta)]">
      {/* Hero editorial + 3 passos */}
      <section className="border-b border-[var(--borda-escura)] bg-[var(--escuro)] py-14 text-[var(--creme)] sm:py-16">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--destaque)]">
            Agendamento & Atendimento
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl leading-tight sm:text-6xl">
            Vamos conversar sobre a sua música?
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[var(--creme)]/80">
            Atendimento focado em aulas individuais online ao vivo para todo o
            Brasil e horários presenciais em Santo André (SP).
          </p>

          {/* 3 passos numerados */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {CONTACT_STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-white/12 bg-white/[0.04] p-5"
              >
                <span className="font-mono text-xs font-semibold tracking-[0.18em] text-[var(--destaque)]">
                  PASSO {step.number}
                </span>
                <h2 className="mt-2 font-display text-xl text-[var(--creme)]">
                  {step.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--creme)]/75">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cartão estilo Solua com foto do atendimento + formulário */}
      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
        <SoluaContactCard />
      </section>

      {/* FAQ estilo Dowel */}
      <section className="border-t border-[var(--borda-clara)] bg-[var(--papel-suave)] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <DowelFaq />
        </div>
      </section>
    </div>
  );
}
