import { useState } from "react";
import { format } from "date-fns";
import { CalendarClock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useSave, type Lesson, type Student } from "@/lib/data";
import {
  lessonOccurrences,
  lessonSaveError,
  scheduleConflict,
  upcomingScheduledLessons,
} from "@/lib/scheduling";

export function RescheduleSeriesDialog({
  student,
  allLessons,
  students,
}: {
  student: Student;
  allLessons: Lesson[];
  students: Student[];
}) {
  const [open, setOpen] = useState(false);
  const [fromDate, setFromDate] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [newDate, setNewDate] = useState(() => format(new Date(), "yyyy-MM-dd"));
  const [newTime, setNewTime] = useState("");
  const [duration, setDuration] = useState(50);
  const [repeat, setRepeat] = useState(4);
  const [warning, setWarning] = useState("");

  const toRemove = upcomingScheduledLessons(allLessons, student.id, fromDate);
  const removeIds = new Set(toRemove.map((lesson) => lesson.id));
  const groupIds = new Set(
    students.filter((s) => s.plan_type.startsWith("grupo")).map((s) => s.id),
  );
  const group = { isGroup: (id: string) => groupIds.has(id), studentId: student.id };

  const save = useSave<void>("lessons", async () => {
    const newDates = lessonOccurrences(newDate, newTime, repeat);
    if (!newDates.length) return { error: new Error("Selecione uma data e horário válidos") };

    const fresh = await supabase.from("lessons").select("*");
    if (fresh.error) return { error: fresh.error };

    const freshToRemove = upcomingScheduledLessons(fresh.data, student.id, fromDate);
    const freshRemoveIds = freshToRemove.map((lesson) => lesson.id);
    const freshRemoveSet = new Set(freshRemoveIds);
    const remainingLessons = fresh.data.filter((lesson) => !freshRemoveSet.has(lesson.id));

    const conflictDate = newDates.find((start) =>
      scheduleConflict(remainingLessons, start, duration, undefined, group),
    );
    if (conflictDate) return { error: { code: "23P01" } };

    if (freshRemoveIds.length > 0) {
      const removed = await supabase.from("lessons").delete().in("id", freshRemoveIds);
      if (removed.error) return removed;
    }

    return supabase
      .from("lessons")
      .insert(
        newDates.map((starts_at) => ({
          student_id: student.id,
          starts_at,
          duration_min: duration,
        })),
      );
  });

  function initForm() {
    const today = format(new Date(), "yyyy-MM-dd");
    const currentUpcoming = upcomingScheduledLessons(allLessons, student.id, today);
    const first = currentUpcoming[0];
    setFromDate(today);
    setNewDate(first ? format(new Date(first.starts_at), "yyyy-MM-dd") : today);
    setNewTime(first ? format(new Date(first.starts_at), "HH:mm") : "");
    setDuration(first?.duration_min ?? 50);
    setRepeat(Math.min(26, Math.max(1, currentUpcoming.length || 4)));
    setWarning("");
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setWarning("");

    const remainingLessons = allLessons.filter((lesson) => !removeIds.has(lesson.id));
    const conflict = lessonOccurrences(newDate, newTime, repeat).find((start) =>
      scheduleConflict(remainingLessons, start, duration, undefined, group),
    );
    if (conflict) {
      setWarning(
        `Já existe uma aula nesse horário (${format(new Date(conflict), "dd/MM/yyyy HH:mm")}). Escolha outro horário.`,
      );
      return;
    }

    save.mutate(undefined, {
      onSuccess: () => {
        toast.success(
          toRemove.length > 0
            ? `Horário atualizado: ${toRemove.length} aula(s) antiga(s) removida(s) e ${repeat} nova(s) agendada(s).`
            : `${repeat} nova(s) aula(s) agendada(s).`,
        );
        setOpen(false);
      },
      onError: (error) => setWarning(lessonSaveError(error)),
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (save.isPending) return;
        setOpen(value);
        if (value) initForm();
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <CalendarClock className="size-4" />
          Trocar horário
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Trocar horário recorrente</DialogTitle>
          <DialogDescription>
            Remove apenas as aulas futuras agendadas de {student.name} e cria a nova recorrência
            sem apagar o histórico de presenças, faltas, cancelamentos ou pagamentos.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
          <div className="space-y-1.5">
            <Label htmlFor="reschedule-from">Cancelar recorrência antiga a partir de</Label>
            <Input
              id="reschedule-from"
              className="plan-date"
              type="date"
              required
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="reschedule-date">Novo dia (1ª aula)</Label>
              <Input
                id="reschedule-date"
                className="plan-date"
                type="date"
                required
                value={newDate}
                onChange={(event) => setNewDate(event.target.value)}
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="reschedule-time">Novo horário</Label>
              <Input
                id="reschedule-time"
                type="time"
                required
                value={newTime}
                onChange={(event) => setNewTime(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reschedule-duration">Duração (min)</Label>
              <Input
                id="reschedule-duration"
                type="number"
                required
                min={15}
                step={1}
                value={duration}
                onChange={(event) => setDuration(Number(event.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reschedule-repeat">Repetir semanalmente</Label>
              <Input
                id="reschedule-repeat"
                type="number"
                required
                min={1}
                max={26}
                step={1}
                value={repeat}
                onChange={(event) => setRepeat(Number(event.target.value))}
              />
            </div>
          </div>

          <div className="rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
            {toRemove.length > 0 ? (
              <>
                Serão removidas <strong>{toRemove.length}</strong> aula(s) futura(s) agendada(s) e
                criadas <strong>{repeat}</strong> nova(s) aula(s) no novo horário. O histórico
                passado permanece intacto.
              </>
            ) : (
              <>
                Nenhuma aula futura agendada encontrada a partir dessa data. Serão criadas{" "}
                <strong>{repeat}</strong> nova(s) aula(s) no novo horário.
              </>
            )}
          </div>

          {warning && (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
            >
              {warning}
            </p>
          )}

          <Button className="w-full" disabled={save.isPending}>
            {save.isPending ? "Aplicando troca…" : "Confirmar troca de horário"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
