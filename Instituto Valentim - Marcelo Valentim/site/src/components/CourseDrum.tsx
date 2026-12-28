"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { COURSES } from "@/data/instituto";
import SushiConveyorMenu, {
  type ConveyorDish,
  type DishTier,
} from "@/components/ui/sushi-conveyor-menu";

const CATEGORY_TIER: Record<string, DishTier> = {
  Teclas: 1,
  Voz: 2,
  Cordas: 3,
  Sopros: 4,
  Fundamentos: 5,
};

const INSTRUMENT_LEGEND = {
  1: "Teclas",
  2: "Voz",
  3: "Cordas",
  4: "Sopros",
  5: "Fundamentos",
};

/**
 * Catálogo de Instrumentos adaptado sobre o componente SushiConveyorMenu:
 * mantém a esteira em perspectiva, hover com selo, arrasto com inércia e diálogo
 * com voo do instrumento para o centro da tela.
 */
export function CourseDrum() {
  const router = useRouter();

  const items: ConveyorDish[] = useMemo(
    () =>
      COURSES.map((course) => ({
        id: course.slug,
        name: course.name,
        price: course.category,
        tier: CATEGORY_TIER[course.category] ?? 1,
        description: course.shortDesc,
        image: course.coverImage,
        details: [
          "Aulas individuais",
          "Online ao vivo",
          "Presencial · Santo André",
        ],
      })),
    []
  );

  return (
    <section className="relative overflow-hidden bg-[var(--vinho)] text-[var(--creme)]">
      <div className="ivem-conveyor">
        <SushiConveyorMenu
          items={items}
          legend={INSTRUMENT_LEGEND}
          theme="dark"
          autoplay
          eyebrow="Palco de instrumentos"
          heading="Aulas para fazer música no seu ritmo."
          caption="Passe o mouse para pausar, arraste o palco para girar ou clique em um instrumento para ver o programa."
          centerPiece={
            <div className="relative flex flex-col items-center">
              <div
                className="pointer-events-none absolute -inset-4 rounded-full blur-xl"
                style={{
                  background:
                    "radial-gradient(circle, rgba(242, 188, 85, 0.28) 0%, transparent 70%)",
                }}
              />
              <img
                src="/fotos/marcelo-palco.png"
                alt="Professor Marcelo Valentim no centro do palco"
                draggable={false}
                className="ivem-marcelo-stage relative z-10 h-auto w-full select-none drop-shadow-[0_14px_20px_rgba(0,0,0,0.55)]"
              />
              <div className="-mt-3 h-3.5 w-[68%] rounded-full bg-black/45 blur-[5px]" />
            </div>
          }
          labels={{
            add: "Ver programa da aula",
            close: "Fechar",
            previous: "Instrumento anterior",
            next: "Próximo instrumento",
            pause: "Pausar palco",
          }}
          onAdd={(item) => router.push(`/cursos/${item.id}`)}
          action={
            <Link href="/cursos" className="scm-cta">
              Conheça os instrumentos
            </Link>
          }
        />
      </div>

      {/* Faixa de transição em fogo */}
      <div className="flex flex-col" aria-hidden="true">
        <div className="h-1.5 bg-[var(--fogo-brasa)]" />
        <div className="h-1.5 bg-[var(--fogo-laranja)]" />
        <div className="h-1.5 bg-[var(--fogo-salmao)]" />
        <div className="h-2 bg-[var(--fogo-amarelo)]" />
      </div>
    </section>
  );
}
