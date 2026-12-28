"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight, ChevronDown, GraduationCap } from "lucide-react";
import { COURSES } from "@/data/instituto";
import { LogoIvem } from "./LogoIvem";

const NAV_LINKS = [
  { href: "/", label: "Início" },
  { href: "/sobre", label: "Sobre" },
  { href: "/cursos", label: "Aulas", hasDropdown: true },
  { href: "/assessoria", label: "Assessoria" },
  { href: "/materiais", label: "Materiais" },
  { href: "/depoimentos", label: "Depoimentos" },
  { href: "/links", label: "Hub de Links" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mobileAulasOpen, setMobileAulasOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--borda-escura)] bg-[var(--escuro)]/95 text-[var(--creme)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link
          href="/"
          aria-label="Instituto Valentim, voltar ao início"
          className="shrink-0"
        >
          <LogoIvem lightText />
        </Link>

        {/* Navegação desktop — sem quebra de linha + dropdown em Aulas */}
        <nav
          className="hidden items-center gap-4 lg:gap-5 md:flex"
          aria-label="Navegação principal"
        >
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            if (item.hasDropdown) {
              return (
                <div key={item.href} className="group relative">
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 whitespace-nowrap py-2 text-sm transition-colors ${
                      active
                        ? "font-medium text-[var(--destaque)]"
                        : "text-[var(--creme)]/80 hover:text-[var(--creme)]"
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180" />
                  </Link>

                  {/* Dropdown ao passar o mouse ou focar com teclado */}
                  <div className="invisible absolute left-0 top-full z-50 w-56 pt-1 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <div className="overflow-hidden rounded-2xl border border-[var(--borda-escura)] bg-[var(--escuro)] p-2 shadow-2xl">
                      {COURSES.map((course) => (
                        <Link
                          key={course.slug}
                          href={`/cursos/${course.slug}`}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-[var(--creme)]/85 transition-colors hover:bg-white/10 hover:text-[var(--destaque)]"
                        >
                          <span>{course.name}</span>
                          <span className="text-[11px] opacity-55">
                            {course.category}
                          </span>
                        </Link>
                      ))}
                      <div className="my-1 border-t border-white/10" />
                      <Link
                        href="/cursos"
                        className="block rounded-xl px-3 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[var(--destaque)] hover:bg-white/10"
                      >
                        Ver todas as aulas →
                      </Link>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-sm transition-colors ${
                  active
                    ? "font-medium text-[var(--destaque)]"
                    : "text-[var(--creme)]/80 hover:text-[var(--creme)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="flex items-center gap-2">
            <Link
              href="/contato"
              className="pill-btn pill-btn-accent whitespace-nowrap !py-2 !px-4 text-sm font-medium"
            >
              Agendar conversa
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href="https://painel.institutovalentim.mus.br"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[var(--destaque)]/75 bg-[var(--destaque)]/10 px-4 py-2 text-sm font-medium text-[var(--destaque)] transition-all duration-300 ease-in-out hover:border-[var(--destaque)] hover:bg-[var(--destaque)] hover:text-[var(--escuro)] hover:shadow-[0_0_20px_rgba(244,180,67,0.22)]"
            >
              <GraduationCap className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
              <span>Plataforma</span>
            </a>
          </div>
        </nav>

        {/* Ações mobile: acesso discreto à Plataforma + menu */}
        <div className="flex items-center gap-2 md:hidden">
          <a
            href="https://painel.institutovalentim.mus.br"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--destaque)]/65 bg-[var(--destaque)]/10 px-3 py-1.5 text-xs font-medium text-[var(--destaque)] transition-colors hover:bg-[var(--destaque)] hover:text-[var(--escuro)]"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Plataforma</span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--borda-escura)] text-[var(--creme)]"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Barrinha horizontal fixa de navegação rápida abaixo do logo no celular */}
      <nav
        aria-label="Navegação rápida mobile"
        className="border-t border-white/10 px-4 py-2 md:hidden"
      >
        <div className="flex items-center gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[...NAV_LINKS, { href: "/contato", label: "Contato" }].map(
            (item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[var(--destaque)] text-[var(--escuro)]"
                      : "border border-white/12 bg-white/5 text-[var(--creme)]/85 hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </Link>
              );
            }
          )}
        </div>
      </nav>

      {/* Menu mobile */}
      {open && (
        <nav
          className="border-t border-[var(--borda-escura)] bg-[var(--escuro)] px-5 pb-6 pt-4 md:hidden"
          aria-label="Menu mobile"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => {
              if (item.hasDropdown) {
                return (
                  <div key={item.href} className="flex flex-col">
                    <div className="flex items-center justify-between">
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="flex min-h-[44px] flex-1 items-center rounded-xl px-3 text-base text-[var(--creme)]/90 hover:bg-white/5"
                      >
                        {item.label}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setMobileAulasOpen((v) => !v)}
                        aria-expanded={mobileAulasOpen}
                        aria-label="Expandir lista de aulas"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-[var(--creme)]/80 hover:bg-white/5"
                      >
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${
                            mobileAulasOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>
                    {mobileAulasOpen && (
                      <div className="ml-4 flex flex-col gap-1 border-l border-white/15 pl-3 pb-2">
                        {COURSES.map((course) => (
                          <Link
                            key={course.slug}
                            href={`/cursos/${course.slug}`}
                            onClick={() => setOpen(false)}
                            className="flex min-h-[40px] items-center rounded-lg px-2 text-sm text-[var(--creme)]/80 hover:text-[var(--destaque)]"
                          >
                            {course.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[44px] items-center rounded-xl px-3 text-base text-[var(--creme)]/90 hover:bg-white/5"
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/contato"
              onClick={() => setOpen(false)}
              className="pill-btn pill-btn-accent mt-3 w-full justify-center"
            >
              Agendar conversa
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <a
              href="https://painel.institutovalentim.mus.br"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[var(--destaque)]/75 bg-[var(--destaque)]/10 px-5 py-2.5 text-sm font-medium text-[var(--destaque)] transition-all duration-300 ease-in-out hover:border-[var(--destaque)] hover:bg-[var(--destaque)] hover:text-[var(--escuro)]"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Plataforma</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
