"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Clock,
  Gauge,
  Headphones,
  Music,
  Scissors,
} from "lucide-react";
import styles from "./CeruStudyRoutine.module.css";

const STUDY_ROUTINES = [
  {
    number: "01",
    icon: Clock,
    title: "Como estudar 15 minutos por dia",
    body: "Constância vence maratona. Quinze minutos focados todos os dias (5 min aquecendo dedos ou voz, 10 min na música da semana) rendem muito mais do que 2 horas seguidas só no domingo.",
  },
  {
    number: "02",
    icon: BookOpen,
    title: "Por que não começar decorando teoria solta",
    body: "Decorar nomes de escalas e figuras antes de sentir o som desanima rápido. Aqui, cada conceito teórico entra na hora exata em que resolve uma dúvida real da música que você já está tocando.",
  },
  {
    number: "03",
    icon: Gauge,
    title: "Toque devagar antes de acelerar",
    body: "Se o trecho ainda enrosca, diminua o andamento pela metade. Tocar limpo e no pulso lento ensina o corpo mais rápido do que repetir o erro na velocidade original.",
  },
  {
    number: "04",
    icon: Scissors,
    title: "Divida a música em trechos curtos",
    body: "Em vez de tocar do início ao fim toda vez e travar sempre no mesmo compasso, isole 2 ou 4 compassos difíceis, resolva o movimento ali e só depois conecte ao resto da música.",
  },
  {
    number: "05",
    icon: Music,
    title: "Deixe o instrumento acessível na rotina",
    body: "Guardar o instrumento na capa no fundo do armário cria atrito. Quando ele fica montado e visível no seu canto de estudo, sentar para praticar 10 minutos acontece naturalmente.",
  },
  {
    number: "06",
    icon: Headphones,
    title: "Ouça e cantole a melodia antes",
    body: "Acompanhar a gravação prestando atenção no pulso e na respiração da frase ajuda o cérebro a antecipar o caminho antes mesmo de colocar os dedos nas teclas ou cordas.",
  },
];

export function CeruStudyRoutine() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`border-y border-[var(--borda-clara)] bg-[var(--papel-suave)] py-14 sm:py-16 ${styles.como}`}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className={`${styles.miolo} ${seen ? styles.visto : ""}`}>
          <div className={styles.topo}>
            <div className="max-w-2xl">
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--destaque)]">
                02 · Rotina de estudo sem pressa
              </p>
              <h2 className="mt-2 font-display text-3xl leading-tight text-[var(--creme)] sm:text-5xl">
                Hábitos simples que fazem a música acontecer.
              </h2>
            </div>

            <p className={styles.desc}>
              Pequenos ajustes na forma de praticar valem mais do que horas sem
              foco. Siga esses seis hábitos no seu ritmo durante a semana.
            </p>
          </div>

          <ol className={styles.passos}>
            {STUDY_ROUTINES.map((tip, idx) => {
              const Icon = tip.icon;
              return (
                <li
                  key={tip.number}
                  className={styles.passo}
                  style={{ "--d": `${idx * 140}ms` } as React.CSSProperties}
                >
                  <span className={styles.icone} aria-hidden="true">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className={styles.num}>{tip.number}</span>
                  <h3 className={styles.titulo}>{tip.title}</h3>
                  <p className={styles.texto}>{tip.body}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
