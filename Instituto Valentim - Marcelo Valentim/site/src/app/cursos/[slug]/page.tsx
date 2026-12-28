import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  Music2,
  Plus,
} from "lucide-react";
import { getWhatsAppUrl } from "@/data/instituto";
import { CURSOS_INSTRUMENTOS_DATA } from "@/data/cursosInstrumentos";
import { StampContactForm } from "@/components/StampContactForm";
import { OtherInstrumentsSlider } from "@/components/OtherInstrumentsSlider";
import { Instrument3DShowcase } from "@/components/Instrument3DShowcase";

const CURSOS = CURSOS_INSTRUMENTOS_DATA.cursos;

export function generateStaticParams() {
  return CURSOS.map((curso) => ({ slug: curso.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const curso = CURSOS.find((c) => c.slug === slug);
  if (!curso) return { title: "Curso não encontrado" };

  return {
    title: `Aula de ${curso.nome} Online e Presencial`,
    description: `${curso.subtitle} ${curso.formSubtitle}`,
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const curso = CURSOS.find((c) => c.slug === slug);
  if (!curso) notFound();

  const hasHistoryOrSongs =
    Boolean(curso.historia) || (curso.maisProcurados?.length ?? 0) > 0;
  const hasFaq = (curso.faq?.length ?? 0) > 0;

  return (
    <div className="bg-[var(--papel)] text-[var(--tinta)]">
      {/* 01 — HERO EDITORIAL DOSSIÊ (inspirada no PDF Arquivo Vivo, com cores do Instituto) */}
      <section className="relative overflow-hidden border-b border-[var(--borda-clara)] bg-[var(--papel)] py-14 sm:py-20">
        {/* Textura sutil de papel quadriculado */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.28]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(22,25,20,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(22,25,20,0.06) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--borda-clara)] pb-4">
            <Link
              href="/cursos"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-[var(--tinta-suave)] transition-colors hover:text-[var(--marca)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Todos os cursos
            </Link>
            <span className="inline-block rounded-sm bg-[var(--escuro)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--destaque)]">
              {curso.eyebrow}
            </span>
          </div>

          <div className="mt-10 grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="font-display text-5xl leading-[0.98] text-[var(--tinta)] sm:text-6xl md:text-7xl">
                Aula de{" "}
                <span className="relative inline-block">
                  <span className="relative z-10">{curso.nome}</span>
                  <span
                    aria-hidden="true"
                    className="absolute -inset-x-1.5 bottom-1 z-0 h-3.5 -rotate-1 rounded-sm bg-[var(--destaque)]/45 sm:h-4"
                  />
                </span>
              </h1>

              <p className="mt-6 max-w-xl font-mono text-base leading-relaxed text-[var(--tinta-suave)] sm:text-lg">
                {curso.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={getWhatsAppUrl(
                    `Olá, Marcelo! Tenho interesse nas aulas de ${curso.nome}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-btn pill-btn-accent"
                >
                  Agendar conversa sobre {curso.nome}
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <a href="#agendar" className="pill-btn pill-btn-dark">
                  Enviar pedido pelo site
                </a>
              </div>
            </div>

            {/* Instrumento sem fundo em perspectiva 3D */}
            <div className="lg:col-span-5">
              <Instrument3DShowcase
                src={curso.coverImage}
                alt={`Instrumento ${curso.nome} em perspectiva 3D`}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 02 — COMPARATIVO DE FICHAS COM CARIMBOS (estilo "Compare dois caminhos" do PDF) */}
      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          {/* Ficha 1: Para quem é */}
          <div className="relative flex flex-col justify-between border border-[var(--borda-clara)] bg-[var(--creme)] p-7 shadow-sm sm:p-9">
            <div>
              <div className="flex items-center gap-4">
                <h2 className="inline-block bg-[var(--marca)] px-3.5 py-1.5 font-display text-2xl text-[var(--creme)]">
                  Para quem é
                </h2>
                <span className="h-px flex-1 bg-[var(--marca)]/40" />
              </div>

              <ul className="mt-6 space-y-3.5 font-mono text-sm leading-relaxed text-[var(--tinta-suave)]">
                {curso.paraQuemE.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--marca)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex justify-end">
              <span className="inline-block -rotate-2 border-2 border-[var(--marca)] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[var(--marca)] opacity-85">
                {curso.familia} · Acolhimento
              </span>
            </div>
          </div>

          {/* Ficha 2: O que você desenvolve */}
          <div className="relative flex flex-col justify-between border border-[var(--borda-clara)] bg-[var(--creme)] p-7 shadow-sm sm:p-9">
            <div>
              <div className="flex items-center gap-4">
                <h2 className="inline-block bg-[var(--escuro)] px-3.5 py-1.5 font-display text-2xl text-[var(--destaque)]">
                  O que você desenvolve
                </h2>
                <span className="h-px flex-1 bg-[var(--escuro)]/30" />
              </div>

              <ul className="mt-6 space-y-3.5 font-mono text-sm leading-relaxed text-[var(--tinta-suave)]">
                {curso.oQueDesenvolve.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--destaque)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 flex justify-end">
              <span className="inline-block rotate-2 border-2 border-[var(--destaque)] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[var(--tinta)] opacity-85">
                Prática & Repertório
              </span>
            </div>
          </div>
        </div>

        {/* 3 etiquetas inclinadas de destaque (como os recados no meio do PDF) */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          <span className="-rotate-2 border border-[var(--borda-clara)] bg-[var(--destaque)]/30 px-4 py-2 font-mono text-xs font-medium text-[var(--tinta)] shadow-xs">
            Aulas 100% individuais
          </span>
          <span className="rotate-1 border border-[var(--borda-clara)] bg-[var(--marca)]/15 px-4 py-2 font-mono text-xs font-medium text-[var(--tinta)] shadow-xs">
            Online ao vivo para todo o Brasil
          </span>
          <span className="-rotate-1 border border-[var(--borda-clara)] bg-[var(--destaque)]/30 px-4 py-2 font-mono text-xs font-medium text-[var(--tinta)] shadow-xs">
            Presencial em Santo André
          </span>
        </div>
      </section>

      {/* 03 — FAIXA EDITORIAL ESCURA: HISTÓRIA + REPERTÓRIO EM TIRAS (como "Como funciona" do PDF) */}
      {hasHistoryOrSongs && (
        <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
          <div className="relative overflow-hidden border border-[var(--borda-escura)] bg-[var(--escuro)] p-8 text-[var(--creme)] shadow-xl sm:p-12">
            {/* Grade discreta no fundo escuro */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-15"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 80% 20%, rgba(235, 134, 82, 0.28), transparent 55%)",
              }}
            />

            <div className="relative z-10 grid gap-10 lg:grid-cols-12">
              {curso.historia && (
                <article className="lg:col-span-6">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-2 bg-[var(--marca)] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--creme)]">
                      <BookOpen className="h-3.5 w-3.5" />
                      Um pouco de história
                    </span>
                    <span className="h-px flex-1 bg-white/20" />
                  </div>
                  <p className="mt-6 font-mono text-sm leading-relaxed text-[var(--creme)]/90 sm:text-base">
                    {curso.historia}
                  </p>
                </article>
              )}

              {curso.maisProcurados && curso.maisProcurados.length > 0 && (
                <aside className="lg:col-span-6">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-2 bg-[var(--destaque)] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--escuro)]">
                      <Music2 className="h-3.5 w-3.5" />
                      Músicas e temas mais procurados
                    </span>
                    <span className="h-px flex-1 bg-white/20" />
                  </div>

                  {/* Tiras de papel recortadas (como no bloco "Como funciona" do PDF) */}
                  <ul className="mt-6 flex flex-col items-start gap-3">
                    {curso.maisProcurados.map((song, idx) => (
                      <li
                        key={song}
                        className={`relative inline-block border border-white/15 bg-[var(--creme)] px-4 py-2 font-mono text-sm font-medium text-[var(--tinta)] shadow-md ${
                          idx % 2 === 0 ? "-rotate-1" : "rotate-1"
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-2 bottom-1.5 h-2 bg-[var(--destaque)]/30"
                        />
                        <span className="relative z-10">{song}</span>
                      </li>
                    ))}
                  </ul>
                </aside>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 04 — FAQ COM LINHAS DIVISÓRIAS E ÍCONE + (estilo FAQ do PDF) */}
      {hasFaq && (
        <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
          <div className="flex items-center gap-4">
            <h2 className="font-display text-4xl text-[var(--tinta)]">FAQ</h2>
            <span className="h-px flex-1 bg-[var(--tinta)]/25" />
          </div>

          <div className="mt-4 divide-y divide-[var(--borda-clara)] border-b border-[var(--borda-clara)]">
            {curso.faq!.map((item) => (
              <details key={item.pergunta} className="group py-4" open>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-mono text-sm font-medium text-[var(--tinta)] sm:text-base">
                  <span>{item.pergunta}</span>
                  <Plus className="h-4 w-4 shrink-0 text-[var(--marca)] transition-transform duration-200 group-open:rotate-45" />
                </summary>
                <p className="mt-2.5 max-w-3xl font-mono text-sm leading-relaxed text-[var(--tinta-suave)]">
                  {item.resposta}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* 05 — MENU DESLIZANTE COM OS OUTROS INSTRUMENTOS */}
      <OtherInstrumentsSlider currentSlug={curso.slug} />

      {/* 06 — FORMULÁRIO PRÉ-SELECIONADO */}
      <section
        id="agendar"
        className="border-t border-[var(--borda-clara)] bg-[var(--papel-suave)] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <h2 className="mb-2 font-display text-3xl sm:text-4xl">
            {curso.formTitle}
          </h2>
          <p className="mb-8 text-sm text-[var(--tinta-suave)]">
            {curso.formSubtitle}
          </p>
          <StampContactForm selectedSubject={curso.nome} />
        </div>
      </section>
    </div>
  );
}
