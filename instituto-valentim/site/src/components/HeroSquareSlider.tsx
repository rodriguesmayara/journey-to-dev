"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";
import { HERO_SLIDES, SITE_CONFIG } from "@/data/instituto";

// O arquivo hero-video.mp4 já contém 3 passagens em ping-pong contínuo (ida + volta + ida = 24s sem emendas)
const VIDEO_REPEAT_COUNT = 1;

export function HeroSquareSlider() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(0);
  const [colorPhase, setColorPhase] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [useWebpFallback, setUseWebpFallback] = useState(false);
  const [webpRunId, setWebpRunId] = useState(0);
  const [waitingInteraction, setWaitingInteraction] = useState(false);
  const nextImgWrapRef = useRef<HTMLDivElement | null>(null);
  const nextImgRef = useRef<HTMLImageElement | null>(null);
  const prevImgRef = useRef<HTMLImageElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playCountRef = useRef(0);
  const initialTimersRef = useRef<{ color?: number; video?: number; webp?: number }>({});

  const startWebpFallback = React.useCallback(() => {
    if (initialTimersRef.current.webp) {
      window.clearTimeout(initialTimersRef.current.webp);
    }
    // Mantém P&B até o WebP animado terminar de carregar no onLoad
    setUseWebpFallback(true);
    setWebpRunId((n) => n + 1);
  }, []);

  const handleWebpLoaded = React.useCallback(() => {
    setColorPhase(true);
    setShowVideo(true);
    if (initialTimersRef.current.webp) {
      window.clearTimeout(initialTimersRef.current.webp);
    }
    initialTimersRef.current.webp = window.setTimeout(() => {
      setShowVideo(false);
      setColorPhase(false);
      setUseWebpFallback(false);
      setWaitingInteraction(true);
    }, 24000);
  }, []);

  const playHeroVideo = React.useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      startWebpFallback();
      return;
    }
    video.defaultMuted = true;
    video.muted = true;
    video.currentTime = 0;
    const promise = video.play();
    if (promise !== undefined) {
      promise
        .then(() => {
          setUseWebpFallback(false);
          setColorPhase(true);
          setShowVideo(true);
        })
        .catch(() => {
          // iOS Safari / modo economia bloqueou autoplay do <video>: exibe WebP animado em <img> automaticamente
          startWebpFallback();
        });
    } else {
      setUseWebpFallback(false);
      setColorPhase(true);
      setShowVideo(true);
    }
  }, [startWebpFallback]);

  const startColorAndVideo = React.useCallback(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    if (initialTimersRef.current.color) {
      window.clearTimeout(initialTimersRef.current.color);
    }
    if (initialTimersRef.current.video) {
      window.clearTimeout(initialTimersRef.current.video);
    }
    if (initialTimersRef.current.webp) {
      window.clearTimeout(initialTimersRef.current.webp);
    }

    setWaitingInteraction(false);
    playCountRef.current = 0;
    playHeroVideo();
  }, [playHeroVideo]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const timers = initialTimersRef.current;
    timers.video = window.setTimeout(() => {
      playCountRef.current = 0;
      playHeroVideo();
    }, 1200);

    return () => {
      if (timers.color) {
        window.clearTimeout(timers.color);
      }
      if (timers.video) {
        window.clearTimeout(timers.video);
      }
      if (timers.webp) {
        window.clearTimeout(timers.webp);
      }
    };
  }, [playHeroVideo]);

  const handleVideoEnded = () => {
    playCountRef.current += 1;
    if (playCountRef.current < VIDEO_REPEAT_COUNT) {
      const video = videoRef.current;
      if (video) {
        video.currentTime = 0;
        video.play().catch(() => {});
      }
      return;
    }

    // Após 3 repetições, pausa e volta para a imagem em preto e branco
    setShowVideo(false);
    setColorPhase(false);
    setWaitingInteraction(true);
  };

  const handleHeroInteraction = React.useCallback(() => {
    const isPaused = videoRef.current?.paused ?? true;
    if (showVideo && !isPaused) return;
    if (!waitingInteraction && colorPhase && !isPaused) return;
    startColorAndVideo();
  }, [showVideo, waitingInteraction, colorPhase, startColorAndVideo]);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.85) {
        handleHeroInteraction();
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [handleHeroInteraction]);

  useEffect(() => {
    if (HERO_SLIDES.length <= 1) return;

    const interval = window.setInterval(() => {
      setActiveIdx((current) => {
        const next = (current + 1) % HERO_SLIDES.length;
        setPrevIdx(current);
        return next;
      });
    }, 4400);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (HERO_SLIDES.length <= 1 || activeIdx === prevIdx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const wrap = nextImgWrapRef.current;
    const nextImg = nextImgRef.current;
    const prevImg = prevImgRef.current;
    if (!wrap || !nextImg) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrap,
        { clipPath: "inset(42% 42% 42% 42% round 18px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          duration: 1.15,
          ease: "power3.inOut",
        }
      );
      gsap.fromTo(
        nextImg,
        { scale: 1.36 },
        { scale: 1, duration: 1.15, ease: "power3.out" }
      );
      if (prevImg) {
        gsap.fromTo(
          prevImg,
          { scale: 1 },
          { scale: 1.06, duration: 1.15, ease: "power2.inOut" }
        );
      }
    });

    return () => ctx.revert();
  }, [activeIdx, prevIdx]);

  const currentSlide = HERO_SLIDES[activeIdx];
  const previousSlide = HERO_SLIDES[prevIdx];

  return (
    <section
      id="topo"
      onMouseEnter={handleHeroInteraction}
      onPointerMove={handleHeroInteraction}
      onPointerDown={handleHeroInteraction}
      onTouchStart={handleHeroInteraction}
      onTouchMove={handleHeroInteraction}
      className="group relative flex min-h-[86svh] flex-col overflow-hidden bg-[var(--escuro)] text-[var(--creme)] md:min-h-[88svh] md:flex-row md:items-end"
    >
      <style>{`
        @keyframes heroNoteRise {
          0% {
            transform: translateY(26px) translateX(-4px) rotate(-8deg) scale(0.9);
            opacity: 0;
          }
          20% {
            opacity: 0.48;
          }
          80% {
            opacity: 0.36;
          }
          100% {
            transform: translateY(-42px) translateX(6px) rotate(8deg) scale(1.06);
            opacity: 0;
          }
        }
        .hero-mobile-mask {
          -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%);
          mask-image: linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%);
        }
        @media (min-width: 768px) {
          .hero-mobile-mask {
            -webkit-mask-image: none;
            mask-image: none;
          }
        }
        .hero-note-float {
          animation: heroNoteRise 4.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-note-float {
            animation: none;
            opacity: 0.22;
          }
        }
      `}</style>
      {HERO_SLIDES.length > 1 && (
        <div className="absolute inset-0">
          <img
            ref={prevImgRef}
            src={previousSlide.src}
            alt={previousSlide.alt}
            className="h-full w-full object-cover opacity-80 grayscale transition-all duration-700 ease-out group-hover:opacity-100 group-hover:grayscale-0 group-hover:saturate-150 group-hover:contrast-105"
          />
        </div>
      )}

      {/* Foto da Hero (P&B -> 2s colorida -> crossfade para vídeo HD) */}
      <div ref={nextImgWrapRef} className="absolute inset-0 -translate-y-4 md:translate-y-0">
        {/* Fundo ambiente para preencher telas verticais sem cortar o palco */}
        <img
          src={currentSlide.src}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full scale-110 object-cover blur-2xl transition-all duration-1000 ease-out md:hidden ${
            colorPhase || showVideo
              ? "opacity-55 grayscale-0 saturate-150"
              : "opacity-45 grayscale"
          }`}
        />
        <img
          ref={nextImgRef}
          src={currentSlide.src}
          alt={currentSlide.alt}
          className="hero-mobile-mask relative h-full w-full object-contain object-center opacity-85 grayscale transition-all duration-700 ease-out md:object-cover"
        />
        <video
          ref={videoRef}
          src="/fotos/hero-video.mp4"
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onPlaying={() => {
            setUseWebpFallback(false);
            setColorPhase(true);
            setShowVideo(true);
          }}
          onEnded={handleVideoEnded}
          className={`hero-mobile-mask absolute inset-0 h-full w-full object-contain object-center brightness-110 saturate-135 contrast-105 transition-opacity duration-1000 ease-out md:object-cover md:brightness-100 md:saturate-125 ${
            showVideo && !useWebpFallback ? "opacity-100" : "opacity-0"
          }`}
        />
        {useWebpFallback && (
          <img
            key={webpRunId}
            src="/fotos/hero-anim.webp"
            alt="Palco do Instituto Valentim em movimento"
            aria-hidden="true"
            onLoad={handleWebpLoaded}
            className={`hero-mobile-mask absolute inset-0 h-full w-full object-contain object-center brightness-110 saturate-135 contrast-105 transition-opacity duration-1000 ease-out md:object-cover md:brightness-100 md:saturate-125 ${
              showVideo ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </div>

      {/* Notas musicais subindo suavemente apenas nas faixas superior e inferior (fora do vídeo e do menu) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-[5] h-[27%] overflow-hidden transition-opacity duration-1000 md:hidden ${
          colorPhase || showVideo ? "opacity-100" : "opacity-55"
        }`}
      >
        <span
          className="hero-note-float absolute bottom-3 left-[10%] text-xl text-[var(--fogo-amarelo)]"
          style={{ animationDelay: "0s" }}
        >
          ♪
        </span>
        <span
          className="hero-note-float absolute bottom-4 right-[12%] text-2xl text-[var(--destaque)]"
          style={{ animationDelay: "1.3s" }}
        >
          ♫
        </span>
        <span
          className="hero-note-float absolute bottom-6 left-[72%] text-lg text-[var(--creme)]"
          style={{ animationDelay: "2.5s" }}
        >
          ♩
        </span>
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[24%] overflow-hidden transition-opacity duration-1000 md:hidden ${
          colorPhase || showVideo ? "opacity-100" : "opacity-55"
        }`}
      >
        <span
          className="hero-note-float absolute bottom-12 left-[14%] text-2xl text-[var(--destaque)]"
          style={{ animationDelay: "0.7s" }}
        >
          ♫
        </span>
        <span
          className="hero-note-float absolute bottom-10 right-[16%] text-xl text-[var(--fogo-amarelo)]"
          style={{ animationDelay: "2.1s" }}
        >
          ♪
        </span>
        <span
          className="hero-note-float absolute bottom-8 left-[48%] text-lg text-[var(--creme)]"
          style={{ animationDelay: "3.2s" }}
        >
          ♩
        </span>
      </div>

      {/* Gradiente editorial para legibilidade (suaviza bem no vídeo para manter brilho no celular e desktop) */}
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
          colorPhase || showVideo
            ? "opacity-25 md:opacity-35"
            : `opacity-90 ${!waitingInteraction ? "group-hover:opacity-75" : ""}`
        }`}
        style={{
          background:
            "linear-gradient(180deg, rgba(16,19,15,0.4) 0%, rgba(16,19,15,0.58) 45%, rgba(16,19,15,0.95) 100%)",
        }}
      />

      {/* Lombada vertical do disco à direita */}
      <div
        className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 select-none text-[11px] uppercase tracking-[0.26em] text-[var(--creme)]/75 md:block"
        style={{ writingMode: "vertical-rl" }}
      >
        {currentSlide.spine}
      </div>

      {/* Conteúdo principal do Hero: no celular, título em cima e botões embaixo; no desktop, título e texto somem no vídeo para liberar o palco */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-between px-5 pb-20 pt-6 sm:px-8 md:block md:flex-initial md:pb-5 md:pt-28">
        <div
          className={`text-center transition-opacity duration-700 ease-out md:text-left ${
            colorPhase || showVideo
              ? "md:pointer-events-none md:opacity-0"
              : "md:opacity-100"
          }`}
        >
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/50 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--creme)] sm:mb-4 sm:text-xs sm:tracking-[0.2em]">
            <span className="h-2 w-2 rounded-full bg-[var(--fogo-amarelo)]" />
            <span>
              {SITE_CONFIG.yearsExperience} anos de ensino musical · Online e Santo André
            </span>
          </p>

          <h1 className="whitespace-nowrap font-display text-[clamp(1.35rem,6.6vw,4.5rem)] leading-[1.04] text-[var(--creme)]">
            A música tem o seu jeito.
          </h1>

          {/* No celular fica logo abaixo do título, sem cobrir a foto/vídeo; no desktop mantém o cartão que some no vídeo */}
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[var(--creme)]/85 md:hidden">
            Aulas individuais no seu ritmo, para descobrir e tocar com confiança.
          </p>
        </div>

        <p
          className={`mt-5 hidden max-w-xl rounded-2xl border border-white/12 bg-black/55 px-4 py-3 text-base leading-relaxed text-[var(--creme)] backdrop-blur-sm transition-opacity duration-700 ease-out sm:text-lg md:block ${
            colorPhase || showVideo
              ? "pointer-events-none opacity-0"
              : "opacity-100"
          }`}
        >
          Aulas de música para descobrir, aprender e tocar com confiança — em um
          caminho individual, construído em torno de você.
        </p>

        <div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3 md:mt-8">
            <Link
              href="/contato"
              className="pill-btn pill-btn-accent min-h-[44px] justify-center px-3 py-2.5 text-center text-xs sm:px-6 sm:py-3.5 sm:text-sm"
            >
              <span>
                Agendar aula{" "}
                <span className="hidden sm:inline">demonstrativa</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            </Link>
            <Link
              href="/cursos"
              className="pill-btn pill-btn-dark min-h-[44px] justify-center px-3 py-2 text-center text-[11px] leading-tight sm:px-6 sm:py-3.5 sm:text-sm"
            >
              <span>Qual instrumento você quer tocar?</span>
            </Link>
          </div>

          {/* Nota de rodapé do hero */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pl-14 pt-2.5 text-left text-xs text-[var(--creme)]/75 md:mt-4 md:pl-0 md:pt-3">
            <span>* Aula demonstrativa gratuita</span>
            {HERO_SLIDES.length > 1 && (
              <div className="flex items-center gap-2">
                {HERO_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.src}
                    type="button"
                    aria-label={`Mostrar foto ${idx + 1}`}
                    onClick={() => {
                      setPrevIdx(activeIdx);
                      setActiveIdx(idx);
                    }}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeIdx
                        ? "w-7 bg-[var(--destaque)]"
                        : "w-2 bg-white/35 hover:bg-white/60"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
