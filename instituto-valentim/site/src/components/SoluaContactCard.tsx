"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Mail } from "lucide-react";
import { COURSES, SITE_CONFIG, getWhatsAppUrl } from "@/data/instituto";
import { InstagramIcon, WhatsAppIcon } from "@/components/SocialIcons";
import styles from "./SoluaContactCard.module.css";

const INSTRUMENT_OPTIONS = [
  "Ainda não sei — quero orientação",
  ...COURSES.map((c) => c.name),
  "Assessoria de Escolha de Instrumento",
];

const FORMAT_OPTIONS = ["Online ao vivo", "Presencial · Santo André"] as const;
const PERIOD_OPTIONS = ["Manhã", "Tarde", "Noite"] as const;

function formatPhone(raw: string): string {
  const d = raw.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function SoluaContactCard() {
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [instrumento, setInstrumento] = useState(INSTRUMENT_OPTIONS[0]);
  const [formato, setFormato] = useState<(typeof FORMAT_OPTIONS)[number]>(
    "Online ao vivo"
  );
  const [periodo, setPeriodo] = useState<(typeof PERIOD_OPTIONS)[number]>("Noite");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [errors, setErrors] = useState<{ nome?: string; whatsapp?: string }>({});
  const [sent, setSent] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDropdownOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const buildWhatsAppMessage = () =>
    `Olá, Marcelo! Sou ${nome.trim()}. Gostaria de agendar uma conversa / aula demonstrativa gratuita (${instrumento} · ${formato} · período da ${periodo.toLowerCase()}). Meu WhatsApp: ${whatsapp}.`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { nome?: string; whatsapp?: string } = {};
    if (nome.trim().length < 2) nextErrors.nome = "Conte como podemos te chamar";
    if (whatsapp.replace(/\D/g, "").length < 10) {
      nextErrors.whatsapp = "Informe seu WhatsApp com DDD";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    window.open(getWhatsAppUrl(buildWhatsAppMessage()), "_blank", "noopener,noreferrer");
    setSent(true);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        {/* Coluna esquerda: foto do atendimento + canais diretos */}
        <div className={styles.esq}>
          <div>
            <div className={styles.fotoWrap}>
              <img
                src="/fotos/contato-atendimento.jpg"
                alt="Professor Marcelo Valentim acolhendo alunos no estúdio do Instituto Valentim"
                className={styles.foto}
              />
            </div>

            <p className="mt-5 text-[11px] uppercase tracking-[0.22em] text-[var(--destaque)]">
              Atendimento acolhedor
            </p>
            <h2 className="mt-2 font-display text-2xl leading-snug text-[var(--creme)] sm:text-3xl">
              Agende sua conversa inicial ou aula demonstrativa.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--creme)]/80">
              Preencha ao lado ou fale diretamente com o professor{" "}
              {SITE_CONFIG.teacher}. O retorno acontece pelo WhatsApp para
              combinar o melhor horário na sua semana.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-white/15 pt-5">
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-btn pill-btn-accent justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <WhatsAppIcon className="h-4 w-4" />
                <span>Chamar no WhatsApp</span>
              </span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-btn pill-btn-dark justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <InstagramIcon className="h-4 w-4" />
                <span>Instagram · {SITE_CONFIG.instagramHandle}</span>
              </span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="pill-btn pill-btn-dark justify-between"
            >
              <span className="inline-flex items-center gap-2">
                <Mail className="h-4 w-4 text-[var(--destaque)]" />
                <span>{SITE_CONFIG.email}</span>
              </span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Coluna direita: formulário estilo Solua */}
        <div className={styles.dir}>
          {sent ? (
            <div className="flex h-full flex-col items-start justify-center py-8">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--marca)] text-[var(--creme)]">
                <Check className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-3xl text-[var(--tinta)]">
                Recebido, {nome.trim()}!
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--tinta-suave)]">
                Sua mensagem para <strong>{instrumento}</strong> ({formato},
                período da {periodo.toLowerCase()}) foi preparada para o WhatsApp do
                professor {SITE_CONFIG.teacher}. Se a janela não abriu automaticamente,
                use o botão abaixo.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={getWhatsAppUrl(buildWhatsAppMessage())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill-btn pill-btn-accent min-h-[44px]"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span>Abrir no WhatsApp</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="pill-btn pill-btn-dark min-h-[44px]"
                >
                  Enviar outro horário
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--marca)]">
                  Formulário rápido
                </p>
                <h3 className="mt-1 font-display text-2xl text-[var(--tinta)]">
                  Conte como prefere começar
                </h3>
              </div>

              <label
                className={`${styles.campo} ${nome ? styles.preenchido : ""}`}
              >
                <span className={styles.rotulo}>Seu nome</span>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => {
                    setNome(e.target.value);
                    if (errors.nome) setErrors((er) => ({ ...er, nome: undefined }));
                  }}
                  autoComplete="name"
                  aria-invalid={Boolean(errors.nome)}
                  aria-describedby={errors.nome ? "solua-erro-nome" : undefined}
                  className={styles.entrada}
                />
                {errors.nome && (
                  <span id="solua-erro-nome" className={styles.erro} role="alert">
                    {errors.nome}
                  </span>
                )}
              </label>

              <label
                className={`${styles.campo} ${whatsapp ? styles.preenchido : ""}`}
              >
                <span className={styles.rotulo}>WhatsApp com DDD</span>
                <input
                  type="tel"
                  inputMode="tel"
                  value={whatsapp}
                  onChange={(e) => {
                    setWhatsapp(formatPhone(e.target.value));
                    if (errors.whatsapp)
                      setErrors((er) => ({ ...er, whatsapp: undefined }));
                  }}
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.whatsapp)}
                  aria-describedby={
                    errors.whatsapp ? "solua-erro-whatsapp" : undefined
                  }
                  className={styles.entrada}
                />
                {errors.whatsapp && (
                  <span id="solua-erro-whatsapp" className={styles.erro} role="alert">
                    {errors.whatsapp}
                  </span>
                )}
              </label>

              {/* Seletor customizado estilo Solua */}
              <div ref={dropdownRef} className={styles.escolhaWrap}>
                <span className={styles.escolhaLabel}>
                  Instrumento ou objetivo
                </span>
                <button
                  type="button"
                  aria-haspopup="listbox"
                  aria-expanded={dropdownOpen}
                  onClick={() => setDropdownOpen((o) => !o)}
                  className={styles.escolhaBtn}
                >
                  <span className="truncate">{instrumento}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      dropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {dropdownOpen && (
                  <ul className={styles.escolhaLista} role="listbox">
                    {INSTRUMENT_OPTIONS.map((opt) => (
                      <li key={opt}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={instrumento === opt}
                          onClick={() => {
                            setInstrumento(opt);
                            setDropdownOpen(false);
                          }}
                          className={`${styles.escolhaOp} ${
                            instrumento === opt ? styles.escolhaOpAtiva : ""
                          }`}
                        >
                          {opt}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Pílulas de formato e melhor turno */}
              <div className="grid gap-4 pt-1 sm:grid-cols-2">
                <div>
                  <span className="mb-2 block text-xs font-semibold text-[var(--marca)]">
                    Formato
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {FORMAT_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={formato === opt}
                        onClick={() => setFormato(opt)}
                        className={`min-h-[44px] cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          formato === opt
                            ? "bg-[var(--escuro)] text-[var(--creme)]"
                            : "border border-[var(--borda-clara)] bg-[var(--papel)] text-[var(--tinta-suave)] hover:text-[var(--tinta)]"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-2 block text-xs font-semibold text-[var(--marca)]">
                    Melhor período
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {PERIOD_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        aria-pressed={periodo === opt}
                        onClick={() => setPeriodo(opt)}
                        className={`min-h-[44px] cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                          periodo === opt
                            ? "bg-[var(--escuro)] text-[var(--creme)]"
                            : "border border-[var(--borda-clara)] bg-[var(--papel)] text-[var(--tinta-suave)] hover:text-[var(--tinta)]"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="pill-btn pill-btn-accent mt-2 min-h-[46px] w-full justify-center"
              >
                <span>Quero agendar conversa</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
