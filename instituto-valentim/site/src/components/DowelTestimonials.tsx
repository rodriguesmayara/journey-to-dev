"use client";

import React, { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { INSTITUTO_TESTIMONIALS } from "@/data/instituto";
import styles from "./DowelTestimonials.module.css";

const CURVA = "cubic-bezier(0.22, 0.8, 0.24, 1)";

export function DowelTestimonials() {
  const total = INSTITUTO_TESTIMONIALS.length;
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [incoming, setIncoming] = useState<number | null>(null);
  const [baseIdx, setBaseIdx] = useState(0);
  const photoRefs = useRef<Array<HTMLImageElement | null>>([]);
  const swipeStart = useRef<number | null>(null);

  const goTo = (nextRaw: number) => {
    const next = ((nextRaw % total) + total) % total;
    if (next === active) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    setPrev(active);
    setActive(next);

    if (reduced) {
      setBaseIdx(next);
      setIncoming(null);
      return;
    }

    const img = photoRefs.current[next];
    setIncoming(next);

    if (img) {
      img.getAnimations().forEach((a) => a.cancel());
      const anim = img.animate(
        [
          { clipPath: "inset(100% 0% 0% 0%)", opacity: 1 },
          { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 },
        ],
        { duration: 920, easing: CURVA, fill: "forwards" }
      );
      anim.onfinish = () => {
        setBaseIdx(next);
        setIncoming((cur) => (cur === next ? null : cur));
        img.getAnimations().forEach((a) => a.cancel());
      };
    }
  };

  const nextIdx = (active + 1) % total;

  return (
    <div
      className={styles.palco}
      role="region"
      aria-label="Depoimentos de alunos"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          e.preventDefault();
          goTo(active + 1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          goTo(active - 1);
        }
      }}
    >
      {/* Foto do aluno em destaque à esquerda (4:5) com revelação vertical estilo Dowel */}
      <div
        className={styles.fotos}
        onTouchStart={(e) => {
          swipeStart.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (swipeStart.current === null) return;
          const dx = e.changedTouches[0].clientX - swipeStart.current;
          swipeStart.current = null;
          if (Math.abs(dx) > 40) {
            goTo(active + (dx < 0 ? 1 : -1));
          }
        }}
      >
        {INSTITUTO_TESTIMONIALS.map((item, i) => {
          const isBase = i === baseIdx;
          const isIncoming = i === incoming;
          return (
            <img
              key={`${item.name}-${item.username}`}
              ref={(el) => {
                photoRefs.current[i] = el;
              }}
              src={item.img}
              alt={`Foto de ${item.name}`}
              loading="lazy"
              decoding="async"
              className={`${styles.foto} ${isBase ? styles.fotoAtiva : ""}`}
              style={{
                zIndex: isIncoming ? 2 : isBase ? 1 : 0,
                opacity: isBase || isIncoming ? 1 : 0,
              }}
            />
          );
        })}
      </div>

      {/* Citação grande no centro */}
      <div className={styles.citacoes}>
        {INSTITUTO_TESTIMONIALS.map((item, i) => {
          const isAtivo = i === active;
          const isSaindo = i === prev && !isAtivo;
          return (
            <figure
              key={`${item.name}-${item.username}`}
              aria-hidden={!isAtivo}
              className={`${styles.depo} ${isAtivo ? styles.depoAtivo : ""} ${
                isSaindo ? styles.depoSaindo : ""
              }`}
            >
              <blockquote className={styles.frase}>
                <span className={styles.aspas} aria-hidden="true">
                  “
                </span>
                {item.body}
              </blockquote>
              <figcaption className={styles.quem}>
                <strong>{item.name}</strong>
                <span className={styles.quemMeta}>
                  {item.username && <span>{item.username}</span>}
                  <span className={styles.cursoBadge}>{item.country}</span>
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>

      {/* Setas em pílula e contador */}
      <div className={styles.controles}>
        <div className={styles.setas}>
          <button
            type="button"
            className={styles.seta}
            onClick={() => goTo(active - 1)}
            aria-label="Depoimento anterior"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={styles.seta}
            onClick={() => goTo(active + 1)}
            aria-label="Próximo depoimento"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <span className={styles.contador}>
          {String(active + 1).padStart(2, "0")} /{" "}
          {String(total).padStart(2, "0")}
        </span>
      </div>

      {/* Miniatura clicável do próximo depoimento à direita */}
      <button
        type="button"
        className={styles.proxima}
        onClick={() => goTo(active + 1)}
        aria-label="Ver o próximo depoimento"
      >
        {INSTITUTO_TESTIMONIALS.map((item, i) => (
          <img
            key={`${item.name}-${item.username}-preview`}
            src={item.img}
            alt=""
            loading="lazy"
            decoding="async"
            className={`${styles.previa} ${
              i === nextIdx ? styles.previaAtiva : ""
            }`}
          />
        ))}
        <span className={styles.proximaLabel}>Próximo</span>
      </button>
    </div>
  );
}
