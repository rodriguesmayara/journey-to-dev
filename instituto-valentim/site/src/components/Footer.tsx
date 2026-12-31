"use client";

import React from "react";
import DoodleCrewFooter, {
  type CrewMember,
  type FooterAction,
  type FooterColumn,
} from "@/components/ui/doodle-crew-footer";
import { COURSES, SITE_CONFIG, getWhatsAppUrl } from "@/data/instituto";
import { LogoIvem } from "@/components/LogoIvem";

// Turma posicionada sobre as letras de "INSTITUTO VALENTIM" (índices 0..17)
const INSTITUTO_CREW: CrewMember[] = [
  {
    kind: "yeti",
    letter: 0, // I
    seat: "front",
    offset: -0.25,
    name: "Bruno",
    says: "Vamos tocar? Qual instrumento hoje?",
  },
  {
    kind: "bird",
    letter: 3, // T
    seat: "top",
    offset: 0.02,
    name: "Piu",
    says: "Piu! Aprenda no seu ritmo.",
  },
  {
    kind: "mushroom",
    letter: 6, // U
    seat: "front",
    offset: 0.05,
    scale: 0.95,
    name: "Cogu",
    says: "Já tocou sua primeira música?",
  },
  {
    kind: "kid",
    letter: 7, // T
    seat: "top",
    offset: -0.05,
    name: "Juno",
    says: "Aqui em cima! Melhor vista do palco.",
  },
  {
    kind: "ghost",
    letter: 13, // E
    seat: "behind",
    offset: 0,
    name: "Bu",
    says: "Bu! …afinamos até fantasmas.",
  },
  {
    kind: "cat",
    letter: 17, // M
    seat: "front",
    offset: 0.35,
    flip: true,
    name: "Capitão",
    says: "Arr. Belo teclado.",
  },
];

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Navegação",
    links: [
      { label: "Início", href: "/" },
      { label: "Sobre", href: "/sobre" },
      { label: "Aulas", href: "/cursos" },
      { label: "Assessoria", href: "/assessoria" },
      { label: "Materiais", href: "/materiais" },
      { label: "Depoimentos", href: "/depoimentos" },
      { label: "Hub de Links", href: "/links" },
    ],
  },
  {
    title: "Aulas",
    links: COURSES.slice(0, 4).map((c) => ({
      label: c.name,
      href: `/cursos/${c.slug}`,
    })),
  },
  {
    title: "Mais aulas",
    links: COURSES.slice(4).map((c) => ({
      label: c.name,
      href: `/cursos/${c.slug}`,
    })),
  },
  {
    title: "Contato",
    links: [
      { label: "Agendar conversa", href: "/contato" },
      { label: "WhatsApp", href: getWhatsAppUrl() },
      { label: "Instagram", href: SITE_CONFIG.instagramUrl },
      { label: SITE_CONFIG.email, href: `mailto:${SITE_CONFIG.email}` },
    ],
  },
];

const FOOTER_ACTIONS: FooterAction[] = [
  {
    label: "Conheça os instrumentos",
    href: "/cursos",
    icon: "note",
    variant: "outline",
  },
  {
    label: "Aula demonstrativa",
    href: "/contato",
    icon: "eighth",
    variant: "solid",
  },
];

export function Footer() {
  return (
    <div className="relative">
      {/* Persiana em faixas de cor do Instituto */}
      <div className="flex flex-col" aria-hidden="true">
        <div className="h-2.5 w-full bg-[var(--fogo-amarelo)]" />
        <div className="h-3 w-full bg-[var(--fogo-salmao)]" />
        <div className="h-3.5 w-full bg-[var(--fogo-laranja)]" />
        <div className="h-4 w-full bg-[var(--fogo-brasa)]" />
      </div>

      <DoodleCrewFooter
        wordmark="INSTITUTO VALENTIM"
        brand={SITE_CONFIG.shortName}
        brandLogo={<LogoIvem showText={false} className="h-10 w-10" />}
        blurb={`${SITE_CONFIG.yearsExperience} anos ensinando música com escuta, repertório personalizado e respeito ao ritmo de cada aluno. ${SITE_CONFIG.location}.`}
        tagline={SITE_CONFIG.subTagline}
        columns={FOOTER_COLUMNS}
        actions={FOOTER_ACTIONS}
        crew={INSTITUTO_CREW}
        doodles={["note", "eighth", "clef", "vinyl", "keyboard", "mic"]}
        copyright={`© ${new Date().getFullYear()} ${SITE_CONFIG.name}. Todos os direitos reservados.`}
        legal={[]}
        socials={[
          { label: "WhatsApp", href: getWhatsAppUrl() },
          { label: "Instagram", href: SITE_CONFIG.instagramUrl },
        ]}
        palette={{
          background: "var(--vinho)",
          ink: "var(--creme)",
          accent: "var(--destaque)",
        }}
        tracking={-0.015}
      />
    </div>
  );
}
