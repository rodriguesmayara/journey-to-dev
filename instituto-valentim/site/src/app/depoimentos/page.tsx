import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { DepoimentosHeroTitle } from "@/components/DepoimentosHeroTitle";
import { DowelTestimonials } from "@/components/DowelTestimonials";
import { WhatsAppIcon } from "@/components/SocialIcons";
import { getWhatsAppUrl } from "@/data/instituto";

export const metadata: Metadata = {
  title: "Depoimentos de Alunos",
  description:
    "Histórias e percepções de alunos do Instituto Valentim de Ensino Musical em aulas online e presenciais.",
};

export default function DepoimentosPage() {
  return (
    <div className="bg-[var(--papel)] text-[var(--tinta)]">
      {/* Hero editorial com título animado e cartão 30 anos limpo */}
      <section className="border-b border-[var(--borda-clara)] bg-[var(--escuro)] py-14 text-[var(--creme)] sm:py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--destaque)]">
              Nossa família
            </p>
            <DepoimentosHeroTitle />
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--creme)]/80">
              Quem aprende no seu ritmo descobre que a música cabe na rotina
              real. Navegue pelas histórias abaixo usando as setas ou clicando
              na miniatura ao lado.
            </p>
          </div>

          <div className="rounded-[var(--raio)] border border-white/12 bg-[#111310]/85 p-6 backdrop-blur-md lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--destaque)]">
              30 anos de ensino musical
            </p>
            <p className="mt-3 font-display text-2xl leading-snug text-[var(--creme)]">
              “Cada aluno chega com uma história. Aqui, a primeira música
              acontece logo no começo.”
            </p>
            <div className="mt-5">
              <Link
                href="/contato"
                className="pill-btn pill-btn-accent inline-flex"
              >
                <span>Agendar aula demonstrativa</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Depoimentos no estilo editorial Dowel */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <DowelTestimonials />
      </section>

      {/* Chamada final */}
      <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[var(--raio)] border border-[var(--borda-escura)] bg-[var(--escuro)] p-8 text-[var(--creme)]">
          <div>
            <h2 className="font-display text-3xl">Quer começar sua história?</h2>
            <p className="mt-1.5 text-sm text-[var(--creme)]/75">
              Agende uma conversa inicial sem compromisso para tirar suas
              dúvidas.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contato" className="pill-btn pill-btn-accent">
              Agendar conversa
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-btn pill-btn-dark"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
