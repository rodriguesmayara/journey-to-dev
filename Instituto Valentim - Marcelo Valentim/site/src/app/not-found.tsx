import Link from "next/link";
import { ArrowLeft, Music2 } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-[var(--papel)] px-5 py-20 text-[var(--tinta)]">
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-[var(--borda-clara)] bg-[var(--creme)] text-[var(--marca)]">
          <Music2 className="h-5 w-5" />
        </span>
        <p className="mt-5 text-xs uppercase tracking-[0.22em] text-[var(--marca)]">
          Página não encontrada · 404
        </p>
        <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
          Esta partitura mudou de lugar.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[var(--tinta-suave)]">
          O endereço que você procurou não existe ou foi atualizado. Volte para
          a página inicial ou explore os cursos de música do Instituto Valentim.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="pill-btn pill-btn-dark min-h-[44px]">
            <ArrowLeft className="h-4 w-4" />
            <span>Voltar para o início</span>
          </Link>
          <Link href="/cursos" className="pill-btn pill-btn-light min-h-[44px]">
            Ver aulas de música
          </Link>
        </div>
      </div>
    </section>
  );
}
