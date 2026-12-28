import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { OpeningCurtain } from "@/components/OpeningCurtain";
import { HeroSquareSlider } from "@/components/HeroSquareSlider";
import { StackingMethodCards } from "@/components/StackingMethodCards";
import { StudioBlocks } from "@/components/StudioBlocks";
import { CourseDrum } from "@/components/CourseDrum";
import { OndeAprenderCards } from "@/components/OndeAprenderCards";
import { HomeTestimonialsBridge } from "@/components/HomeTestimonialsBridge";
import { StampContactForm } from "@/components/StampContactForm";
import { WhatsAppIcon } from "@/components/SocialIcons";
import { SITE_CONFIG, getWhatsAppUrl } from "@/data/instituto";

export default function HomePage() {
  return (
    <>
      <OpeningCurtain />
      <HeroSquareSlider />

      {/* Seção Método & Escuta — Papel envelhecido */}
      <section className="bg-[var(--papel)] py-20 text-[var(--tinta)] sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--marca)]">
                O diferencial está em você
              </p>
              <h2 className="mt-3 font-display text-4xl leading-[1.04] sm:text-5xl">
                Uma aula só sua.
                <br />
                De verdade.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-base leading-relaxed text-[var(--tinta-suave)]">
                Aqui, o acompanhamento é individual e personalizado — não existe
                uma fórmula igual para todo mundo. O plano de aula considera
                seus objetivos, seu repertório, seu ritmo e a forma como você
                aprende.
              </p>
            </div>
          </div>

          <StackingMethodCards />
        </div>
      </section>

      {/* Seção em blocos inspirada na Chill */}
      <StudioBlocks />

      {/* Tambor de Cursos */}
      <CourseDrum />

      {/* Formatos de Aula + Assessoria */}
      <section className="bg-[var(--papel)] py-20 text-[var(--tinta)] sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-12 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--marca)]">
              Onde aprender
            </p>
            <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
              Um formato que funciona para a sua rotina.
            </h2>
          </div>

          <OndeAprenderCards />
        </div>
      </section>

      {/* Ponte para Depoimentos */}
      <HomeTestimonialsBridge />

      {/* Contato com carimbo */}
      <section className="border-t border-[var(--borda-clara)] bg-[var(--papel-suave)] py-20 text-[var(--tinta)] sm:py-24">
        <div className="mx-auto grid max-w-6xl items-start gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--marca)]">
              Aula demonstrativa gratuita
            </p>
            <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
              Comece com uma aula demonstrativa gratuita.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--tinta-suave)]">
              Conte qual instrumento você quer aprender e como é sua semana. Ao
              registrar ao lado, seus dados seguem direto para o WhatsApp do
              professor {SITE_CONFIG.teacher} para combinar o melhor horário.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-btn pill-btn-dark"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                <span>WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link href="/sobre" className="pill-btn pill-btn-light">
                Conhecer o professor
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <StampContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
