import { useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Camera,
  Eye,
  Mail,
  Users,
  MessageCircle,
  Plus,
  TrendingUp,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { attendanceRate, nextLessonText, whatsappLink } from "@/lib/whatsapp";
import { STATUS_LABEL, useSave, type Lesson, type Student } from "@/lib/data";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  INSTRUMENTS,
  MENTORING,
  PLANS,
  planExpiry,
  planPrice,
  type Mentoring,
  type PlanType,
} from "@/lib/plans";
import { StudentAvatar } from "@/lib/avatar";
import { RescheduleSeriesDialog } from "./RescheduleSeriesDialog";

const instr = (s: Student) => (s.instruments?.length ? s.instruments.join(", ") : s.instrument);
const fmtDate = (d: string | null) =>
  d ? new Date(d + "T12:00").toLocaleDateString("pt-BR") : "—";

function PlanBadge({ student }: { student: Student }) {
  const label = PLANS[student.plan_type as PlanType]?.label ?? student.plan_type;
  if (student.plan_type === "nenhum" || !student.plan_expires)
    return (
      <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium">{label}</span>
    );
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const days = Math.round(
    (new Date(student.plan_expires + "T12:00").getTime() - today.getTime()) / 864e5,
  );
  const tone =
    days < 0
      ? "bg-status-absent text-status-absent-foreground"
      : days <= 30
        ? "bg-warning text-warning-foreground"
        : "bg-status-present text-status-present-foreground";
  const text =
    days < 0 ? `vencido há ${-days} dia(s)` : days === 0 ? "vence hoje" : `vence em ${days} dia(s)`;
  return (
    <span className={cn("tnum rounded-full px-2 py-0.5 text-[11px] font-medium", tone)}>
      {label} · {text}
    </span>
  );
}

export function StudentsTab({ students, lessons }: { students: Student[]; lessons: Lesson[] }) {
  const [selected, setSelected] = useState<string | null>(students[0]?.id ?? null);
  const [editing, setEditing] = useState<Partial<Student> | null>(null);
  const current = students.find((s) => s.id === selected);

  return (
    <div className="grid gap-6 md:grid-cols-[300px_1fr]">
      <div className="space-y-2">
        <Button
          className="w-full"
          onClick={() =>
            setEditing({ active: true, instruments: [], plan_type: "mensal", mentoring: "nao" })
          }
        >
          <Plus className="size-4" />
          Novo aluno
        </Button>
        {students.map((s) => {
          const rate = attendanceRate(
            lessons.filter((l) => l.student_id === s.id).map((l) => l.status),
          );
          return (
            <button
              key={s.id}
              onClick={() => setSelected(s.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl border bg-card p-3 text-left shadow-[var(--shadow-xs)] transition hover:border-accent/50",
                selected === s.id && "border-accent ring-1 ring-accent",
                !s.active && "opacity-60",
              )}
            >
              <StudentAvatar name={s.name} path={s.photo_url} />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-2">
                  <span className="font-semibold truncate">{s.name}</span>
                  <span className="tnum shrink-0 text-xs font-semibold text-muted-foreground">
                    {rate === null ? "—" : `${rate}%`}
                  </span>
                </div>
                <div className="truncate text-xs text-muted-foreground">{instr(s)}</div>
                <div className="mt-1.5 flex flex-wrap items-center gap-1">
                  <PlanBadge student={s} />
                </div>
                {rate !== null && (
                  <div
                    className="mt-2 h-1 overflow-hidden rounded-full bg-muted"
                    aria-label={`Presença ${rate}%`}
                  >
                    <div className="h-full rounded-full bg-success" style={{ width: `${rate}%` }} />
                  </div>
                )}
              </div>
            </button>
          );
        })}
        {students.length === 0 && (
          <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            <Users className="mx-auto mb-2 size-8 text-muted-foreground/60" />
            Nenhum aluno ainda. Toque em “Novo aluno” para começar.
          </div>
        )}
      </div>
      {current ? (
        <StudentDetail
          student={current}
          lessons={lessons.filter((l) => l.student_id === current.id)}
          allLessons={lessons}
          students={students}
          onEdit={() => setEditing(current)}
        />
      ) : (
        <div />
      )}
      {editing && <StudentForm initial={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function StudentDetail({
  student,
  lessons,
  allLessons,
  students,
  onEdit,
}: {
  student: Student;
  lessons: Lesson[];
  allLessons: Lesson[];
  students: Student[];
  onEdit: () => void;
}) {
  const past = lessons.filter(
    (l) => new Date(l.starts_at) <= new Date() || l.status !== "agendada",
  );
  const rate = attendanceRate(past.map((l) => l.status));
  const presents = past.filter((l) => l.status === "presente").length;
  const absences = past.filter((l) => l.status === "falta").length;
  const upcoming = lessons.filter(
    (l) => l.status === "agendada" && new Date(l.starts_at) > new Date(),
  ).length;
  const nextLesson = lessons
    .filter((l) => l.status === "agendada" && new Date(l.starts_at) > new Date())
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
  const scored = past
    .filter((l) => l.progress_score)
    .map((l) => ({
      data: new Date(l.starts_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
      nota: l.progress_score,
    }));
  const avg = scored.length
    ? (scored.reduce((a, b) => a + (b.nota ?? 0), 0) / scored.length).toFixed(1)
    : "—";
  const half = Math.floor(scored.length / 2);
  const trend =
    scored.length >= 4
      ? scored.slice(half).reduce((a, b) => a + (b.nota ?? 0), 0) / (scored.length - half) -
        scored.slice(0, half).reduce((a, b) => a + (b.nota ?? 0), 0) / half
      : null;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-4">
            <StudentAvatar
              name={student.name}
              path={student.photo_url}
              className="size-16 text-xl"
            />
            <div>
              <h2 className="font-display text-2xl font-bold">{student.name}</h2>
              <p className="text-sm text-muted-foreground">
                {instr(student)} · {student.phone || "sem telefone"}
              </p>
              {student.email && (
                <p className="text-xs text-muted-foreground">
                  {student.email} ·{" "}
                  {student.user_id ? "Acesso ao painel ativo" : "Aguardando primeiro acesso"}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-2">
            <Button size="sm" variant="outline" asChild>
              <Link to="/aluno" search={{ alunoId: student.id }}>
                <Eye className="size-4" />
                Ver como aluno
              </Link>
            </Button>
            {student.email && (
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  const { error } = await supabase.auth.signInWithOtp({
                    email: student.email.trim(),
                    options: {
                      shouldCreateUser: true,
                      emailRedirectTo: `${window.location.origin}/auth?definir-senha=1`,
                    },
                  });
                  if (error) {
                    toast.error("Não foi possível enviar o convite por e-mail.");
                    return;
                  }
                  toast.success(`Link de acesso enviado para ${student.email}`);
                }}
              >
                <Mail className="size-4" />
                {student.user_id ? "Reenviar acesso" : "Convidar aluno"}
              </Button>
            )}
            {student.phone && nextLesson ? (
              <Button
                size="sm"
                className="bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90"
                asChild
              >
                <a
                  href={whatsappLink(
                    student.phone,
                    nextLessonText(
                      student.name,
                      new Date(nextLesson.starts_at),
                      student.instrument,
                    ),
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle className="size-4" />
                  Lembrar aula
                </a>
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                disabled
                title={
                  !student.phone
                    ? "Cadastre o telefone do aluno"
                    : "Nenhuma aula agendada para este aluno"
                }
              >
                <MessageCircle className="size-4" />
                Lembrar aula
              </Button>
            )}
            <RescheduleSeriesDialog
              student={student}
              allLessons={allLessons}
              students={students}
            />
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Pencil className="size-4" />
              Editar
            </Button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-muted px-2.5 py-1">
            Plano: {PLANS[student.plan_type as PlanType]?.label ?? student.plan_type}
          </span>
          {student.plan_type !== "nenhum" && (
            <span
              className={cn(
                "rounded-full px-2.5 py-1",
                student.plan_expires && student.plan_expires < new Date().toISOString().slice(0, 10)
                  ? "bg-destructive/15 text-destructive"
                  : "bg-muted",
              )}
            >
              Validade: {fmtDate(student.plan_expires)}
            </span>
          )}
          {student.payment_day && (
            <span className="rounded-full bg-muted px-2.5 py-1">
              Paga todo dia {student.payment_day}
            </span>
          )}
          <span className="rounded-full bg-muted px-2.5 py-1">
            Mentoria: {MENTORING[student.mentoring as Mentoring] ?? student.mentoring}
          </span>
        </div>
        {student.notes && <p className="mt-3 text-sm">{student.notes}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Frequência" value={rate === null ? "—" : `${rate}%`} />
        <Kpi label="Presenças / Faltas" value={`${presents} / ${absences}`} />
        <Kpi label="Evolução média" value={`${avg} ★`} />
        <Kpi label="Próximas aulas" value={upcoming} />
      </div>
      {rate !== null && (
        <div className="rounded-xl border bg-card p-4">
          <div className="mb-2 flex justify-between text-sm">
            <span>Frequência</span>
            <span>{rate}%</span>
          </div>
          <Progress value={rate} />
        </div>
      )}
      <MonthlySummary lessons={past} />
      <div className="rounded-xl border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold flex items-center gap-2">
            <TrendingUp className="size-4 text-accent" />
            Evolução por aula
          </h3>
          {trend !== null && (
            <span className={cn("text-sm", trend >= 0 ? "text-success" : "text-destructive")}>
              {trend >= 0 ? "Em progresso" : "Em queda"} ({trend >= 0 ? "+" : ""}
              {trend.toFixed(1)})
            </span>
          )}
        </div>
        {scored.length < 2 ? (
          <p className="text-sm text-muted-foreground">
            Avalie a evolução nas aulas com presença (na Agenda) para ver o gráfico.
          </p>
        ) : (
          <div className="h-48">
            <ResponsiveContainer>
              <LineChart data={scored}>
                <XAxis dataKey="data" fontSize={12} />
                <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} fontSize={12} width={24} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="nota"
                  stroke="var(--accent)"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
      <div className="rounded-xl border bg-card p-4">
        <h3 className="mb-2 font-semibold">Histórico</h3>
        <ul className="divide-y text-sm">
          {[...lessons]
            .reverse()
            .slice(0, 15)
            .map((l) => (
              <li key={l.id} className="flex flex-wrap justify-between py-2">
                <span>
                  {new Date(l.starts_at).toLocaleString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span className="text-muted-foreground">
                  {STATUS_LABEL[l.status]}
                  {l.progress_score ? ` · ${"★".repeat(l.progress_score)}` : ""}
                </span>
                {(l.topic || l.notes) && (
                  <span className="basis-full text-xs text-muted-foreground">
                    {[l.topic, l.notes].filter(Boolean).join(" — ")}
                  </span>
                )}
              </li>
            ))}
          {lessons.length === 0 && (
            <li className="py-2 text-muted-foreground">Sem aulas registradas.</li>
          )}
        </ul>
      </div>
    </div>
  );
}

function Kpi({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="font-display text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function StudentForm({ initial, onClose }: { initial: Partial<Student>; onClose: () => void }) {
  const [f, setF] = useState(initial);
  const [custom, setCustom] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();
  const remove = useMutation({
    mutationFn: async () => {
      if (!initial.id) throw new Error("Aluno não encontrado");
      const { error } = await supabase.rpc("delete_student_completely", {
        student_uuid: initial.id,
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      await Promise.all(
        ["students", "lessons", "payments"].map((key) => qc.invalidateQueries({ queryKey: [key] })),
      );
      toast.success("Aluno excluído definitivamente");
      onClose();
    },
    onError: () => toast.error("Não foi possível excluir o aluno. Tente novamente."),
  });
  const instruments = f.instruments ?? [];
  const save = useSave<void>("students", async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Sessão expirada");
    let photo_url: string | null = removePhoto ? null : (f.photo_url ?? null);

    if (removePhoto && f.photo_url) {
      await supabase.storage.from("avatars").remove([f.photo_url]);
    }
    if (photoFile) {
      const ext = photoFile.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("avatars")
        .upload(path, photoFile, { contentType: photoFile.type });
      if (upErr) throw upErr;
      if (f.photo_url) await supabase.storage.from("avatars").remove([f.photo_url]);
      photo_url = path;
    }

    const row = {
      name: f.name ?? "",
      email: (f.email ?? "").trim().toLowerCase(),
      phone: f.phone ?? "",
      instruments,
      instrument: instruments.join(", "),
      notes: f.notes ?? "",
      active: f.active ?? true,
      plan_type: f.plan_type ?? "nenhum",
      plan_start: f.plan_start || null,
      plan_expires: f.plan_expires || null,
      plan_value: Number(f.plan_value) || 0,
      mentoring: f.mentoring ?? "nao",
      payment_day: f.payment_day ? Math.min(31, Math.max(1, Number(f.payment_day))) : null,
      payment_link: (f.payment_link ?? "").trim() || null,
      photo_url,
    };
    return f.id
      ? supabase.from("students").update(row).eq("id", f.id)
      : supabase.from("students").insert(row);
  });
  const pickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("A foto deve ter no máximo 5 MB");
      return;
    }
    setPhotoFile(file);
    setRemovePhoto(false);
    setPhotoPreview(URL.createObjectURL(file));
  };
  const set =
    (k: keyof Student) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setF({ ...f, [k]: e.target.value });
  const toggle = (i: string) =>
    setF({
      ...f,
      instruments: instruments.includes(i)
        ? instruments.filter((x) => x !== i)
        : [...instruments, i],
    });
  const setPlan = (plan_type: string, plan_start = f.plan_start ?? "") =>
    setF({
      ...f,
      plan_type,
      plan_start,
      plan_value: plan_type !== f.plan_type ? planPrice(plan_type) : (f.plan_value ?? 0),
      plan_expires: planExpiry(plan_start, plan_type) ?? f.plan_expires ?? null,
    });

  return (
    <Dialog
      open
      onOpenChange={(o) => {
        if (!o && !confirmDelete && !remove.isPending) onClose();
      }}
    >
      <DialogContent
        className="max-h-[90vh] overflow-y-auto"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{f.id ? "Editar aluno" : "Novo aluno"}</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate(undefined, {
              onSuccess: () => {
                toast.success("Aluno salvo");
                onClose();
              },
              onError: () => toast.error("Erro ao salvar"),
            });
          }}
        >
          <div className="flex items-center gap-4">
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="Foto do aluno"
                className="size-16 rounded-full object-cover"
              />
            ) : removePhoto ? (
              <StudentAvatar name={f.name ?? "?"} path={null} className="size-16 text-xl" />
            ) : (
              <StudentAvatar name={f.name ?? "?"} path={f.photo_url} className="size-16 text-xl" />
            )}
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={pickPhoto}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInput.current?.click()}
              >
                <Camera className="size-4" />
                {f.photo_url || photoFile ? "Trocar foto" : "Adicionar foto"}
              </Button>
              {(photoFile || (f.photo_url && !removePhoto)) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={() => {
                    setPhotoFile(null);
                    setPhotoPreview(null);
                    setRemovePhoto(true);
                    if (fileInput.current) fileInput.current.value = "";
                  }}
                >
                  <X className="size-4" />
                  Remover
                </Button>
              )}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Nome</Label>
            <Input required value={f.name ?? ""} onChange={set("name")} />
          </div>
          <div className="space-y-1.5">
            <Label>E-mail do aluno (para Painel de Alunos)</Label>
            <Input
              type="email"
              placeholder="aluno@email.com"
              value={f.email ?? ""}
              onChange={set("email")}
            />
          </div>
          <div className="space-y-1.5">
            <Label>WhatsApp (com DDD)</Label>
            <Input placeholder="(11) 98765-4321" value={f.phone ?? ""} onChange={set("phone")} />
          </div>
          <div className="space-y-1.5">
            <Label>Instrumentos desejados</Label>
            <div className="flex flex-wrap gap-1.5">
              {[...new Set([...INSTRUMENTS, ...instruments])].map((i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => toggle(i)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs transition",
                    instruments.includes(i)
                      ? "border-accent bg-accent text-accent-foreground"
                      : "bg-card hover:bg-muted",
                  )}
                >
                  {i}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                placeholder="Outro instrumento"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (custom.trim()) {
                    toggle(custom.trim());
                    setCustom("");
                  }
                }}
              >
                Adicionar
              </Button>
            </div>
          </div>
          <div className="rounded-lg border p-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Plano de aulas</Label>
                <Select value={f.plan_type ?? "nenhum"} onValueChange={(v) => setPlan(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PLANS).map(([k, p]) => (
                      <SelectItem key={k} value={k}>
                        {p.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Valor do plano (R$)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={f.plan_value ?? ""}
                  onChange={set("plan_value")}
                />
              </div>
            </div>
            {f.plan_type && f.plan_type !== "nenhum" && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0 space-y-1.5">
                  <Label htmlFor="plan-start">Início</Label>
                  <Input
                    id="plan-start"
                    className="plan-date min-w-0"
                    type="date"
                    value={f.plan_start ?? ""}
                    onChange={(e) => setPlan(f.plan_type ?? "nenhum", e.target.value)}
                  />
                </div>
                <div className="min-w-0 space-y-1.5">
                  <Label htmlFor="plan-expiry">Validade</Label>
                  <Input
                    id="plan-expiry"
                    className="plan-date min-w-0"
                    type="date"
                    value={f.plan_expires ?? ""}
                    onChange={set("plan_expires")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Dia do pagamento</Label>
                  <Input
                    type="number"
                    min={1}
                    max={31}
                    value={f.payment_day ?? ""}
                    onChange={set("payment_day")}
                  />
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="student-payment-link">
                Link de pagamento individual (InfinitePay, opcional)
              </Label>
              <Input
                id="student-payment-link"
                type="url"
                placeholder="https://..."
                value={f.payment_link ?? ""}
                onChange={set("payment_link")}
              />
              <p className="text-xs text-muted-foreground">
                Se vazio, o aluno usa o link padrão configurado para o plano dele.
              </p>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Mentoria e assessoria</Label>
            <Select
              value={f.mentoring ?? "nao"}
              onValueChange={(v) => setF({ ...f, mentoring: v })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(MENTORING).map(([k, l]) => (
                  <SelectItem key={k} value={k}>
                    {String(l)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Observações</Label>
            <Textarea value={f.notes ?? ""} onChange={set("notes")} />
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={f.active ?? true} onCheckedChange={(v) => setF({ ...f, active: v })} />
            <Label>Aluno ativo</Label>
          </div>
          <Button className="w-full" disabled={save.isPending || remove.isPending}>
            Salvar
          </Button>
          {initial.id && (
            <Button
              type="button"
              variant="outline"
              className="w-full border-destructive text-destructive hover:text-destructive"
              disabled={save.isPending || remove.isPending}
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 className="size-4" />
              Excluir aluno definitivamente
            </Button>
          )}
        </form>
        <AlertDialog
          open={confirmDelete}
          onOpenChange={(open) => {
            if (!remove.isPending) setConfirmDelete(open);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir {initial.name} definitivamente?</AlertDialogTitle>
              <AlertDialogDescription>
                O cadastro, todas as aulas, presenças, observações e registros financeiros deste
                aluno serão apagados. Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={remove.isPending}>Cancelar</AlertDialogCancel>
              <Button
                type="button"
                variant="destructive"
                disabled={remove.isPending}
                onClick={() => remove.mutate()}
              >
                {remove.isPending ? "Excluindo…" : "Confirmar exclusão"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}

function MonthlySummary({ lessons }: { lessons: Lesson[] }) {
  const map = new Map<
    string,
    { mes: string; Presenças: number; Faltas: number; Canceladas: number }
  >();
  for (const l of [...lessons].sort((a, b) => a.starts_at.localeCompare(b.starts_at))) {
    const d = new Date(l.starts_at);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const row = map.get(key) ?? {
      mes: d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" }),
      Presenças: 0,
      Faltas: 0,
      Canceladas: 0,
    };
    if (l.status === "presente") row.Presenças++;
    else if (l.status === "falta") row.Faltas++;
    else if (l.status === "cancelada") row.Canceladas++;
    map.set(key, row);
  }
  const rows = [...map.values()].map((r) => ({
    ...r,
    freq: attendanceRate([
      ...Array(r.Presenças).fill("presente"),
      ...Array(r.Faltas).fill("falta"),
    ]),
  }));
  if (!rows.length) return null;
  return (
    <div className="rounded-xl border bg-card p-4 space-y-4">
      <h3 className="font-semibold">Frequência ao longo do tempo</h3>
      <div className="h-52">
        <ResponsiveContainer>
          <BarChart data={rows}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="mes" fontSize={12} />
            <YAxis allowDecimals={false} fontSize={12} width={24} />
            <Tooltip />
            <Legend />
            <Bar dataKey="Presenças" stackId="a" fill="var(--success)" />
            <Bar dataKey="Faltas" stackId="a" fill="var(--destructive)" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="w-full text-sm">
        <thead className="text-left text-muted-foreground">
          <tr>
            <th className="py-1">Mês</th>
            <th>Presenças</th>
            <th>Faltas</th>
            <th>Canceladas</th>
            <th>Frequência</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {[...rows].reverse().map((r) => (
            <tr key={r.mes}>
              <td className="py-1.5 capitalize">{r.mes}</td>
              <td>{r.Presenças}</td>
              <td>{r.Faltas}</td>
              <td>{r.Canceladas}</td>
              <td className="font-semibold">{r.freq === null ? "—" : `${r.freq}%`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
