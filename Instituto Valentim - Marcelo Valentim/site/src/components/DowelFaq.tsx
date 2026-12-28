"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { getWhatsAppUrl } from "@/data/instituto";
import styles from "./DowelFaq.module.css";

const FAQ_ITEMS = [
  {
    q: "Preciso já ter instrumento para fazer a aula demonstrativa?",
    a: "Não necessariamente. Se você ainda está escolhendo ou vai comprar em breve, podemos fazer a conversa inicial e orientar exatamente qual modelo cabe melhor no seu espaço e orçamento antes da compra.",
  },
  {
    q: "Como funcionam as aulas 100% online ao vivo?",
    a: "As aulas são individuais por chamada de vídeo, com câmera posicionada para ver mãos e postura, áudio claro e envio imediato do material de apoio (cifras, partituras ou guias) durante a aula.",
  },
  {
    q: "Onde ficam as aulas presenciais em Santo André?",
    a: "O atendimento presencial acontece em Santo André (SP), mediante agendamento prévio de horário diretamente com o professor Marcelo Valentim.",
  },
  {
    q: "Nunca estudei música antes. Consigo acompanhar?",
    a: "Sim. O método começa pela escuta e pela prática já nos primeiros encontros — sem meses de teoria abstrata antes de encostar no instrumento.",
  },
  {
    q: "Qual é a duração e a frequência das aulas?",
    a: "Em geral os encontros são semanais e individuais, ajustados ao seu ritmo e disponibilidade. Na conversa inicial combinamos o melhor formato para sua rotina.",
  },
  {
    q: "Vocês atendem crianças, jovens e adultos?",
    a: "Sim! O Instituto trabalha com crianças a partir da fase inicial, jovens, adultos e também com mentoria para quem já toca e quer destravar a evolução.",
  },
];

export function DowelFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className={styles.duvidas}>
      <div className="mb-10 text-center">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--marca)]">
          Dúvidas frequentes
        </p>
        <h2 className="mt-2 font-display text-3xl leading-tight text-[var(--tinta)] sm:text-4xl">
          Perguntas comuns antes de começar.
        </h2>
      </div>

      <ol className={styles.perguntas}>
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <li
              key={item.q}
              className={`${styles.pergunta} ${
                isOpen ? styles.perguntaAberta : ""
              }`}
            >
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className={styles.botao}
                >
                  <span className={styles.texto}>{item.q}</span>
                  <span className={styles.sinal} aria-hidden="true" />
                </button>
              </h3>
              <div className={styles.resposta}>
                <div>
                  <p>{item.a}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className={styles.cartao}>
        <p className="text-center text-sm text-[var(--tinta-suave)]">
          Não achou a sua dúvida? Pergunte direto no WhatsApp. Quem responde é o
          próprio professor.
        </p>
        <a
          href={getWhatsAppUrl(
            "Olá, Marcelo! Tenho uma dúvida antes de agendar minha aula."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="pill-btn pill-btn-dark"
        >
          <span>Falar com o professor</span>
          <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}
