"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, RotateCcw, X } from "lucide-react";
import { COURSES, getWhatsAppUrl } from "@/data/instituto";
import { WhatsAppIcon } from "@/components/SocialIcons";
import {
  SlideConfirmButton,
  type SlideConfirmButtonHandle,
} from "@/components/ui/slide-confirm-button";

interface StampContactFormProps {
  selectedSubject?: string;
  onClearSubject?: () => void;
}

/**
 * Formulário inspirado na ficha de demo da Chill Records:
 * valida os campos na tentativa de envio, usa o SlideConfirmButton para
 * registrar o pedido com carimbo RECEBIDO e oferece envio direto para o WhatsApp.
 */
export function StampContactForm({
  selectedSubject,
  onClearSubject,
}: StampContactFormProps = {}) {
  const [nome, setNome] = useState("");
  const [contato, setContato] = useState("");
  const [modalidade, setModalidade] = useState("Piano");
  const [formato, setFormato] = useState("Online ao vivo");
  const [mensagem, setMensagem] = useState("");
  const [aceite, setAceite] = useState(false);
  const [tried, setTried] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const slideRef = useRef<SlideConfirmButtonHandle | null>(null);

  useEffect(() => {
    if (selectedSubject) {
      setModalidade(selectedSubject);
    }
  }, [selectedSubject]);

  const errors = {
    nome: nome.trim().length < 2,
    contato: contato.trim().length < 5,
    aceite: !aceite,
  };

  const hasError = errors.nome || errors.contato || errors.aceite;

  const buildWhatsAppMessage = () => {
    const lines = [
      "Olá, Marcelo! Gostaria de agendar minha aula demonstrativa gratuita.",
      `• Nome: ${nome.trim()}`,
      `• Contato: ${contato.trim()}`,
      `• Interesse: ${modalidade}`,
      `• Formato: ${formato}`,
    ];
    if (mensagem.trim()) {
      lines.push(`• Momento / objetivo: ${mensagem.trim()}`);
    }
    return lines.join("\n");
  };

  const whatsappUrl = getWhatsAppUrl(buildWhatsAppMessage());

  const handleSlideConfirm = async () => {
    setTried(true);
    if (hasError) {
      throw new Error("Preencha os campos obrigatórios.");
    }
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    setSubmitted(true);
  };

  const resetForm = () => {
    setSubmitted(false);
    setTried(false);
    setMensagem("");
    slideRef.current?.reset();
  };

  const todayStr = new Date().toLocaleDateString("pt-BR");

  return (
    <div className="relative rounded-[var(--raio)] border border-[var(--borda-clara)] bg-[var(--creme)] p-6 text-[var(--tinta)] shadow-sm sm:p-8">
      {selectedSubject && (
        <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-[var(--marca)]/30 bg-[var(--marca)]/10 px-4 py-2.5 text-sm">
          <span>
            <strong>Assunto:</strong> {selectedSubject}
          </span>
          {onClearSubject && (
            <button
              type="button"
              onClick={onClearSubject}
              aria-label="Remover assunto selecionado"
              className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/10"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {/* Carimbo de RECEBIDO inspirado na Chill */}
      {submitted && (
        <div
          className="pointer-events-none absolute right-6 top-6 z-10 -rotate-12 rounded-lg border-4 border-[var(--fogo-brasa)] px-4 py-2 text-center text-[var(--fogo-brasa)] opacity-90"
          aria-live="polite"
        >
          <p className="font-selos text-xl tracking-widest">RECEBIDO</p>
          <p className="text-[11px] font-semibold tracking-wider">
            {todayStr} · IVEM
          </p>
        </div>
      )}

      <div
        className={`space-y-4 transition-opacity ${
          submitted ? "opacity-75" : "opacity-100"
        }`}
      >
        <div>
          <label htmlFor="nome" className="mb-1.5 block text-sm font-medium">
            Seu nome *
          </label>
          <input
            id="nome"
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            disabled={submitted}
            placeholder="Como gostaria de ser chamado(a)"
            className="w-full rounded-xl border border-[var(--borda-clara)] bg-white/80 px-4 py-3 text-base outline-none focus:border-[var(--marca)]"
          />
          {tried && errors.nome && (
            <p className="mt-1 text-xs text-[var(--fogo-brasa)]">
              Informe seu nome para continuarmos.
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="contato"
              className="mb-1.5 block text-sm font-medium"
            >
              WhatsApp ou e-mail *
            </label>
            <input
              id="contato"
              type="text"
              value={contato}
              onChange={(e) => setContato(e.target.value)}
              disabled={submitted}
              placeholder="(11) 99999-9999"
              className="w-full rounded-xl border border-[var(--borda-clara)] bg-white/80 px-4 py-3 text-base outline-none focus:border-[var(--marca)]"
            />
            {tried && errors.contato && (
              <p className="mt-1 text-xs text-[var(--fogo-brasa)]">
                Informe um WhatsApp ou e-mail válido.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="modalidade"
              className="mb-1.5 block text-sm font-medium"
            >
              Instrumento / Interesse
            </label>
            <select
              id="modalidade"
              value={modalidade}
              onChange={(e) => setModalidade(e.target.value)}
              disabled={submitted}
              className="w-full rounded-xl border border-[var(--borda-clara)] bg-white/80 px-4 py-3 text-base outline-none focus:border-[var(--marca)]"
            >
              {COURSES.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
              <option value="Escolha de instrumento">
                Escolha de instrumento
              </option>
              <option value="Mentoria para progredir">
                Mentoria para progredir
              </option>
              <option value="Apoio nos estudos musicais">
                Apoio nos estudos musicais
              </option>
              {selectedSubject &&
                !COURSES.some((c) => c.name === selectedSubject) &&
                ![
                  "Escolha de instrumento",
                  "Mentoria para progredir",
                  "Apoio nos estudos musicais",
                ].includes(selectedSubject) && (
                  <option value={selectedSubject}>{selectedSubject}</option>
                )}
            </select>
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium">
            Formato preferido
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            {["Online ao vivo", "Presencial (Santo André)"].map((opt) => (
              <button
                key={opt}
                type="button"
                aria-pressed={formato === opt}
                disabled={submitted}
                onClick={() => setFormato(opt)}
                className={`min-h-[44px] rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                  formato === opt
                    ? "border-[var(--escuro)] bg-[var(--escuro)] text-[var(--creme)]"
                    : "border-[var(--borda-clara)] bg-white/60 text-[var(--tinta)]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="mensagem"
            className="mb-1.5 block text-sm font-medium"
          >
            Conte um pouco sobre seu momento
          </label>
          <textarea
            id="mensagem"
            rows={3}
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            disabled={submitted}
            placeholder="Já toca algo ou está começando do zero? Qual seu objetivo?"
            className="w-full rounded-xl border border-[var(--borda-clara)] bg-white/80 px-4 py-3 text-base outline-none focus:border-[var(--marca)]"
          />
        </div>

        <label className="flex cursor-pointer items-start gap-3 pt-1 text-sm">
          <input
            type="checkbox"
            checked={aceite}
            onChange={(e) => setAceite(e.target.checked)}
            disabled={submitted}
            className="mt-1 h-4 w-4 accent-[var(--marca)]"
          />
          <span className="text-[var(--tinta-suave)]">
            Concordo em receber o retorno do Instituto Valentim pelo contato
            informado.
          </span>
        </label>
        {tried && errors.aceite && (
          <p className="text-xs text-[var(--fogo-brasa)]">
            Confirme o aceite acima para enviar.
          </p>
        )}

        {/* Espaço livre em cima para o balão do SlideConfirmButton */}
        <div className="flex justify-center pt-10">
          {!submitted ? (
            <div className="w-full max-w-[360px]">
              <SlideConfirmButton
                ref={slideRef}
                label="Arraste para registrar"
                confirmedLabel="Pedido registrado"
                loadingLabel="Registrando pedido…"
                errorLabel="Preencha os campos *"
                onConfirm={handleSlideConfirm}
                tone="brasa"
              />
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-btn pill-btn-dark"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                <span>Enviar no WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={resetForm}
                className="pill-btn pill-btn-light"
              >
                <RotateCcw className="h-4 w-4" />
                Enviar outra mensagem
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
