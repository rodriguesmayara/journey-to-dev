import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, Loader2, Search } from "lucide-react";
import { StudentAvatar } from "@/lib/avatar";

const SUGGESTIONS = [
  "Alunos de piano disponíveis à tarde",
  "Planos vencendo este mês",
  "Interessados em mentoria",
  "Alunos para formar uma dupla",
];
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { findStudents, type MatchResult } from "@/lib/match.functions";
import type { Student } from "@/lib/data";

export function MatchTab({ students }: { students: Student[] }) {
  const run = useServerFn(findStudents);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<MatchResult | null>(null);
  const byId = new Map(students.map((s) => [s.id, s]));

  async function search(q = query) {
    if (!q.trim()) return;
    setLoading(true);
    setRes(null);
    try {
      setRes(await run({ data: { query: q } }));
    } catch {
      setRes({ summary: "", matches: [], error: "Não foi possível concluir a busca agora." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-4 rounded-2xl border bg-card p-5 shadow-[var(--shadow-xs)] sm:p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold">
          <Sparkles className="size-5 text-accent" />
          Encontrar alunos com IA
        </h2>
        <form
          className="flex items-center gap-2 rounded-xl border bg-background p-1.5 focus-within:ring-2 focus-within:ring-ring"
          onSubmit={(event) => {
            event.preventDefault();
            search();
          }}
        >
          <Search className="ml-2 size-4 shrink-0 text-muted-foreground" />
          <input
            aria-label="Descreva quem você procura"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex.: alunos de piano no plano mensal…"
          />
          <Button size="sm" disabled={loading || !query.trim()}>
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Sparkles className="size-4" />
            )}
            <span className="hidden sm:inline">Buscar</span>
          </Button>
        </form>
        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((text) => (
            <button
              key={text}
              type="button"
              disabled={loading}
              onClick={() => {
                setQuery(text);
                search(text);
              }}
              className="rounded-full border bg-muted/60 px-3 py-1 text-xs transition hover:border-accent hover:text-accent"
            >
              {text}
            </button>
          ))}
        </div>
      </div>
      {res?.error && (
        <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
          {res.error}
        </p>
      )}
      {res && !res.error && (
        <div className="space-y-3 rounded-2xl border bg-card p-5 shadow-[var(--shadow-xs)]">
          {res.summary && <p className="text-sm">{res.summary}</p>}
          {res.matches.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhum aluno compatível encontrado.</p>
          )}
          <ul className="divide-y">
            {res.matches.map((m) => {
              const s = byId.get(m.student_id);
              return (
                <li key={m.student_id} className="flex gap-3 py-3">
                  <StudentAvatar name={s?.name ?? "?"} path={s?.photo_url} />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2">
                      <span className="truncate font-semibold">{s?.name ?? "Aluno"}</span>
                      <span className="tnum shrink-0 text-sm font-bold text-accent">
                        {Math.round(m.score)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-accent"
                        style={{ width: `${Math.min(100, Math.max(0, m.score))}%` }}
                      />
                    </div>
                    <div className="mt-1.5 text-sm text-muted-foreground">{m.reason}</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
