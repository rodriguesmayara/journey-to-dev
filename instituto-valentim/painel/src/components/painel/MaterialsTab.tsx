import { useState } from "react";
import { toast } from "sonner";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  Globe,
  ListChecks,
  Plus,
  Trash2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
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
import { INSTRUMENTS } from "@/lib/plans";
import { useSave, type Assignment, type Material, type Student } from "@/lib/data";
import { cn } from "@/lib/utils";

const MATERIAL_KINDS = ["PDF", "Cifra", "Partitura", "Áudio", "Vídeo", "Link"];
const MATERIAL_LEVELS = ["Todos", "Iniciante", "Intermediário", "Avançado"];

export function MaterialsTab({
  students,
  materials,
  assignments,
}: {
  students: Student[];
  materials: Material[];
  assignments: Assignment[];
}) {
  const [section, setSection] = useState<"materiais" | "licoes">("materiais");

  const removeMaterial = useSave<string>("materials", (id) =>
    supabase.from("materials").delete().eq("id", id),
  );
  const removeAssignment = useSave<string>("assignments", (id) =>
    supabase.from("assignments").delete().eq("id", id),
  );

  const activeStudents = students.filter((s) => s.active);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <Button
            variant={section === "materiais" ? "default" : "outline"}
            size="sm"
            onClick={() => setSection("materiais")}
          >
            <BookOpen className="size-4" />
            Materiais ({materials.length})
          </Button>
          <Button
            variant={section === "licoes" ? "default" : "outline"}
            size="sm"
            onClick={() => setSection("licoes")}
          >
            <ListChecks className="size-4" />
            Lições de casa ({assignments.length})
          </Button>
        </div>

        {section === "materiais" ? <MaterialForm /> : <AssignmentForm students={activeStudents} />}
      </div>

      {section === "materiais" ? (
        materials.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
            Nenhum material cadastrado ainda. Adicione links do Google Drive ou YouTube para
            compartilhar com seus alunos (e opcionalmente no site).
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {materials.map((m) => (
              <div
                key={m.id}
                className="flex flex-col justify-between rounded-xl border bg-card p-4 shadow-[var(--shadow-xs)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <Badge variant="secondary">{m.instrument}</Badge>
                      <Badge variant="outline">{m.kind}</Badge>
                      <Badge variant="outline">{m.level}</Badge>
                      {m.is_public && (
                        <Badge className="gap-1 border-0 bg-status-present text-status-present-foreground">
                          <Globe className="size-3" />
                          Site
                        </Badge>
                      )}
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-7 text-destructive"
                      aria-label="Excluir material"
                      onClick={() =>
                        removeMaterial.mutate(m.id, {
                          onSuccess: () => toast.success("Material excluído"),
                          onError: () => toast.error("Erro ao excluir"),
                        })
                      }
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                  <h3 className="mt-2 font-semibold">{m.title}</h3>
                  {m.description && (
                    <p className="mt-1 text-sm text-muted-foreground">{m.description}</p>
                  )}
                </div>
                <a
                  href={m.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                >
                  Abrir link do material
                  <ExternalLink className="size-3.5" />
                </a>
              </div>
            ))}
          </div>
        )
      ) : assignments.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Nenhuma lição de casa enviada ainda. Clique em “Nova lição” para passar uma tarefa a um
          aluno.
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => {
            const st = students.find((s) => s.id === a.student_id);
            return (
              <div
                key={a.id}
                className={cn(
                  "flex items-start justify-between gap-3 rounded-xl border bg-card p-4 shadow-[var(--shadow-xs)]",
                  a.completed && "opacity-70",
                )}
              >
                <div className="flex items-start gap-3">
                  {a.completed ? (
                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-status-present-foreground" />
                  ) : (
                    <Circle className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{a.title}</span>
                      <Badge variant="secondary">{st?.name ?? "Aluno"}</Badge>
                      {a.due_date && (
                        <span className="text-xs text-muted-foreground">
                          Até {new Date(a.due_date + "T12:00").toLocaleDateString("pt-BR")}
                        </span>
                      )}
                    </div>
                    {a.instructions && (
                      <p className="mt-1 text-sm text-muted-foreground">{a.instructions}</p>
                    )}
                    {a.material_url && (
                      <a
                        href={a.material_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                      >
                        Link de apoio
                        <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                </div>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-8 shrink-0 text-destructive"
                  aria-label="Excluir lição"
                  onClick={() =>
                    removeAssignment.mutate(a.id, {
                      onSuccess: () => toast.success("Lição excluída"),
                      onError: () => toast.error("Erro ao excluir"),
                    })
                  }
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MaterialForm() {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [instrument, setInstrument] = useState("Geral");
  const [kind, setKind] = useState("PDF");
  const [level, setLevel] = useState("Todos");
  const [url, setUrl] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const save = useSave<void>("materials", () =>
    supabase.from("materials").insert({
      title: title.trim(),
      instrument,
      kind,
      level,
      url: url.trim(),
      description: description.trim(),
      is_public: isPublic,
    }),
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate(undefined, {
      onSuccess: () => {
        toast.success("Material salvo");
        setTitle("");
        setUrl("");
        setDescription("");
        setIsPublic(false);
        setOpen(false);
      },
      onError: () => toast.error("Não foi possível salvar o material"),
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="size-4" />
          Novo material
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Cadastrar material (Drive / YouTube)</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="mat-title">Título *</Label>
            <Input
              id="mat-title"
              required
              placeholder="Ex.: Exercícios de independência das mãos"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1.5">
              <Label>Instrumento</Label>
              <Select value={instrument} onValueChange={setInstrument}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Geral">Geral</SelectItem>
                  {INSTRUMENTS.map((inst) => (
                    <SelectItem key={inst} value={inst}>
                      {inst}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <Select value={kind} onValueChange={setKind}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MATERIAL_KINDS.map((k) => (
                    <SelectItem key={k} value={k}>
                      {k}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Nível</Label>
              <Select value={level} onValueChange={setLevel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MATERIAL_LEVELS.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="mat-url">Link (Google Drive, YouTube, etc.) *</Label>
            <Input
              id="mat-url"
              type="url"
              required
              placeholder="https://drive.google.com/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="mat-desc">Descrição curta</Label>
            <Textarea
              id="mat-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex items-center justify-between rounded-lg border p-3">
            <div className="pr-3">
              <Label htmlFor="mat-public" className="text-sm font-medium">
                Exibir também no site (/materiais)
              </Label>
              <p className="text-xs text-muted-foreground">
                Se desligado, fica visível apenas para seus alunos logados.
              </p>
            </div>
            <Switch id="mat-public" checked={isPublic} onCheckedChange={setIsPublic} />
          </div>
          <Button className="w-full" disabled={save.isPending}>
            {save.isPending ? "Salvando…" : "Salvar material"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AssignmentForm({ students }: { students: Student[] }) {
  const [open, setOpen] = useState(false);
  const [studentId, setStudentId] = useState("");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [materialUrl, setMaterialUrl] = useState("");
  const [dueDate, setDueDate] = useState("");

  const save = useSave<void>("assignments", () =>
    supabase.from("assignments").insert({
      student_id: studentId,
      title: title.trim(),
      instructions: instructions.trim(),
      material_url: materialUrl.trim(),
      due_date: dueDate || null,
    }),
  );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    save.mutate(undefined, {
      onSuccess: () => {
        toast.success("Lição de casa enviada");
        setTitle("");
        setInstructions("");
        setMaterialUrl("");
        setDueDate("");
        setOpen(false);
      },
      onError: () => toast.error("Erro ao enviar lição"),
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" disabled={students.length === 0}>
          <Plus className="size-4" />
          Nova lição
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Enviar lição de casa</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5">
            <Label>Aluno *</Label>
            <Select value={studentId} onValueChange={setStudentId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o aluno" />
              </SelectTrigger>
              <SelectContent>
                {students.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ass-title">Título da tarefa *</Label>
            <Input
              id="ass-title"
              required
              placeholder="Ex.: Praticar compassos 1 a 16 em 70 bpm"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ass-inst">Orientações</Label>
            <Textarea
              id="ass-inst"
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="ass-url">Link de material (opcional)</Label>
              <Input
                id="ass-url"
                type="url"
                placeholder="https://drive.google.com/..."
                value={materialUrl}
                onChange={(e) => setMaterialUrl(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ass-due">Para quando (opcional)</Label>
              <Input
                id="ass-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>
          <Button className="w-full" disabled={!studentId || save.isPending}>
            {save.isPending ? "Enviando…" : "Enviar lição"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
