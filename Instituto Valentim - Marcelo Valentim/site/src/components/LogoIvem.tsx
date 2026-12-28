import React from "react";

interface LogoIvemProps {
  className?: string;
  showText?: boolean;
  lightText?: boolean;
}

/**
 * Vetor limpo baseado no logo oficial do IVEM (anel colorido + teclas de piano),
 * sem fundo branco/cinza para se adaptar tanto ao tema claro quanto ao escuro.
 */
export function LogoIvem({
  className = "h-10 w-auto",
  showText = true,
  lightText = true,
}: LogoIvemProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        viewBox="0 0 100 100"
        className="h-9 w-9 shrink-0"
        aria-hidden="true"
      >
        {/* Anel segmentado nas 4 cores da marca IVEM */}
        <circle
          cx="50"
          cy="50"
          r="43"
          fill="none"
          stroke="#e84d9a"
          strokeWidth="6.5"
          strokeDasharray="68 205"
          strokeDashoffset="0"
        />
        <circle
          cx="50"
          cy="50"
          r="43"
          fill="none"
          stroke="#f3c623"
          strokeWidth="6.5"
          strokeDasharray="68 205"
          strokeDashoffset="-68"
        />
        <circle
          cx="50"
          cy="50"
          r="43"
          fill="none"
          stroke="#197bbd"
          strokeWidth="6.5"
          strokeDasharray="68 205"
          strokeDashoffset="-136"
        />
        <circle
          cx="50"
          cy="50"
          r="43"
          fill="none"
          stroke="#1bb3bd"
          strokeWidth="6.5"
          strokeDasharray="68 205"
          strokeDashoffset="-204"
        />
        {/* Teclas centrais do piano */}
        <rect
          x="29"
          y="29"
          width="42"
          height="42"
          rx="2"
          fill="#ffffff"
          stroke="#8e1b4d"
          strokeWidth="3"
        />
        <line x1="39.5" y1="29" x2="39.5" y2="71" stroke="#8e1b4d" strokeWidth="2" />
        <line x1="50" y1="29" x2="50" y2="71" stroke="#8e1b4d" strokeWidth="2" />
        <line x1="60.5" y1="29" x2="60.5" y2="71" stroke="#8e1b4d" strokeWidth="2" />
        <rect x="35.5" y="29" width="7" height="25" fill="#8e1b4d" />
        <rect x="46.5" y="29" width="7" height="25" fill="#8e1b4d" />
        <rect x="57.5" y="29" width="7" height="25" fill="#8e1b4d" />
      </svg>

      {showText && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display text-lg tracking-tight ${
              lightText ? "text-[var(--creme)]" : "text-[var(--tinta)]"
            }`}
          >
            Instituto Valentim
          </span>
          <span
            className={`text-[10px] uppercase tracking-[0.18em] ${
              lightText ? "text-[var(--creme)]/70" : "text-[var(--tinta)]/70"
            }`}
          >
            Ensino Musical
          </span>
        </span>
      )}
    </span>
  );
}
