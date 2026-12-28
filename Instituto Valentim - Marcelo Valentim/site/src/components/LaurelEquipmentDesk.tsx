"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import styles from "./LaurelEquipmentDesk.module.css";

export interface EquipmentGuideItem {
  id: string;
  tag: string;
  title: string;
  summary: string;
  tip: string;
  image: string;
  imageAlt: string;
  handNote: string;
}

const EQUIPMENT_GUIDES: EquipmentGuideItem[] = [
  {
    id: "teclas",
    tag: "Teclas",
    title: "Teclado sensitivo ou piano digital",
    summary:
      "Para começar com o pé direito, dê preferência a modelos com teclas sensitivas ao toque (que respondem à força dos dedos) e ao menos 61 teclas. Assim você já desenvolve dinâmica desde as primeiras músicas.",
    tip: "Evite comprar modelos de brinquedo sem sensibilidade; se ainda estiver na dúvida, fale com o professor antes.",
    image: "/fotos/materiais/guia-teclas.jpg",
    imageAlt: "Ilustração de teclado musical para estudos",
    handNote: "dinâmica desde o início",
  },
  {
    id: "cordas",
    tag: "Cordas",
    title: "Violão confortável para suas mãos",
    summary:
      "Cordas de nylon costumam ser mais macias para iniciantes e crianças; aço traz mais brilho para pop e rock. O mais importante é a altura das cordas (ação baixa) para não machucar os dedos na pestana.",
    tip: "Um apoio de pé ou correia ajuda a manter a coluna relaxada durante a prática.",
    image: "/fotos/materiais/guia-cordas.jpg",
    imageAlt: "Ilustração de escolha de instrumento musical",
    handNote: "conforto e ação baixa",
  },
  {
    id: "sopros",
    tag: "Sopros",
    title: "Flauta doce: germânica ou barroca?",
    summary:
      "Ambas são excelentes para iniciar leitura e sopro. A germânica tem digitação um pouco mais direta no início; a barroca tem afinação mais estável para escalas e repertório avançado.",
    tip: "Modelos em resina ABS de boa marca afinam melhor e duram anos.",
    image: "/fotos/timeline-08-especializacoes.jpg",
    imageAlt: "Ilustração pedagógica com flauta doce e instrumentos",
    handNote: "sopro e afinação",
  },
  {
    id: "estudio",
    tag: "Estúdio em casa",
    title: "Suporte, banqueta e fones",
    summary:
      "Um suporte firme na altura correta dos cotovelos e uma cadeira estável evitam tensão nos ombros. Fones confortáveis permitem estudar em qualquer horário sem incomodar a casa.",
    tip: "Para aulas online, um suporte simples de celular libera as duas mãos e melhora o ângulo da câmera.",
    image: "/fotos/materiais/guia-estudio.jpg",
    imageAlt: "Ilustração de ambiente de estudo musical em casa",
    handNote: "postura e foco",
  },
];

const CURVA = "cubic-bezier(0.22, 0.8, 0.24, 1)";
const SAIDA = "cubic-bezier(0.5, 0, 0.75, 0.4)";

export function LaurelEquipmentDesk() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [leavingIndex, setLeavingIndex] = useState<number | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const markerRef = useRef<HTMLSpanElement | null>(null);
  const pairRefs = useRef<Array<HTMLDivElement | null>>([]);
  const textRef = useRef<HTMLDivElement | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number; id: number | null }>({
    x: 0,
    y: 0,
    id: null,
  });

  const activeItem = EQUIPMENT_GUIDES[activeIndex];

  const syncMarker = (index: number) => {
    const btn = tabRefs.current[index];
    const marker = markerRef.current;
    if (!btn || !marker) return;
    marker.style.width = `${btn.offsetWidth}px`;
    marker.style.height = `${btn.offsetHeight}px`;
    marker.style.transform = `translate3d(${btn.offsetLeft}px, ${btn.offsetTop - 5}px, 0)`;
  };

  useEffect(() => {
    syncMarker(activeIndex);
    const onResize = () => syncMarker(activeIndex);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeIndex]);

  const selectTab = (nextIndex: number) => {
    const bounded = Math.max(0, Math.min(EQUIPMENT_GUIDES.length - 1, nextIndex));
    if (bounded === activeIndex) return;

    const dir = bounded > activeIndex ? 1 : -1;
    const prevIndex = activeIndex;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    setLeavingIndex(prevIndex);
    setActiveIndex(bounded);

    if (reduced) {
      setLeavingIndex(null);
      return;
    }

    const outEl = pairRefs.current[prevIndex];
    const inEl = pairRefs.current[bounded];

    if (outEl) {
      const cards = Array.from(outEl.querySelectorAll<HTMLElement>("[data-card]"));
      const ordered = [...cards].reverse();
      let lastAnim: Animation | null = null;
      ordered.forEach((card, k) => {
        card.getAnimations().forEach((a) => a.cancel());
        lastAnim = card.animate(
          [
            { translate: "0 0", rotate: "0deg", opacity: 1 },
            {
              translate: `${dir * -85}px 32px`,
              rotate: `${dir * -7}deg`,
              opacity: 0,
            },
          ],
          { duration: 360, delay: k * 70, easing: SAIDA, fill: "forwards" }
        );
      });
      if (lastAnim) {
        (lastAnim as Animation).onfinish = () => {
          setLeavingIndex((cur) => (cur === prevIndex ? null : cur));
          ordered.forEach((card) => card.getAnimations().forEach((a) => a.cancel()));
        };
      }
    }

    if (inEl) {
      const cards = Array.from(inEl.querySelectorAll<HTMLElement>("[data-card]"));
      cards.forEach((card, k) => {
        card.getAnimations().forEach((a) => a.cancel());
        card.animate(
          [
            {
              translate: `${dir * 68}px -42px`,
              rotate: `${dir * 6}deg`,
              scale: 1.04,
              opacity: 0,
            },
            { opacity: 1, offset: 0.45 },
            { translate: "0 0", rotate: "0deg", scale: 1, opacity: 1 },
          ],
          { duration: 600, delay: 130 + k * 110, easing: CURVA, fill: "backwards" }
        );
      });
    }

    if (textRef.current) {
      textRef.current.getAnimations().forEach((a) => a.cancel());
      textRef.current.animate(
        [
          { opacity: 0, translate: "0 8px" },
          { opacity: 1, translate: "0 0" },
        ],
        { duration: 380, easing: CURVA }
      );
    }
  };

  return (
    <div className={styles.deskSection}>
      {/* Mesa de estudos Laurel com par de fichas inclinadas */}
      <div
        className={styles.mesa}
        onPointerDown={(e) => {
          if (e.pointerType !== "touch") return;
          swipeStartRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        }}
        onPointerUp={(e) => {
          if (swipeStartRef.current.id !== e.pointerId) return;
          const dx = e.clientX - swipeStartRef.current.x;
          const dy = e.clientY - swipeStartRef.current.y;
          swipeStartRef.current.id = null;
          if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            selectTab(activeIndex + (dx < 0 ? 1 : -1));
          }
        }}
        onPointerCancel={() => {
          swipeStartRef.current.id = null;
        }}
      >
        <div className={styles.pares}>
          {EQUIPMENT_GUIDES.map((item, idx) => {
            const isActive = idx === activeIndex;
            const isLeaving = idx === leavingIndex;
            const visible = isActive || isLeaving;

            return (
              <div
                key={item.id}
                ref={(el) => {
                  pairRefs.current[idx] = el;
                }}
                hidden={!visible}
                className={`${styles.par} ${isActive ? styles.isAtivo : ""}`}
                style={{ zIndex: isActive ? 2 : 1 }}
              >
                {/* Carta da esquerda: ilustração editorial + paleta */}
                <figure
                  data-card
                  className={`${styles.impressa} ${styles.esboco}`}
                >
                  <div className={styles.impressaMedia}>
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      className={styles.impressaImg}
                      loading="lazy"
                    />
                  </div>
                  <figcaption className={styles.impressaCaption}>
                    <span className={styles.impressaMao}>{item.handNote}</span>
                    <span className={styles.impressaCores} aria-hidden="true">
                      <i style={{ "--c": "var(--marca)" } as React.CSSProperties} />
                      <i style={{ "--c": "var(--destaque)" } as React.CSSProperties} />
                      <i style={{ "--c": "var(--acento-2)" } as React.CSSProperties} />
                    </span>
                  </figcaption>
                </figure>

                {/* Carta da direita: Dica do Marcelo em destaque */}
                <figure
                  data-card
                  className={`${styles.impressa} ${styles.pronta}`}
                >
                  <div className={styles.impressaNoteCard}>
                    <div>
                      <span className="inline-block rounded-full bg-[var(--marca)]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--marca)]">
                        {item.tag}
                      </span>
                      <h3 className="mt-3 font-display text-2xl leading-snug text-[var(--tinta)]">
                        {item.title}
                      </h3>
                    </div>

                    <div className="mt-4 rounded-xl border border-[var(--borda-clara)] bg-[var(--creme)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--tinta)]">
                      <strong className="text-[var(--marca)]">
                        Dica do Marcelo:
                      </strong>{" "}
                      {item.tip}
                    </div>
                  </div>
                  <figcaption className={styles.impressaCaption}>
                    <span className={styles.impressaMao}>antes de comprar</span>
                    <Link
                      href="/assessoria"
                      aria-label={`Ver Assessoria de ${item.title}`}
                      className={styles.impressaSeta}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </figcaption>
                </figure>
              </div>
            );
          })}
        </div>

        {/* Lápis ilustrado sobre a mesa (assinatura Laurel) */}
        <svg className={styles.lapis} viewBox="0 0 320 24" aria-hidden="true">
          <defs>
            <radialGradient id="ivem-lapis-sombra" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#1d231b" stopOpacity="0.24" />
              <stop offset="1" stopColor="#1d231b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="164" cy="17" rx="160" ry="6.5" fill="url(#ivem-lapis-sombra)" />
          <path d="M22 1.5h258v13H22z" fill="#4e6a44" />
          <path d="M22 1.5h258v4.3H22z" fill="#638158" />
          <path d="M22 10.2h258v4.3H22z" fill="#3c5434" />
          <path d="M280 1.5h16v13h-16z" fill="#a98447" />
          <path d="M283 1.5v13M287 1.5v13M291 1.5v13" stroke="#856531" strokeWidth="1" />
          <path d="M296 1.5h18a6.5 6.5 0 0 1 0 13h-18z" fill="#b0663a" />
          <path d="M22 1.5 3.5 7.1v1.8L22 14.5z" fill="#e7c8a0" />
          <path d="M8.8 5.5 1 8l7.8 2.5z" fill="#1d1915" />
        </svg>
      </div>

      {/* Abas em pílula com marcador deslizante */}
      <div className={styles.abasWrap}>
        <div
          className={styles.abas}
          role="tablist"
          aria-label="Categorias do guia de equipamentos"
        >
          <span ref={markerRef} className={styles.abasMarca} aria-hidden="true" />
          {EQUIPMENT_GUIDES.map((item, idx) => (
            <button
              key={item.id}
              id={`laurel-tab-${item.id}`}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-controls={`laurel-panel-${item.id}`}
              onClick={() => selectTab(idx)}
              onKeyDown={(e) => {
                const total = EQUIPMENT_GUIDES.length;
                let nextIdx: number | null = null;
                if (e.key === "ArrowRight") nextIdx = (idx + 1) % total;
                else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + total) % total;
                else if (e.key === "Home") nextIdx = 0;
                else if (e.key === "End") nextIdx = total - 1;
                if (nextIdx !== null) {
                  e.preventDefault();
                  selectTab(nextIdx);
                  tabRefs.current[nextIdx]?.focus();
                }
              }}
              className={styles.aba}
            >
              {item.tag}
            </button>
          ))}
        </div>
      </div>

      {/* Texto explicativo da categoria selecionada */}
      <div
        id={`laurel-panel-${activeItem.id}`}
        ref={textRef}
        className={styles.textoPainel}
        role="tabpanel"
        aria-labelledby={`laurel-tab-${activeItem.id}`}
      >
        <p className="text-sm leading-relaxed text-[var(--tinta-suave)] sm:text-base">
          {activeItem.summary}
        </p>
        <Link
          href="/assessoria"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--marca)] transition-colors hover:text-[var(--tinta)]"
        >
          <span>Precisa de ajuda para escolher? Ver Assessoria</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
