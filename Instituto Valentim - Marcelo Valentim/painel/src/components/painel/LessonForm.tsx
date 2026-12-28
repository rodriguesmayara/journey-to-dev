import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Plus, Pencil, CalendarPlus } from "lucide-react";
import { MAKEUP_DONE_TAG } from "@/lib/reports";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSave, type Lesson, type Student } from "@/lib/data";
import { lessonOccurrences, lessonSaveError, scheduleConflict } from "@/lib/scheduling";

export function LessonForm({
  students,
  lessons,
  lesson,
  makeupFor,
}: {
  students: Student[];
  lessons: Lesson[];
  lesson?: Lesson;
  makeupFor?: Lesson;
}) {
  const [open, setOpen] = useState(false);
  const [studentId, setStudentId] = useState(lesson?.student_id ?? makeupFor?.student_id ?? "");
  const [date, setDate] = useState(lesson ? format(new Date(lesson.starts_at), "yyyy-MM-dd") : "");
  const [time, setTime] = useState(lesson ? format(new Date(lesson.starts_at), "HH:mm") : "");
  const [duration, setDuration] = useState(lesson?.duration_min ?? makeupFor?.duration_min ?? 50);
  const [repeat, setRepeat] = useState(1);
  const [warning, setWarning] = useState("");
  const groupIds = new Set(
    students.filter((s) => s.plan_type.startsWith("grupo")).map((s) => s.id),
  );
  const group = { isGroup: (id: string) => groupIds.has(id), studentId };
  const save = useSave<void>("lessons", async () => {
    const dates = lessonOccurrences(date, time, lesson || makeupFor ? 1 : repeat);
    const firstStart = dates[0];
    if (!firstStart) return { error: new Error("Selecione uma data válida") };
    const fresh = await supabase.from("lessons").select("*");
    if (fresh.error) return { error: fresh.error };
    const conflictDate = dates.find((start) =>
      scheduleConflict(fresh.data, start, duration, lesson?.id, group),
    );
    if (conflictDate) return { error: { code: "23P01" } };
    if (lesson)
      return supabase
        .from("lessons")
        .update({ student_id: studentId, starts_at: firstStart, duration_min: duration })
        .eq("id", lesson.id);
    if (makeupFor) {
      const created = await supabase.from("lessons").insert({
        student_id: studentId,
        starts_at: firstStart,
        duration_min: duration,
        topic: "Reposição",
      });
      if (created.error) return created;
      return supabase
        .from("lessons")
        .update({ notes: `${makeupFor.notes} ${MAKEUP_DONE_TAG}`.trim() })
        .eq("id", makeupFor.id);
    }
    return supabase
      .from("lessons")
      .insert(
        dates.map((starts_at) => ({ student_id: studentId, starts_at, duration_min: duration })),
      );
  });

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setWarning("");
    const conflict = lessonOccurrences(date, time, lesson || makeupFor ? 1 : repeat).find((start) =>
      scheduleConflict(lessons, start, duration, lesson?.id, group),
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
          lesson ? "Aula atualizada" : makeupFor ? "Reposição agendada" : "Aula agendada",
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
        setWarning("");
        if (value && lesson) {
          setStudentId(lesson.student_id);
          setDate(format(new Date(lesson.starts_at), "yyyy-MM-dd"));
          setTime(format(new Date(lesson.starts_at), "HH:mm"));
          setDuration(lesson.duration_min);
        }
      }}
    >
      <DialogTrigger asChild>
        {makeupFor ? (
          <Button size="sm" variant="outline" className="h-7">
            <CalendarPlus className="size-3" />
            Agendar reposição
          </Button>
        ) : lesson ? (
          <Button
            size="sm"
            variant="outline"
            className="h-7"
            aria-label="Editar aula"
            title="Editar aula"
          >
            <Pencil className="size-3" />
          </Button>
        ) : (
          <Button disabled={!students.some((student) => student.active)}>
            <Plus className="size-4" />
            Nova aula
          </Button>
        )}
      </DialogTrigger>
      <DialogContent
        className="max-h-[90svh] overflow-y-auto"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>
            {lesson ? "Editar aula" : makeupFor ? "Agendar reposição" : "Agendar aula"}
          </DialogTitle>
        </DialogHeader>
        <form className="space-y-3" onSubmit={submit}>
          <div className="space-y-1.5">
            <Label>Aluno</Label>
            <Select value={studentId} onValueChange={setStudentId}>
              <SelectTrigger aria-label="Aluno">
                <SelectValue placeholder="Escolha o aluno" />
              </SelectTrigger>
              <SelectContent>
                {students
                  .filter((student) => student.active || student.id === lesson?.student_id)
                  .map((student) => (
                    <SelectItem key={student.id} value={student.id}>
                      {student.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="lesson-date">Data</Label>
              <Input
                id="lesson-date"
                className="plan-date"
                type="date"
                required
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="lesson-time">Horário</Label>
              <Input
                id="lesson-time"
                type="time"
                required
                value={time}
                onChange={(event) => setTime(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lesson-duration">Duração (min)</Label>
              <Input
                id="lesson-duration"
                type="number"
                required
                min={15}
                step={1}
                value={duration}
                onChange={(event) => setDuration(Number(event.target.value))}
              />
            </div>
            {!lesson && !makeupFor && (
              <div className="space-y-1.5">
                <Label htmlFor="lesson-repeat">Repetir semanalmente</Label>
                <Input
                  id="lesson-repeat"
                  type="number"
                  required
                  min={1}
                  max={26}
                  step={1}
                  value={repeat}
                  onChange={(event) => setRepeat(Number(event.target.value))}
                />
              </div>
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
          <Button className="w-full" disabled={!studentId || save.isPending}>
            {save.isPending ? "Salvando…" : "Salvar"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
