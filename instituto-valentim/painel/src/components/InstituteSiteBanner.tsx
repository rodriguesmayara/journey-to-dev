import { ArrowUpRight, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

const INSTITUTE_SITE_URL = "https://www.institutovalentim.mus.br";

export function InstituteSiteBanner({
  variant = "sidebar",
  className,
}: {
  variant?: "sidebar" | "inline";
  className?: string;
}) {
  if (variant === "sidebar") {
    return (
      <a
        href={INSTITUTE_SITE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "group block rounded-xl border border-sidebar-border bg-sidebar-accent/55 p-3 text-left transition hover:border-accent/50 hover:bg-sidebar-accent",
          className,
        )}
      >
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-sidebar-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Globe className="size-3.5 text-accent" />
            Site do Instituto
          </span>
          <ArrowUpRight className="size-3.5 text-sidebar-foreground/70 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
        <p className="mt-1 text-[11px] leading-snug text-sidebar-foreground/70">
          Cursos, materiais e novidades em www.institutovalentim.mus.br
        </p>
      </a>
    );
  }

  return (
    <a
      href={INSTITUTE_SITE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent/35 bg-gradient-to-r from-card via-card to-accent/10 p-4 sm:p-5 shadow-[var(--shadow-xs)] transition hover:border-accent/60 hover:shadow-md",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
          <Globe className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-accent">
            Site oficial
          </p>
          <p className="text-sm font-semibold">Visite o site do Instituto Valentim</p>
          <p className="truncate text-xs text-muted-foreground">
            Cursos, assessoria de instrumentos e novidades · www.institutovalentim.mus.br
          </p>
        </div>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-accent-foreground transition-transform group-hover:translate-x-0.5">
        Abrir site
        <ArrowUpRight className="size-3.5" />
      </span>
    </a>
  );
}
