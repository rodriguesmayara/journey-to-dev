import { useState } from "react";
import { CalendarX } from "lucide-react";
import { addDays } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WEEKDAYS, sameDay, type Availability, type Lesson, type Student } from "@/lib/data";
import { cn } from "@/lib/utils";
import { LessonForm } from "./LessonForm";
import { LessonCard } from "./LessonCard";
import { LessonFilters } from "./LessonFilters";
import { ALL, filterLessons, pendingMakeups } from "@/lib/reports";

export function AgendaTab({
  students,
  lessons: allLessons,
  availability,
}: {
  students: Student[];
  lessons: Lesson[];
  availability: Availability[];
}) {
  const [weeks, setWeeks] = useState(3);
  const [filter, setFilter] = useState({ studentId: ALL, instrument: ALL });
  const lessons = filterLessons(allLessons, students, filter);
  const makeups = pendingMakeups(allLessons);
  const filtering = filter.studentId !== ALL || filter.instrument !== ALL;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(today, i));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold">Próximas {weeks} semanas</h2>
        <div className="flex flex-wrap gap-2">
          <LessonFilters students={students} value={filter} onChange={setFilter} />
          <Select value={String(weeks)} onValueChange={(v) => setWeeks(Number(v))}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4, 6].map((w) => (
                <SelectItem key={w} value={String(w)}>
                  {w} semana{w > 1 ? "s" : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <LessonForm students={students} lessons={allLessons} />
        </div>
      </div>
      {makeups > 0 && (
        <p className="rounded-lg border border-accent/40 bg-accent/10 p-3 text-sm">
          <strong>{makeups}</strong> aula(s) cancelada(s) aguardando reposição. Agende a reposição e
          marque “Reposição feita” na aula cancelada.
        </p>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {days.map((d) => {
          const dayLessons = lessons.filter((l) => sameDay(new Date(l.starts_at), d));
          const slots = availability.filter((a) => a.weekday === d.getDay());
          if (!dayLessons.length && (filtering || !slots.length)) return null;
          const isToday = sameDay(d, new Date());
          return (
            <div
              key={d.toISOString()}
              className={cn(
                "min-w-0 rounded-2xl border bg-card p-4 shadow-[var(--shadow-xs)]",
                isToday && "ring-2 ring-accent",
              )}
            >
              <div className="mb-3 flex items-baseline justify-between">
                <span className="font-display font-semibold">
                  {WEEKDAYS[d.getDay()]},{" "}
                  {d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}
                </span>
                {slots.length > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {slots
                      .map((s) => `${s.start_time.slice(0, 5)}–${s.end_time.slice(0, 5)}`)
                      .join(" · ")}
                  </span>
                )}
              </div>
              {dayLessons.length === 0 ? (
                <p className="rounded-xl border border-dashed p-3 text-center text-sm text-muted-foreground">
                  Dia livre para agendar
                </p>
              ) : (
                <ul className="space-y-2">
                  {dayLessons.map((lesson) => (
                    <LessonCard
                      key={lesson.id}
                      lesson={lesson}
                      students={students}
                      lessons={allLessons}
                    />
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
      {availability.length === 0 && lessons.length === 0 && (
        <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
          <CalendarX className="mx-auto mb-3 size-10 text-muted-foreground/60" />
          <p>Nenhuma aula por aqui ainda.</p>
          <p className="text-sm">Cadastre alunos e horários e toque em “Nova aula”.</p>
        </div>
      )}
    </div>
  );
}
