import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WEEKDAYS, useSave, type Availability, type Lesson } from "@/lib/data";
import { cn } from "@/lib/utils";

type Interval = { startMin: number; endMin: number };

const toMinutes = (hhmm: string) => {
  const [hStr, mStr] = hhmm.split(":");
  return Number(hStr) * 60 + Number(mStr);
};

const fmtMin = (mins: number) => {
  const h = String(Math.floor(mins / 60)).padStart(2, "0");
  const m = String(mins % 60).padStart(2, "0");
  return `${h}:${m}`;
};

const fmtDuration = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h${String(m).padStart(2, "0")}`;
};

const subtractBusyIntervals = (windows: Interval[], busy: Interval[]): Interval[] => {
  let free = [...windows];
  for (const b of busy) {
    const next: Interval[] = [];
    for (const f of free) {
      if (b.endMin <= f.startMin || b.startMin >= f.endMin) {
        next.push(f);
      } else {
        if (b.startMin > f.startMin) next.push({ startMin: f.startMin, endMin: b.startMin });
        if (b.endMin < f.endMin) next.push({ startMin: b.endMin, endMin: f.endMin });
      }
    }
    free = next;
  }
  return free.filter((f) => f.endMin - f.startMin >= 30);
};

export function AvailabilityTab({
  availability,
  lessons,
}: {
  availability: Availability[];
  lessons: Lesson[];
}) {
  const [weekday, setWeekday] = useState("1");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("18:00");
  const [weekOffset, setWeekOffset] = useState(0);

  const add = useSave<void>("availability", () =>
    supabase
      .from("availability")
      .insert({ weekday: Number(weekday), start_time: start, end_time: end }),
  );
  const del = useSave<string>("availability", (id) =>
    supabase.from("availability").delete().eq("id", id),
  );

  const weekStart = useMemo(() => {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    d.setDate(d.getDate() - d.getDay() + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const weekEnd = useMemo(() => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 6);
    return d;
  }, [weekStart]);

  const dayStats = useMemo(() => {
    return WEEKDAYS.map((name, dayIdx) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + dayIdx);

      const slots = availability
        .filter((a) => a.weekday === dayIdx)
        .sort((a, b) => a.start_time.localeCompare(b.start_time));

      const windows: Interval[] = slots.map((s) => ({
        startMin: toMinutes(s.start_time.slice(0, 5)),
        endMin: toMinutes(s.end_time.slice(0, 5)),
      }));

      const dayLessons = lessons.filter((l) => {
        if (l.status === "cancelada") return false;
        const ld = new Date(l.starts_at);
        return (
          ld.getFullYear() === date.getFullYear() &&
          ld.getMonth() === date.getMonth() &&
          ld.getDate() === date.getDate()
        );
      });

      const busy: Interval[] = dayLessons.map((l) => {
        const ld = new Date(l.starts_at);
        const startMin = ld.getHours() * 60 + ld.getMinutes();
        return { startMin, endMin: startMin + l.duration_min };
      });

      const freeGaps = subtractBusyIntervals(windows, busy);
      const totalAvailMin = windows.reduce((acc, w) => acc + Math.max(0, w.endMin - w.startMin), 0);
      const totalFreeMin = freeGaps.reduce((acc, g) => acc + (g.endMin - g.startMin), 0);
      const totalBusyMin = Math.max(0, totalAvailMin - totalFreeMin);
      const occPct = totalAvailMin > 0 ? Math.min(100, Math.round((totalBusyMin / totalAvailMin) * 100)) : 0;

      return {
        dayIdx,
        name,
        date,
        slots,
        dayLessons,
        freeGaps,
        totalAvailMin,
        totalFreeMin,
        totalBusyMin,
        occPct,
      };
    });
  }, [availability, lessons, weekStart]);

  const totals = useMemo(() => {
    const availMin = dayStats.reduce((acc, d) => acc + d.totalAvailMin, 0);
    const freeMin = dayStats.reduce((acc, d) => acc + d.totalFreeMin, 0);
    const busyMin = Math.max(0, availMin - freeMin);
    const bestDay = [...dayStats]
      .filter((d) => d.totalFreeMin > 0)
      .sort((a, b) => b.totalFreeMin - a.totalFreeMin)[0];
    return { availMin, freeMin, busyMin, bestDay };
  }, [dayStats]);

  // Ordenar Segunda -> Sábado -> Domingo para visualização prática da semana
  const orderedDays = useMemo(() => [...dayStats.slice(1), dayStats[0]!], [dayStats]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold">Disponibilidade & furos da semana</h2>
          <p className="text-sm text-muted-foreground">
            Veja onde estão os horários livres reais entre as suas aulas para encaixar novos alunos
            ou reposições.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border bg-card px-2 py-1 shadow-[var(--shadow-xs)]">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 rounded-full"
            onClick={() => setWeekOffset((w) => w - 1)}
            aria-label="Semana anterior"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="flex items-center gap-1.5 px-2 text-xs font-medium">
            <CalendarDays className="size-3.5 text-accent" />
            {weekStart.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} –{" "}
            {weekEnd.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8 rounded-full"
            onClick={() => setWeekOffset((w) => w + 1)}
            aria-label="Próxima semana"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {/* Resumo da semana */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border bg-card p-4 shadow-[var(--shadow-xs)]">
          <p className="text-xs text-muted-foreground">Disponível na semana</p>
          <p className="tnum mt-1.5 font-display text-2xl font-bold">
            {fmtDuration(totals.availMin)}
          </p>
        </div>
        <div className="rounded-xl border bg-card p-4 shadow-[var(--shadow-xs)]">
          <p className="text-xs text-muted-foreground">Ocupado com aulas</p>
          <p className="tnum mt-1.5 font-display text-2xl font-bold">
            {fmtDuration(totals.busyMin)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/5 p-4 shadow-[var(--shadow-xs)]">
          <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Furos livres para encaixe
          </p>
          <p className="tnum mt-1.5 font-display text-2xl font-bold text-emerald-700 dark:text-emerald-400">
            {fmtDuration(totals.freeMin)}
          </p>
        </div>
        <div className="rounded-xl border border-accent/35 bg-accent/10 p-4 shadow-[var(--shadow-xs)]">
          <p className="flex items-center gap-1 text-xs font-medium text-accent">
            <Sparkles className="size-3.5" />
            Dia com mais furos
          </p>
          <p className="mt-1.5 font-display text-lg font-bold">
            {totals.bestDay
              ? `${totals.bestDay.name} (${fmtDuration(totals.bestDay.totalFreeMin)})`
              : "Sem furos"}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          {orderedDays.map((day) => {
            const isBestDay = totals.bestDay?.dayIdx === day.dayIdx && day.totalFreeMin > 0;
            return (
              <div
                key={day.name}
                className={cn(
                  "rounded-2xl border bg-card p-4 shadow-[var(--shadow-xs)] transition",
                  isBestDay && "border-accent/50 bg-gradient-to-r from-card to-accent/5",
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold">{day.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {day.date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                    </span>
                    {isBestDay && (
                      <Badge className="border-0 bg-accent text-accent-foreground">
                        Mais furos
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{day.dayLessons.length} aula(s)</span>
                    {day.totalAvailMin > 0 && (
                      <span className="font-medium text-foreground">
                        · {day.occPct}% ocupado
                      </span>
                    )}
                  </div>
                </div>

                {/* Barra visual de ocupação */}
                {day.totalAvailMin > 0 && (
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-emerald-500/20">
                    <div
                      className="h-full rounded-full bg-accent transition-all"
                      style={{ width: `${day.occPct}%` }}
                    />
                  </div>
                )}

                {/* Janelas configuradas */}
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <Clock className="size-3" />
                    Expediente:
                  </span>
                  {day.slots.length === 0 ? (
                    <span className="text-xs text-muted-foreground">Sem atendimento</span>
                  ) : (
                    day.slots.map((s) => (
                      <span
                        key={s.id}
                        className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium"
                      >
                        {s.start_time.slice(0, 5)}–{s.end_time.slice(0, 5)}
                        <button
                          type="button"
                          aria-label="Remover horário"
                          onClick={() => del.mutate(s.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Furos livres reais */}
                {day.totalAvailMin > 0 && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                      Furos livres:
                    </span>
                    {day.freeGaps.length === 0 ? (
                      <span className="text-xs text-muted-foreground">Agenda cheia neste dia</span>
                    ) : (
                      day.freeGaps.map((gap, idx) => (
                        <span
                          key={idx}
                          className="rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:text-emerald-300"
                        >
                          {fmtMin(gap.startMin)}–{fmtMin(gap.endMin)} (
                          {fmtDuration(gap.endMin - gap.startMin)})
                        </span>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <form
          className="h-fit space-y-3 rounded-2xl border bg-card p-5 shadow-[var(--shadow-xs)] lg:sticky lg:top-20"
          onSubmit={(e) => {
            e.preventDefault();
            if (end <= start) {
              toast.error("O fim deve ser depois do início");
              return;
            }
            add.mutate(undefined, { onSuccess: () => toast.success("Horário adicionado") });
          }}
        >
          <h3 className="font-display text-base font-bold">Adicionar horário de atendimento</h3>
          <p className="text-xs text-muted-foreground">
            Defina em quais dias e janelas você atende para o mapa calcular os furos livres.
          </p>
          <Select value={weekday} onValueChange={setWeekday}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {WEEKDAYS.map((n, i) => (
                <SelectItem key={n} value={String(i)}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="grid grid-cols-2 gap-2">
            <Input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
            <Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
          <Button className="w-full">
            <Plus className="size-4" />
            Adicionar janela
          </Button>
        </form>
      </div>
    </div>
  );
}
