import { useState } from "react";
import { addWeeks, format } from "date-fns";
import { ChevronLeft, ChevronRight, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WEEKDAYS, sameDay, type Lesson, type Student } from "@/lib/data";
import { historyDays, previousWeek } from "@/lib/scheduling";
import { LessonCard } from "./LessonCard";
import { LessonFilters } from "./LessonFilters";
import { ALL, filterLessons } from "@/lib/reports";

export function HistoryTab({ students, lessons }: { students: Student[]; lessons: Lesson[] }) {
  const now = new Date();
  const [date, setDate] = useState(() => format(previousWeek(now), "yyyy-MM-dd"));
  const [filter, setFilter] = useState({ studentId: ALL, instrument: ALL });
  const [mode, setMode] = useState<"day" | "week">("week");
  const days = historyDays(date, mode).filter((day) => day <= now);
  const pastLessons = filterLessons(lessons, students, filter).filter(
    (lesson) => new Date(lesson.starts_at) < now,
  );
  const visible = pastLessons.filter((lesson) =>
    days.some((day) => sameDay(new Date(lesson.starts_at), day)),
  );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-xl font-bold">Histórico de aulas</h2>
        <div className="flex flex-wrap items-end gap-2">
          <div className="space-y-1.5">
            <Label htmlFor="history-date">Data</Label>
            <Input
              id="history-date"
              type="date"
              className="plan-date w-44"
              max={format(now, "yyyy-MM-dd")}
              value={date}
              onChange={(event) => {
                if (event.target.value) {
                  setDate(event.target.value);
                  setMode("day");
                }
              }}
            />
          </div>
          <Button
            variant="outline"
            onClick={() => {
              setDate(format(previousWeek(new Date()), "yyyy-MM-dd"));
              setMode("week");
            }}
          >
            <History className="size-4" />
            Semana anterior
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Ver semana mais antiga"
            title="Ver semana mais antiga"
            onClick={() => {
              setDate(format(addWeeks(new Date(`${date}T12:00`), -1), "yyyy-MM-dd"));
              setMode("week");
            }}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Ver semana mais recente"
            title="Ver semana mais recente"
            disabled={addWeeks(new Date(`${date}T12:00`), 1) > now}
            onClick={() => {
              setDate(format(addWeeks(new Date(`${date}T12:00`), 1), "yyyy-MM-dd"));
              setMode("week");
            }}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
      <LessonFilters students={students} value={filter} onChange={setFilter} />
      <div className="flex flex-wrap justify-between gap-2 text-sm text-muted-foreground">
        <span>
          {mode === "week"
            ? `${format(days[0] ?? new Date(`${date}T12:00`), "dd/MM/yyyy")} – ${format(days[days.length - 1] ?? new Date(`${date}T12:00`), "dd/MM/yyyy")}`
            : format(new Date(`${date}T12:00`), "dd/MM/yyyy")}
        </span>
        <span>
          {visible.length} aulas · {visible.filter((lesson) => lesson.status === "presente").length}{" "}
          presenças · {visible.filter((lesson) => lesson.status === "falta").length} faltas
        </span>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {days.map((day) => {
          const dayLessons = pastLessons.filter((lesson) =>
            sameDay(new Date(lesson.starts_at), day),
          );
          return (
            <section key={day.toISOString()} className="min-w-0 rounded-lg border bg-card p-4">
              <h3 className="mb-3 font-display font-semibold">
                {WEEKDAYS[day.getDay()]}, {format(day, "dd/MM")}
              </h3>
              {dayLessons.length ? (
                <ul className="space-y-2">
                  {dayLessons.map((lesson) => (
                    <LessonCard
                      key={lesson.id}
                      lesson={lesson}
                      lessons={lessons}
                      students={students}
                    />
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">Nenhuma aula nesta data.</p>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
