"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  FileText,
  Headphones,
  Music,
  PlayCircle,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import {
  FALLBACK_MATERIAIS,
  INSTRUMENT_DEFAULT_IMAGES,
  INSTRUMENT_FILTERS,
  fetchMateriais,
  sortMateriais,
  type MaterialItem,
} from "@/data/materiais";
import { getWhatsAppUrl } from "@/data/instituto";
import {
  InteractiveSelector,
  type SelectorOption,
} from "@/components/ui/interactive-selector";

function getTipoIcon(tipo: string) {
  const normalized = tipo.trim().toLowerCase();
  if (normalized.includes("áudio") || normalized.includes("audio")) {
    return Headphones;
  }
  if (normalized.includes("vídeo") || normalized.includes("video")) {
    return PlayCircle;
  }
  if (normalized.includes("cifra") || normalized.includes("partitura")) {
    return Music;
  }
  return FileText;
}

function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function getNivelBadgeStyle(nivel: string): string {
  const n = normalizeText(nivel);
  if (n.includes("avancado")) {
    return "border-[var(--acento-2)]/35 bg-[var(--acento-2)]/15 text-[var(--acento-2)]";
  }
  if (n.includes("intermediario")) {
    return "border-[var(--destaque)]/45 bg-[var(--destaque)]/18 text-[var(--tinta)]";
  }
  if (n.includes("iniciante")) {
    return "border-[var(--marca)]/35 bg-[var(--marca)]/15 text-[var(--marca)]";
  }
  return "border-[var(--borda-clara)] bg-[var(--papel)] text-[var(--tinta-suave)]";
}

function getInstrumentImage(instrumento: string): string {
  const n = normalizeText(instrumento);
  if (n.includes("piano")) return INSTRUMENT_DEFAULT_IMAGES.Piano;
  if (n.includes("teclado")) return INSTRUMENT_DEFAULT_IMAGES.Teclado;
  if (n.includes("canto")) return INSTRUMENT_DEFAULT_IMAGES.Canto;
  if (n.includes("violao")) return INSTRUMENT_DEFAULT_IMAGES.Violão;
  if (n.includes("baixo")) return INSTRUMENT_DEFAULT_IMAGES.Baixo;
  if (n.includes("flauta")) return INSTRUMENT_DEFAULT_IMAGES["Flauta Doce"];
  return INSTRUMENT_DEFAULT_IMAGES["Teoria Musical"];
}

export function MateriaisLibrary() {
  const [items, setItems] = useState<MaterialItem[]>(() =>
    sortMateriais(FALLBACK_MATERIAIS)
  );
  const [loading, setLoading] = useState(true);
  const [isFallback, setIsFallback] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [selectedInstrument, setSelectedInstrument] = useState<string>("Todos");
  const [query, setQuery] = useState("");
  const [selectorIdx, setSelectorIdx] = useState(0);
  const [showAllGrid, setShowAllGrid] = useState(false);

  useEffect(() => {
    let active = true;
    fetchMateriais().then((result) => {
      if (!active) return;
      setItems(result.items);
      setIsFallback(result.isFallback);
      setLoadError(result.loadError);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    const normalizedFilter = normalizeText(selectedInstrument);
    const normalizedQuery = normalizeText(query);

    return items.filter((item) => {
      const matchesInstrument =
        normalizedFilter === "todos" ||
        normalizeText(item.instrumento) === normalizedFilter;

      if (!matchesInstrument) return false;
      if (!normalizedQuery) return true;

      const haystack = normalizeText(
        `${item.titulo} ${item.descricao} ${item.instrumento} ${item.tipo} ${item.nivel}`
      );
      return haystack.includes(normalizedQuery);
    });
  }, [items, selectedInstrument, query]);

  // No filtro "Todos" sem busca, exibe 7 cards (1 de cada instrumento); nos demais filtros, todos os correspondentes
  const selectorItems = useMemo(() => {
    if (selectedInstrument === "Todos" && normalizeText(query) === "") {
      const instruments = INSTRUMENT_FILTERS.filter((f) => f !== "Todos");
      const picked: MaterialItem[] = [];
      for (const inst of instruments) {
        const match = filteredItems.find(
          (item) => normalizeText(item.instrumento) === normalizeText(inst)
        );
        if (match) picked.push(match);
      }
      return picked.length > 0 ? picked : filteredItems.slice(0, 7);
    }
    return filteredItems.slice(0, 7);
  }, [filteredItems, selectedInstrument, query]);

  const selectorOptions: SelectorOption[] = useMemo(
    () =>
      selectorItems.map((item) => {
        const TipoIcon = getTipoIcon(item.tipo);
        return {
          title: item.titulo,
          description: `${item.instrumento} · ${item.tipo} · ${item.nivel}`,
          image: getInstrumentImage(item.instrumento),
          icon: <TipoIcon className="h-5 w-5" />,
        };
      }),
    [selectorItems]
  );

  const activeSelectorItem =
    selectorItems[Math.min(selectorIdx, Math.max(0, selectorItems.length - 1))];

  const clearFilters = () => {
    setSelectedInstrument("Todos");
    setQuery("");
    setSelectorIdx(0);
    setShowAllGrid(false);
  };

  return (
    <section
      id="biblioteca"
      className="border-b border-[var(--borda-clara)] bg-[var(--papel)] py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Cabeçalho da biblioteca */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.22em] text-[var(--marca)]">
              Acervo de apoio
            </p>
            <h2 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
              Materiais para estudar no seu ritmo.
            </h2>
          </div>

          {!loading && isFallback && items.length > 0 && (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--borda-clara)] bg-[var(--creme)] px-3.5 py-1.5 text-xs text-[var(--tinta-suave)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--destaque)]" />
              {loadError
                ? "Planilha indisponível no momento — exibindo seleção local"
                : "Exibindo seleção demonstrativa"}
            </span>
          )}
        </div>

        {/* Barra de filtros por instrumento + busca */}
        <div className="mt-8 flex flex-col gap-4 rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--creme)] p-4 sm:p-5">
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filtrar materiais por instrumento"
          >
            {INSTRUMENT_FILTERS.map((instrument) => {
              const active = selectedInstrument === instrument;
              return (
                <button
                  key={instrument}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSelectedInstrument(instrument);
                    setSelectorIdx(0);
                    setShowAllGrid(false);
                  }}
                  className={`min-h-[44px] cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 sm:text-sm ${
                    active
                      ? "bg-[var(--escuro)] text-[var(--creme)] shadow-xs"
                      : "border border-[var(--borda-clara)] bg-[var(--papel)] text-[var(--tinta-suave)] hover:border-[var(--marca)]/45 hover:text-[var(--tinta)]"
                  }`}
                >
                  {instrument}
                </button>
              );
            })}
          </div>

          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--tinta-suave)]"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectorIdx(0);
                setShowAllGrid(false);
              }}
              placeholder="Buscar por título, assunto ou descrição..."
              aria-label="Buscar materiais por título ou descrição"
              className="min-h-[44px] w-full rounded-xl border border-[var(--borda-clara)] bg-[var(--papel)] py-2.5 pl-10 pr-10 text-base text-[var(--tinta)] placeholder:text-[var(--tinta-suave)]/70 focus:border-[var(--marca)] focus:outline-none sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectorIdx(0);
                }}
                aria-label="Limpar busca"
                className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[var(--tinta-suave)] hover:bg-black/5 hover:text-[var(--tinta)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Estado de carregamento */}
        {loading ? (
          <div
            className="mt-8 h-[400px] animate-pulse rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--creme)]"
            aria-busy="true"
            aria-label="Carregando materiais"
          />
        ) : items.length === 0 ? (
          /* Estado quando não há materiais cadastrados na planilha */
          <div className="mt-8 rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--creme)] px-6 py-12 text-center">
            <p className="text-center font-display text-2xl text-[var(--tinta)]">
              Novos materiais em preparação.
            </p>
            <p className="mx-auto mt-2 max-w-md text-center text-sm text-[var(--tinta-suave)]">
              O acervo de apoio do professor Marcelo Valentim está sendo
              atualizado. Em breve você encontrará partituras, cifras e guias
              por aqui.
            </p>
          </div>
        ) : filteredItems.length === 0 ? (
          /* Estado vazio amigável */
          <div className="mt-8 rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--creme)] px-6 py-12 text-center">
            <p className="text-center font-display text-2xl text-[var(--tinta)]">
              Nenhum material encontrado para esse filtro.
            </p>
            <p className="mx-auto mt-2 max-w-md text-center text-sm text-[var(--tinta-suave)]">
              Tente outro instrumento ou limpe a busca para visualizar todo o
              acervo disponível.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="pill-btn pill-btn-dark mt-6 min-h-[44px] cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : !showAllGrid ? (
          /* Interactive Selector (ProfitizeBuild) horizontal para qualquer filtro */
          <div className="mt-8 space-y-5">
            <InteractiveSelector
              options={selectorOptions}
              index={selectorIdx}
              onIndexChange={setSelectorIdx}
              label="Materiais em destaque"
              className="max-w-none"
            />

            {activeSelectorItem && (
              <article className="flex flex-col justify-between gap-4 rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--creme)] p-5 sm:flex-row sm:items-center sm:p-6">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-[var(--marca)]/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--marca)]">
                        {activeSelectorItem.instrumento}
                      </span>
                      <span className="inline-flex items-center rounded-full border border-[var(--borda-clara)] bg-[var(--papel)] px-2.5 py-1 text-[11px] font-medium text-[var(--tinta)]">
                        {activeSelectorItem.tipo}
                      </span>
                      {activeSelectorItem.demonstrativo && (
                        <span className="inline-flex items-center rounded-full bg-[var(--destaque)]/15 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--tinta-suave)]">
                          Demonstrativo
                        </span>
                      )}
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${getNivelBadgeStyle(
                        activeSelectorItem.nivel
                      )}`}
                    >
                      {activeSelectorItem.nivel}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl text-[var(--tinta)]">
                    {activeSelectorItem.titulo}
                  </h3>
                  {activeSelectorItem.descricao && (
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--tinta-suave)]">
                      {activeSelectorItem.descricao}
                    </p>
                  )}
                </div>

                <a
                  href={activeSelectorItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-btn pill-btn-accent min-h-[44px] shrink-0 justify-center text-sm"
                >
                  <span>Acessar material</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </article>
            )}

            {filteredItems.length > selectorItems.length && (
              <div className="flex flex-col items-center gap-2 pt-1 text-center">
                <button
                  type="button"
                  onClick={() => setShowAllGrid(true)}
                  className="pill-btn pill-btn-dark min-h-[44px] cursor-pointer px-6"
                >
                  Ver todos os {filteredItems.length} materiais em lista
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Grade completa quando filtrado por instrumento, busca ou "Ver todos" */
          <>
            <div className="mt-8 grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => {
                const TipoIcon = getTipoIcon(item.tipo);
                const isFeatured = item.destaque === "SIM";

                return (
                  <article
                    key={`${item.instrumento}-${item.titulo}`}
                    className={`flex flex-col justify-between rounded-[var(--raio)] border bg-[var(--creme)] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-6 ${
                      isFeatured
                        ? "border-[var(--destaque)]/55 shadow-xs"
                        : "border-[var(--borda-clara)]"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center rounded-full bg-[var(--marca)]/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--marca)]">
                            {item.instrumento}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--borda-clara)] bg-[var(--papel)] px-2.5 py-1 text-[11px] font-medium text-[var(--tinta)]">
                            <TipoIcon className="h-3 w-3 text-[var(--destaque)]" />
                            {item.tipo}
                          </span>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide ${getNivelBadgeStyle(
                            item.nivel
                          )}`}
                        >
                          {item.nivel}
                        </span>
                      </div>

                      {item.demonstrativo && (
                        <div className="mt-2.5">
                          <span className="inline-flex items-center rounded-full bg-[var(--destaque)]/15 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--tinta-suave)]">
                            Demonstrativo
                          </span>
                        </div>
                      )}

                      <h3 className="mt-4 font-display text-2xl leading-snug text-[var(--tinta)]">
                        {item.titulo}
                      </h3>

                      {item.descricao && (
                        <p className="mt-2.5 text-sm leading-relaxed text-[var(--tinta-suave)]">
                          {item.descricao}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-1 sm:mt-6 sm:pt-2">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="pill-btn pill-btn-accent min-h-[44px] w-full justify-center text-sm sm:w-fit"
                      >
                        <span>Acessar material</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            {showAllGrid && (
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllGrid(false)}
                  className="pill-btn pill-btn-dark min-h-[44px] cursor-pointer px-6"
                >
                  Voltar à galeria compacta
                </button>
              </div>
            )}
          </>
        )}

        {/* CTA discreto ao fim da lista */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--papel-suave)] px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-xl text-[var(--tinta)]">
              Ainda não é aluno do Instituto?
            </p>
            <p className="mt-1 text-sm text-[var(--tinta-suave)]">
              Agende uma aula demonstrativa gratuita e receba orientação
              personalizada para o seu instrumento.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/contato"
              className="pill-btn pill-btn-accent min-h-[44px] text-xs sm:text-sm"
            >
              <span>Agendar aula gratuita</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href={getWhatsAppUrl(
                "Olá, Marcelo! Vi os materiais no site e gostaria de agendar uma aula demonstrativa gratuita."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-btn pill-btn-dark min-h-[44px] text-xs sm:text-sm"
            >
              Falar no WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
