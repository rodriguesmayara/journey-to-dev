"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  ASSESSORIA_SERVICES,
  SITE_CONFIG,
  getWhatsAppUrl,
} from "@/data/instituto";
import { StampContactForm } from "./StampContactForm";

export function AssessoriaExperience() {
  const [heroIdx, setHeroIdx] = useState(0);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [selectedSubject, setSelectedSubject] = useState<string | undefined>(
    undefined
  );
  const [isMuted, setIsMuted] = useState(false);
  const comoFuncionaRef = useRef<HTMLElement | null>(null);
  const comoFuncionaVideoRef = useRef<HTMLVideoElement | null>(null);

  // Só inicia a reprodução do vídeo quando a seção "Como funciona" entra na tela
  useEffect(() => {
    const section = comoFuncionaRef.current;
    const video = comoFuncionaVideoRef.current;
    if (!section || !video) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {
            // Se o navegador bloquear autoplay com som, inicia silenciado mantendo o botão visível
            video.muted = true;
            setIsMuted(true);
            video.play().catch(() => {});
          });
        } else {
          video.pause();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(section);
    return () => io.disconnect();
  }, []);

  const toggleVideoMute = () => {
    const video = comoFuncionaVideoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (video) {
      video.muted = nextMuted;
      if (video.paused) {
        video.play().catch(() => {});
      }
    }
  };

  // Carrossel automático do hero (5,6s, inspirado na Taveira & Sodré)
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setHeroIdx((i) => (i + 1) % ASSESSORIA_SERVICES.length);
    }, 5600);
    return () => window.clearInterval(timer);
  }, []);

  const toggleFlip = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const currentHero = ASSESSORIA_SERVICES[heroIdx];

  const handleSelectForContact = (serviceTitle: string) => {
    setSelectedSubject(serviceTitle);
    window.setTimeout(() => {
      const el = document.getElementById("contato-assessoria");
      el?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <>
      {/* 01 — HERO COM CARROSSEL DE SERVIÇOS + CARTÃO DO PROFESSOR */}
      <section className="relative overflow-hidden bg-[var(--escuro)] text-[var(--creme)] md:flex md:min-h-[82svh] md:items-end">
        {/* Fundo desfocado no celular */}
        <img
          src="/fotos/hero-assessoria.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-110 object-cover object-center opacity-25 blur-2xl md:hidden"
        />
        {/* Imagem nítida em tela cheia no computador */}
        <img
          src="/fotos/hero-assessoria.jpg"
          alt="Professor Marcelo Valentim no estúdio — Assessoria e Mentoria Musical"
          className="absolute inset-0 hidden h-full w-full object-cover object-center opacity-80 md:block"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(20,24,20,0.82) 0%, rgba(20,24,20,0.38) 55%, rgba(20,24,20,0.72) 100%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-24 pt-5 sm:px-8 md:pb-14 md:pt-24">
          {/* Foto inteira sem corte no celular */}
          <div className="mb-5 overflow-hidden rounded-2xl border border-white/15 bg-black/40 shadow-xl md:hidden">
            <img
              src="/fotos/hero-assessoria.jpg"
              alt="Professor Marcelo Valentim no estúdio — Assessoria e Mentoria Musical"
              className="aspect-video w-full object-contain"
            />
          </div>

          <div className="grid items-end gap-5 lg:grid-cols-12 lg:gap-10">
            {/* Esquerda: Rótulo + Título */}
            <div className="lg:col-span-7">
              <p className="text-xs uppercase tracking-[0.26em] text-[var(--destaque)]">
                Assessoria & Mentoria Musical
              </p>
              <h1 className="mt-2 font-display text-3xl leading-[1.04] sm:text-5xl md:mt-3 md:text-6xl">
                Seu próximo passo
                <br />
                na música começa
                <br />
                <span className="text-[var(--creme)]/60">com clareza.</span>
              </h1>
            </div>

            {/* Direita: Frase da vez + passos */}
            <div className="lg:col-span-5">
              <p className="min-h-[3.5rem] text-sm leading-relaxed text-[var(--creme)]/90 sm:text-base md:min-h-[4.5rem] md:text-lg">
                {currentHero.heroPhrase}
              </p>
              <div className="mt-4 flex items-center gap-3 text-xs tracking-[0.2em] text-[var(--creme)]/75">
                <button
                  type="button"
                  onClick={() =>
                    setHeroIdx(
                      (i) =>
                        (i - 1 + ASSESSORIA_SERVICES.length) %
                        ASSESSORIA_SERVICES.length
                    )
                  }
                  aria-label="Serviço anterior"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 hover:bg-white/10"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <span>{currentHero.number}</span>
                <span className="h-px w-12 bg-white/30" />
                <span>0{ASSESSORIA_SERVICES.length}</span>
                <button
                  type="button"
                  onClick={() =>
                    setHeroIdx((i) => (i + 1) % ASSESSORIA_SERVICES.length)
                  }
                  aria-label="Próximo serviço"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 hover:bg-white/10"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Rodapé do hero: Pílulas dos 3 serviços + Cartão de vidro do Marcelo */}
          <div className="mt-6 grid items-center gap-4 border-t border-white/15 pt-5 md:mt-12 md:gap-6 md:pt-7 lg:grid-cols-12">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:gap-2.5 md:overflow-visible md:pb-0 lg:col-span-7">
              {ASSESSORIA_SERVICES.map((svc, idx) => {
                const active = idx === heroIdx;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => setHeroIdx(idx)}
                    className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-medium transition-all sm:min-h-[44px] sm:px-4 sm:text-sm ${
                      active
                        ? "border-[var(--creme)] bg-[var(--creme)] text-[var(--escuro)]"
                        : "border-white/25 bg-white/10 text-[var(--creme)] hover:bg-white/15"
                    }`}
                  >
                    {svc.title}
                  </button>
                );
              })}
            </div>

            {/* Cartão de vidro do responsável */}
            <div className="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 lg:col-span-5">
              <img
                src="/fotos/marcelo-valentim.jpg"
                alt={SITE_CONFIG.teacher}
                className="h-14 w-14 shrink-0 rounded-xl object-cover object-top"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg text-[var(--creme)]">
                  {SITE_CONFIG.teacher}
                </p>
                <p className="text-xs text-[var(--creme)]/75">
                  Orientador responsável · {SITE_CONFIG.yearsExperience} anos de
                  ensino
                </p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full bg-[var(--destaque)] transition-all duration-500"
                    style={{
                      width: `${((heroIdx + 1) / ASSESSORIA_SERVICES.length) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — CARTÕES 3D QUE VIRAM PARA MOSTRAR OS DETALHES NO VERSO */}
      <section className="bg-[var(--vinho)] py-20 text-[var(--creme)] sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-[var(--destaque)]">
                Um apoio musical para o seu momento
              </p>
              <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
                Três frentes,{" "}
                <span className="text-[var(--creme)]/60">
                  atendimento direto.
                </span>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[var(--creme)]/80">
              Clique em qualquer cartão abaixo para virá-lo e conferir os
              detalhes completos no verso.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {ASSESSORIA_SERVICES.map((service) => {
              const isFlipped = !!flippedIds[service.id];
              return (
                <div
                  key={service.id}
                  className="min-h-[470px]"
                  style={{ perspective: "1200px" }}
                >
                  <div
                    className="relative h-full min-h-[470px] w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: isFlipped
                        ? "rotateY(180deg)"
                        : "rotateY(0deg)",
                    }}
                  >
                    {/* FRENTE DO CARD */}
                    <button
                      type="button"
                      onClick={() => toggleFlip(service.id)}
                      aria-expanded={isFlipped}
                      aria-label={`Virar cartão: ${service.title}`}
                      className="group absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-[var(--raio)] border border-[var(--borda-escura)] bg-[var(--escuro)] p-6 text-left transition-colors hover:border-[var(--destaque)]"
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                      }}
                    >
                      <div>
                        <div className="aspect-[16/10] overflow-hidden rounded-xl bg-black/30">
                          <img
                            src={service.image}
                            alt={service.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-5 text-xs uppercase tracking-[0.2em] text-[var(--destaque)]">
                          {service.badge}
                        </p>
                        <h3 className="mt-1.5 font-display text-2xl text-[var(--creme)]">
                          {service.title}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[var(--creme)]/75">
                          {service.subtitle}
                        </p>
                      </div>

                      <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--destaque)]">
                        Virar para detalhes
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </button>

                    {/* VERSO DO CARD */}
                    <div
                      className="absolute inset-0 flex h-full w-full flex-col justify-between overflow-y-auto rounded-[var(--raio)] border border-[var(--destaque)] bg-[var(--papel)] p-6 text-left text-[var(--tinta)] shadow-2xl"
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 border-b border-[var(--borda-clara)] pb-3">
                          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--marca)]">
                            {service.badge}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleFlip(service.id)}
                            aria-label={`Voltar para a frente de ${service.title}`}
                            className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border border-[var(--borda-clara)] bg-[var(--creme)] px-3 py-1 text-xs font-medium text-[var(--tinta)] transition-colors hover:bg-[var(--escuro)] hover:text-[var(--creme)]"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Voltar</span>
                          </button>
                        </div>

                        <h3 className="mt-4 font-display text-2xl leading-tight text-[var(--tinta)]">
                          {service.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[var(--tinta-suave)]">
                          {service.heroPhrase}
                        </p>

                        <ul className="mt-4 space-y-2 text-xs leading-relaxed text-[var(--tinta)]">
                          {service.highlights.map((item) => (
                            <li key={item} className="flex items-start gap-2">
                              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--marca)]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--borda-clara)] pt-4">
                        <button
                          type="button"
                          onClick={() => handleSelectForContact(service.title)}
                          className="pill-btn pill-btn-dark flex-1 justify-center !py-2.5 !px-3 text-xs"
                        >
                          Solicitar este caminho
                        </button>
                        <a
                          href={getWhatsAppUrl(service.whatsappText)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="pill-btn pill-btn-accent !py-2.5 !px-3 text-xs"
                        >
                          <span>WhatsApp</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03 — COMO FUNCIONA COM PAINEL DE VIDRO SOBRE VÍDEO */}
      <section
        ref={comoFuncionaRef}
        className="relative overflow-hidden bg-[var(--papel)] py-20 text-[var(--tinta)] sm:py-24"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--marca)]">
              Como funciona
            </p>
            <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
              Um plano que{" "}
              <span className="text-[var(--tinta)]/55">
                faz sentido para você.
              </span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--tinta-suave)]">
              Sem pacotes fechados nem recomendações genéricas. Você explica sua
              dúvida ou objetivo, e saímos da conversa com próximos passos
              claros.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleSelectForContact("Escolha de instrumento")}
                className="pill-btn pill-btn-dark"
              >
                Solicitar assessoria
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Vídeo sangrando com painel de vidro escuro por cima */}
          <div className="relative lg:col-span-7">
            <div className="relative overflow-hidden rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--escuro)]">
              <video
                ref={comoFuncionaVideoRef}
                src="/fotos/assessoria-como-funciona.mp4"
                poster="/fotos/estudio/04-capa.webp"
                muted={isMuted}
                loop
                playsInline
                preload="metadata"
                aria-label="Professor Marcelo tocando e cantando na seção Como funciona"
                className="aspect-[16/10] w-full object-cover opacity-90"
              />

              <button
                type="button"
                onClick={toggleVideoMute}
                aria-label={isMuted ? "Ativar som do vídeo" : "Silenciar vídeo"}
                aria-pressed={isMuted}
                className="absolute right-3 top-3 z-10 inline-flex h-10 items-center gap-2 rounded-full border border-white/25 bg-black/65 px-3.5 text-xs font-medium text-[var(--creme)] backdrop-blur-sm transition-colors hover:bg-black/85"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4 text-[var(--destaque)]" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[var(--destaque)]" />
                )}
                <span>{isMuted ? "Ativar som" : "Som ativo"}</span>
              </button>
            </div>

            <div className="mt-4 grid gap-4 rounded-[var(--raio)] border border-[var(--borda-escura)] bg-[var(--escuro)]/95 p-6 text-[var(--creme)] shadow-xl sm:grid-cols-3 md:-mt-14 md:mx-4 md:relative md:z-10">
              <div>
                <p className="font-display text-2xl text-[var(--destaque)]">
                  01
                </p>
                <p className="mt-1 text-sm font-medium">Conte o que busca</p>
                <p className="mt-1 text-xs text-[var(--creme)]/75">
                  Dúvida de compra, estagnação ou reforço escolar.
                </p>
              </div>
              <div>
                <p className="font-display text-2xl text-[var(--destaque)]">
                  02
                </p>
                <p className="mt-1 text-sm font-medium">Mapeamos seu momento</p>
                <p className="mt-1 text-xs text-[var(--creme)]/75">
                  Avaliação prática e realista da sua rotina.
                </p>
              </div>
              <div>
                <p className="font-display text-2xl text-[var(--destaque)]">
                  03
                </p>
                <p className="mt-1 text-sm font-medium">Próximos passos</p>
                <p className="mt-1 text-xs text-[var(--creme)]/75">
                  Roteiro objetivo ou indicação exata do instrumento.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 — CONTATO COM ASSUNTO AUTOMÁTICO */}
      <section
        id="contato-assessoria"
        className="border-t border-[var(--borda-clara)] bg-[var(--papel-suave)] py-20 text-[var(--tinta)] sm:py-24"
      >
        <div className="mx-auto grid max-w-6xl items-start gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--marca)]">
              Vamos descobrir juntos?
            </p>
            <h2 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
              Conte o seu caso.{" "}
              <span className="text-[var(--tinta)]/55">A gente explica.</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[var(--tinta-suave)]">
              Selecione uma frente acima ou preencha ao lado para conversar
              diretamente com o professor {SITE_CONFIG.teacher}.
            </p>
          </div>

          <div className="lg:col-span-7">
            <StampContactForm
              selectedSubject={selectedSubject}
              onClearSubject={() => setSelectedSubject(undefined)}
            />
          </div>
        </div>
      </section>
    </>
  );
}
