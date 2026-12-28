import { ArrowUpRight, Globe } from "lucide-react";
import { cn } from "@/lib/utils";

const INSTITUTE_SITE_URL = "https://institutovalentim.vercel.app";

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
          Cursos, materiais e novidades em institutovalentim.vercel.app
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
        "group flex items-center justify-between gap-3 rounded-2xl border bg-card p-4 shadow-[var(--shadow-xs)] transition hover:border-accent/50",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
          <Globe className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold">Visite o site do Instituto Valentim</p>
          <p className="truncate text-xs text-muted-foreground">
            Cursos, assessoria e materiais · institutovalentim.vercel.app
          </p>
        </div>
      </div>
      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
    </a>
  );
}
