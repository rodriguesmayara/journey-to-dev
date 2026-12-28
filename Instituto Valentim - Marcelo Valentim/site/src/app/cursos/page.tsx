import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { COURSES } from "@/data/instituto";

export const metadata: Metadata = {
  title: "Cursos de Música",
  description:
    "Cursos individuais de Piano, Teclado, Canto, Violão, Baixo, Flauta Doce e Teoria Musical. Online ao vivo e em Santo André.",
};

export default function CursosPage() {
  return (
    <div className="bg-[var(--papel)] text-[var(--tinta)]">
      <section className="bg-[var(--escuro)] py-20 text-[var(--creme)] sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--destaque)]">
            7 modalidades · Aulas individuais
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl leading-tight sm:text-6xl">
            Escolha o instrumento ou fundamento para começar.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[var(--creme)]/80 sm:text-lg">
            Em todas as modalidades você conta com acompanhamento personalizado
            do professor Marcelo Valentim, repertório adaptado e liberdade de
            horário.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {COURSES.map((course) => (
            <Link
              key={course.slug}
              href={`/cursos/${course.slug}`}
              className="group flex flex-col justify-between overflow-hidden rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--creme)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--marca)]"
            >
              <div>
                <div className="aspect-[16/10] overflow-hidden rounded-xl bg-[var(--escuro)]">
                  <img
                    src={course.coverImage}
                    alt={`Capa ilustrativa do curso de ${course.name}`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="mt-5 text-xs uppercase tracking-[0.18em] text-[var(--marca)]">
                  {course.number} · {course.category}
                </p>
                <h2 className="mt-1 font-display text-3xl text-[var(--tinta)]">
                  {course.name}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--tinta-suave)]">
                  {course.shortDesc}
                </p>
              </div>

              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--tinta)] group-hover:text-[var(--marca)]">
                Ver detalhes do curso
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
