import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { LogoIvem } from "@/components/LogoIvem";
import { SITE_CONFIG, getWhatsAppUrl } from "@/data/instituto";

export const metadata: Metadata = {
  title: "Links Oficiais",
  description:
    "Acesse os canais oficiais do Instituto Valentim de Ensino Musical: site oficial, aulas, WhatsApp, assessoria e Instagram.",
};

interface RichLinkCard {
  line1: string;
  line2: string;
  cta: string;
  href: string;
  external?: boolean;
  disabled?: boolean;
  image: string;
  variant: "dark" | "paper" | "brand" | "wine";
  highlightBg: string;
  highlightText: string;
}

const PRIMARY_CARDS: RichLinkCard[] = [
  {
    line1: "Fale com o",
    line2: "Professor",
    cta: "Chamar no WhatsApp",
    href: getWhatsAppUrl(
      "Olá, Marcelo! Vim pelo link do Instituto e quero saber mais sobre as aulas."
    ),
    external: true,
    image: "/fotos/links-whatsapp.jpg",
    variant: "dark",
    highlightBg: "bg-white/15",
    highlightText: "text-[var(--creme)]",
  },
  {
    line1: "Site Oficial",
    line2: "e Aulas",
    cta: "Conhecer o Instituto",
    href: "/",
    image: "/fotos/hero-auditorio.jpg",
    variant: "dark",
    highlightBg: "bg-[var(--destaque)]",
    highlightText: "text-[var(--escuro)]",
  },
  {
    line1: "Assessoria",
    line2: "& Mentoria",
    cta: "Ver caminhos",
    href: "/assessoria",
    image: "/fotos/hero-assessoria.jpg",
    variant: "paper",
    highlightBg: "bg-[var(--marca)]",
    highlightText: "text-white",
  },
];

const SECONDARY_CARDS: RichLinkCard[] = [
  {
    line1: "Todos os",
    line2: "7 instrumentos",
    cta: "Explorar modalidades",
    href: "/cursos",
    image: "/fotos/links-7-cursos.jpg",
    variant: "paper",
    highlightBg: "bg-[var(--acento-2)]",
    highlightText: "text-white",
  },
  {
    line1: "Aulas de",
    line2: "Teclado",
    cta: "Ver programa",
    href: "/cursos/teclado",
    image: "/fotos/links-teclado.jpg",
    variant: "brand",
    highlightBg: "bg-[var(--escuro)]",
    highlightText: "text-[var(--creme)]",
  },
  {
    line1: "Conheça",
    line2: "Marcelo Valentim",
    cta: "30 anos de ensino",
    href: "/sobre",
    image: "/fotos/timeline-09-instituto-2024.jpg",
    variant: "wine",
    highlightBg: "bg-[var(--destaque)]",
    highlightText: "text-[var(--escuro)]",
  },
  {
    line1: "Materiais &",
    line2: "Sugestões",
    cta: "Guias e ferramentas",
    href: "/materiais",
    image: "/fotos/links-materiais.jpg",
    variant: "paper",
    highlightBg: "bg-[var(--marca)]",
    highlightText: "text-white",
  },
  {
    line1: "Acompanhe no",
    line2: "Instagram",
    cta: "Abrir perfil",
    href: SITE_CONFIG.instagramUrl,
    external: true,
    image: "/fotos/links-instagram.jpg",
    variant: "paper",
    highlightBg: "bg-[var(--acento-3)]",
    highlightText: "text-white",
  },
  {
    line1: "Plataforma",
    line2: "dos Alunos",
    cta: "Acessar plataforma",
    href: "https://institutovalentim-painel.vercel.app",
    external: true,
    image: "/fotos/links-plataforma.jpg",
    variant: "paper",
    highlightBg: "bg-[var(--marca)]",
    highlightText: "text-white",
  },
  {
    line1: "Plataforma no",
    line2: "YouTube",
    cta: "Em construção",
    href: "#",
    disabled: true,
    image: "/fotos/links-youtube.jpg",
    variant: "dark",
    highlightBg: "bg-[var(--fogo-brasa)]",
    highlightText: "text-[var(--creme)]",
  },
];

function CardItem({ card }: { card: RichLinkCard }) {
  const surfaceStyles: Record<RichLinkCard["variant"], string> = {
    dark: "bg-[#15181c] text-[var(--creme)] border-white/10",
    paper: "bg-[var(--papel)] text-[var(--tinta)] border-[var(--borda-clara)]",
    brand: "bg-[var(--marca)] text-white border-white/15",
    wine: "bg-[var(--vinho)] text-[var(--creme)] border-white/15",
  };

  const buttonStyles: Record<RichLinkCard["variant"], string> = {
    dark: "border-white/30 text-[var(--creme)] group-hover:bg-[var(--creme)] group-hover:text-[#15181c]",
    paper:
      "border-[var(--tinta)]/40 text-[var(--tinta)] group-hover:bg-[var(--tinta)] group-hover:text-[var(--creme)]",
    brand:
      "border-white/50 text-white group-hover:bg-white group-hover:text-[var(--escuro)]",
    wine: "border-white/35 text-[var(--creme)] group-hover:bg-[var(--creme)] group-hover:text-[var(--escuro)]",
  };

  const gradientOverlay: Record<RichLinkCard["variant"], string> = {
    dark: "linear-gradient(90deg, #15181c 38%, rgba(21,24,28,0.68) 65%, rgba(21,24,28,0.18) 100%)",
    paper:
      "linear-gradient(90deg, var(--papel) 38%, color-mix(in srgb, var(--papel) 72%, transparent) 65%, transparent 100%)",
    brand:
      "linear-gradient(90deg, var(--marca) 38%, color-mix(in srgb, var(--marca) 70%, transparent) 65%, transparent 100%)",
    wine: "linear-gradient(90deg, var(--vinho) 38%, color-mix(in srgb, var(--vinho) 70%, transparent) 65%, transparent 100%)",
  };

  const inner = (
    <div
      className={`group relative flex min-h-[146px] items-center overflow-hidden rounded-[var(--raio)] border p-5 shadow-lg transition-transform duration-300 ${
        surfaceStyles[card.variant]
      } ${card.disabled ? "opacity-65" : "hover:-translate-y-0.5"}`}
    >
      {/* Foto à direita com fade suave para o texto */}
      <img
        src={card.image}
        alt=""
        aria-hidden="true"
        className="absolute inset-y-0 right-0 h-full w-3/5 object-cover"
      />
      <div
        className="absolute inset-0"
        style={{ background: gradientOverlay[card.variant] }}
        aria-hidden="true"
      />

      {/* Conteúdo à esquerda */}
      <div className="relative z-10 flex flex-col items-start">
        <h2 className="font-display text-2xl leading-[1.08] tracking-tight sm:text-[1.65rem]">
          <span className="block">{card.line1}</span>
          <span
            className={`mt-1 inline-block rounded-lg px-2.5 py-0.5 ${card.highlightBg} ${card.highlightText}`}
          >
            {card.line2}
          </span>
        </h2>

        <span
          className={`mt-4 inline-flex min-h-[36px] items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${buttonStyles[card.variant]}`}
        >
          <span>{card.cta}</span>
          {!card.disabled && <ArrowRight className="h-3.5 w-3.5" />}
        </span>
      </div>
    </div>
  );

  if (card.disabled) {
    return <div>{inner}</div>;
  }

  return card.external ? (
    <a
      href={card.href}
      target="_blank"
      rel="noopener noreferrer"
      className="block"
    >
      {inner}
    </a>
  ) : (
    <Link href={card.href} className="block">
      {inner}
    </Link>
  );
}

export default function LinksPage() {
  return (
    <section className="min-h-screen bg-[#0c0e13] pb-20 text-[var(--creme)]">
      {/* Hero banner */}
      <div className="relative mx-auto max-w-md overflow-hidden">
        <div
          className="relative h-64 w-full sm:h-72"
          style={{
            background:
              "radial-gradient(circle at 26% 42%, rgba(169, 132, 71, 0.28) 0%, rgba(31, 38, 28, 0.92) 48%, #0c0e13 100%)",
          }}
        >
          <img
            src="/fotos/links-marcelo.png"
            alt={`${SITE_CONFIG.teacher} — ${SITE_CONFIG.name}`}
            className="absolute inset-y-0 left-0 h-full w-auto max-w-[78%] object-contain object-left-bottom"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, transparent 35%, rgba(12,14,19,0.72) 60%, rgba(12,14,19,0.96) 100%), linear-gradient(180deg, transparent 62%, #0c0e13 100%)",
            }}
          />

          {/* Nome alinhado à direita sobre o fade escuro */}
          <div className="absolute inset-y-0 right-5 flex max-w-[58%] flex-col justify-center text-right">
            <div className="mb-2 flex justify-end">
              <LogoIvem showText={false} className="scale-90" />
            </div>
            <h1 className="font-display text-3xl uppercase leading-[0.95] tracking-tight text-white sm:text-4xl">
              MARCELO
              <br />
              VALENTIM
            </h1>
            <p className="mt-2 text-xs leading-snug text-white/85">
              {SITE_CONFIG.name}
            </p>
            <div className="ml-auto mt-2 h-0.5 w-10 bg-[var(--destaque)]" />
          </div>
        </div>
      </div>

      {/* Lista de cards visuais */}
      <div className="mx-auto -mt-4 max-w-md space-y-3.5 px-4">
        {PRIMARY_CARDS.map((card) => (
          <CardItem key={card.line1 + card.line2} card={card} />
        ))}

        <div className="pt-4" />

        {SECONDARY_CARDS.map((card) => (
          <CardItem key={card.line1 + card.line2} card={card} />
        ))}

        <p className="pt-6 text-center text-xs text-white/50">
          {SITE_CONFIG.name} · {SITE_CONFIG.location}
        </p>
      </div>
    </section>
  );
}
