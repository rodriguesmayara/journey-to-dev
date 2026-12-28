import { useState } from "react";
import { toast } from "sonner";
import { Check, X, NotebookPen, Trash2, Ban, RotateCcw, MessageCircle, Users } from "lucide-react";
import { StudentAvatar } from "@/lib/avatar";
import { reminderText, whatsappLink } from "@/lib/whatsapp";
import { MAKEUP_DONE_TAG, needsMakeup } from "@/lib/reports";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { STATUS_LABEL, useSave, type Lesson, type LessonStatus, type Student } from "@/lib/data";
import { LessonForm } from "./LessonForm";

const fmtTime = (d: Date) => d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

const statusClass: Record<LessonStatus, string> = {
  agendada: "bg-status-scheduled text-status-scheduled-foreground",
  presente: "bg-status-present text-status-present-foreground",
  falta: "bg-status-absent text-status-absent-foreground",
  cancelada: "bg-status-cancelled text-status-cancelled-foreground line-through",
};

export function LessonCard({
  lesson,
  students,
  lessons,
}: {
  lesson: Lesson;
  students: Student[];
  lessons: Lesson[];
}) {
  const student = students.find((student) => student.id === lesson.student_id);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const update = useSave<{ status?: LessonStatus; progress_score?: number | null; notes?: string }>(
    "lessons",
    (values) => supabase.from("lessons").update(values).eq("id", lesson.id),
  );
  const remove = useSave<void>("lessons", () =>
    supabase.from("lessons").delete().eq("id", lesson.id),
  );
  const past = new Date(lesson.starts_at) < new Date();
  const start = new Date(lesson.starts_at);
  const end = new Date(start.getTime() + lesson.duration_min * 60000);
  const isGroup = !!student?.plan_type.startsWith("grupo");
  const canRemind = lesson.status === "agendada" && !past && !!student?.phone;
  return (
    <li className="min-w-0 rounded-xl border bg-card p-3 shadow-[var(--shadow-xs)]">
      <div className="flex items-start gap-3">
        <div className="tnum w-12 shrink-0 border-r pr-2 text-right leading-tight">
          <div className="text-sm font-bold">{fmtTime(start)}</div>
          <div className="text-[11px] text-muted-foreground">{fmtTime(end)}</div>
        </div>
        <StudentAvatar name={student?.name ?? "?"} path={student?.photo_url} className="size-9" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="truncate text-sm font-semibold">
              {student?.name ?? "Aluno não encontrado"}
            </div>
            <Badge className={`shrink-0 border-0 ${statusClass[lesson.status]}`}>
              {STATUS_LABEL[lesson.status]}
            </Badge>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1">
            {(student?.instruments.length
              ? student.instruments
              : [student?.instrument].filter(Boolean)
            ).map((name) => (
              <span
                key={name}
                className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium"
              >
                {name}
              </span>
            ))}
            <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
              {isGroup ? (
                <>
                  <Users className="size-3" />
                  Grupo
                </>
              ) : (
                "Individual"
              )}
            </span>
            {needsMakeup(lesson) && (
              <Badge variant="outline" className="border-accent text-accent">
                Repor aula
              </Badge>
            )}
            {lesson.student_confirmation === "confirmado" && (
              <Badge className="border-0 bg-status-present text-status-present-foreground">
                Aluno confirmou
              </Badge>
            )}
            {lesson.student_confirmation === "nao_vai" && (
              <Badge className="border-0 bg-warning text-warning-foreground">
                Avisou que não vai
              </Badge>
            )}
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-1">
        {(lesson.status === "agendada" || past) && (
          <>
            <Button
              size="sm"
              variant="outline"
              className="h-7"
              disabled={update.isPending}
              onClick={() =>
                update.mutate(
                  { status: "presente" },
                  { onError: () => toast.error("Não foi possível marcar presença") },
                )
              }
            >
              <Check className="size-3" />
              Presente
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-7"
              disabled={update.isPending}
              onClick={() =>
                update.mutate(
                  { status: "falta", progress_score: null },
                  { onError: () => toast.error("Não foi possível marcar falta") },
                )
              }
            >
              <X className="size-3" />
              Falta
            </Button>
            {lesson.status === "presente" && (
              <Select
                value={lesson.progress_score ? String(lesson.progress_score) : ""}
                onValueChange={(value) =>
                  update.mutate({ status: "presente", progress_score: Number(value) })
                }
              >
                <SelectTrigger className="h-7 w-28 text-xs">
                  <SelectValue placeholder="Evolução" />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((value) => (
                    <SelectItem key={value} value={String(value)}>
                      {"★".repeat(value)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </>
        )}
        {lesson.status === "agendada" && (
          <Button
            size="sm"
            variant="outline"
            className="h-7"
            disabled={update.isPending}
            onClick={() =>
              update.mutate(
                { status: "cancelada", progress_score: null },
                {
                  onSuccess: () => toast.success("Aula cancelada — ficará pendente de reposição"),
                  onError: () => toast.error("Não foi possível cancelar"),
                },
              )
            }
          >
            <Ban className="size-3" />
            Cancelar
          </Button>
        )}
        {lesson.status === "cancelada" && (
          <Button
            size="sm"
            variant="outline"
            className="h-7"
            disabled={update.isPending}
            onClick={() =>
              update.mutate({
                notes: needsMakeup(lesson)
                  ? `${lesson.notes} ${MAKEUP_DONE_TAG}`.trim()
                  : lesson.notes.replace(MAKEUP_DONE_TAG, "").trim(),
              })
            }
          >
            <RotateCcw className="size-3" />
            {needsMakeup(lesson) ? "Reposição feita" : "Desfazer reposição"}
          </Button>
        )}
        {needsMakeup(lesson) && (
          <LessonForm makeupFor={lesson} students={students} lessons={lessons} />
        )}
        {canRemind && student && (
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-7 border-whatsapp/40 text-whatsapp hover:text-whatsapp"
            title="Enviar lembrete pelo WhatsApp"
          >
            <a
              href={whatsappLink(
                student.phone,
                reminderText(student.name, start, student.instrument),
              )}
              target="_blank"
              rel="noreferrer"
              aria-label="Enviar lembrete pelo WhatsApp"
            >
              <MessageCircle className="size-3" />
            </a>
          </Button>
        )}
        <LessonNotes lesson={lesson} />
        {lesson.status === "agendada" && (
          <>
            <LessonForm lesson={lesson} students={students} lessons={lessons} />
            <AlertDialog
              open={deleteOpen}
              onOpenChange={(value) => {
                if (!remove.isPending) setDeleteOpen(value);
              }}
            >
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-destructive"
                  aria-label="Excluir aula"
                  title="Excluir aula"
                >
                  <Trash2 className="size-3" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Excluir aula agendada?</AlertDialogTitle>
                  <AlertDialogDescription>
                    A aula de {student?.name} em{" "}
                    {new Date(lesson.starts_at).toLocaleString("pt-BR", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}{" "}
                    e suas observações serão excluídas definitivamente. O cadastro do aluno e os
                    pagamentos serão mantidos.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={remove.isPending}>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    disabled={remove.isPending}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    onClick={(event) => {
                      event.preventDefault();
                      remove.mutate(undefined, {
                        onSuccess: () => {
                          setDeleteOpen(false);
                          toast.success("Aula excluída");
                        },
                        onError: () => toast.error("Não foi possível excluir a aula"),
                      });
                    }}
                  >
                    {remove.isPending ? "Excluindo…" : "Excluir aula"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        )}
      </div>
      {lesson.topic && <p className="mt-2 text-xs font-medium">{lesson.topic}</p>}
      {lesson.shared_notes && (
        <p className="mt-1.5 break-words text-xs text-foreground">
          <span className="font-semibold text-accent">Para o aluno:</span> {lesson.shared_notes}
        </p>
      )}
      {lesson.notes && (
        <p className="mt-1.5 break-words text-xs italic text-muted-foreground">“{lesson.notes}”</p>
      )}
    </li>
  );
}

function LessonNotes({ lesson }: { lesson: Lesson }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(lesson.notes);
  const [sharedNotes, setSharedNotes] = useState(lesson.shared_notes ?? "");
  const [topic, setTopic] = useState(lesson.topic);
  const save = useSave<void>("lessons", () =>
    supabase
      .from("lessons")
      .update({ notes, shared_notes: sharedNotes, topic })
      .eq("id", lesson.id),
  );
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (value) {
          setNotes(lesson.notes);
          setSharedNotes(lesson.shared_notes ?? "");
          setTopic(lesson.topic);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-7">
          <NotebookPen className="size-3" />
          Observações
        </Button>
      </DialogTrigger>
      <DialogContent
        className="max-h-[90svh] overflow-y-auto"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Observações da aula</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate(undefined, {
              onSuccess: () => {
                toast.success("Observações salvas");
                setOpen(false);
              },
              onError: () => toast.error("Erro ao salvar"),
            });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="lesson-topic">Conteúdo trabalhado</Label>
            <Input
              id="lesson-topic"
              placeholder="Ex.: escala de Sol maior"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lesson-shared-notes">
              Anotações para o aluno (visível no Painel de Alunos)
            </Label>
            <Textarea
              id="lesson-shared-notes"
              rows={3}
              placeholder="Resumo da aula, dicas de estudo ou próximos passos..."
              value={sharedNotes}
              onChange={(event) => setSharedNotes(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="lesson-notes">Anotações privadas do professor</Label>
            <Textarea
              id="lesson-notes"
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>
          <Button className="w-full" disabled={save.isPending}>
            Salvar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
