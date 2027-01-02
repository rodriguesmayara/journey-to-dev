import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Camera,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  Gauge,
  ListChecks,
  LogOut,
  MessageCircle,
  Music2,
  Search,
  Sparkles,
  Wallet,
} from "lucide-react";
import logoValentim from "@/assets/logo-ivem.png";
import assinaturaMarcelo from "@/assets/assinatura-marcelo.jpg";
import type { Database } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import {
  STATUS_LABEL,
  assignmentsQuery,
  brl,
  lessonsQuery,
  materialsQuery,
  myStudentLessonsQuery,
  myStudentProfileQuery,
  paymentsQuery,
  planPaymentLinksQuery,
  studentContractsQuery,
  studentsQuery,
  useSave,
  type Assignment,
  type Material,
  type Payment,
  type Student,
  type StudentContract,
} from "@/lib/data";
import { PLANS, resolvePaymentLink, type PlanType } from "@/lib/plans";
import { resizeAvatarImage, StudentAvatar } from "@/lib/avatar";
import { InstituteSiteBanner } from "@/components/InstituteSiteBanner";
import { MetronomeTool } from "@/components/aluno/MetronomeTool";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/aluno")({
  head: () => ({
    meta: [
      { title: "Meu Painel — Instituto Valentim" },
      {
        name: "description",
        content:
          "Acompanhe suas próximas aulas, anotações do professor, lições de casa, materiais e mensalidades.",
      },
    ],
  }),
  validateSearch: (search: Record<string, unknown>): { alunoId?: string | undefined } =>
    typeof search["alunoId"] === "string" ? { alunoId: search["alunoId"] } : {},
  loader: async ({ context }) => {
    if (context.role === "professor") {
      await Promise.all([
        context.queryClient.ensureQueryData(studentsQuery),
        context.queryClient.ensureQueryData(lessonsQuery),
        context.queryClient.ensureQueryData(assignmentsQuery),
        context.queryClient.ensureQueryData(materialsQuery),
        context.queryClient.ensureQueryData(paymentsQuery),
        context.queryClient.ensureQueryData(studentContractsQuery),
      ]);
      return;
    }
    await Promise.all([
      context.queryClient.ensureQueryData(myStudentProfileQuery),
      context.queryClient.ensureQueryData(myStudentLessonsQuery),
      context.queryClient.ensureQueryData(assignmentsQuery),
      context.queryClient.ensureQueryData(materialsQuery),
      context.queryClient.ensureQueryData(paymentsQuery),
      context.queryClient.ensureQueryData(studentContractsQuery),
    ]);
  },
  component: AlunoPainelRoute,
});

const ALUNO_NAV = [
  { value: "aulas", label: "Aulas", icon: CalendarDays },
  { value: "licoes", label: "Lições", icon: ListChecks },
  { value: "materiais", label: "Materiais", icon: BookOpen },
  { value: "praticar", label: "Metrônomo", icon: Gauge },
  { value: "mensalidades", label: "Mensalidades", icon: Wallet },
] as const;

type AlunoTab = (typeof ALUNO_NAV)[number]["value"];

type AlunoLesson = Omit<
  Database["public"]["Functions"]["get_my_lessons"]["Returns"][number],
  "progress_score" | "student_confirmation"
> & { progress_score: number | null; student_confirmation?: string | null };

function AlunoPainelRoute() {
  const { role } = Route.useRouteContext();
  const { alunoId } = Route.useSearch();
  if (role === "professor") {
    return <ProfessorAsStudentView alunoId={alunoId} />;
  }
  return <RealStudentView />;
}

function RealStudentView() {
  const { data: student } = useSuspenseQuery(myStudentProfileQuery);
  const { data: lessons } = useSuspenseQuery(myStudentLessonsQuery);
  const { data: assignments } = useSuspenseQuery(assignmentsQuery);
  const { data: materials } = useSuspenseQuery(materialsQuery);
  const { data: payments } = useSuspenseQuery(paymentsQuery);
  const { data: contracts } = useSuspenseQuery(studentContractsQuery);

  const toggleAssignment = useSave<Assignment>("assignments", (item) =>
    supabase
      .from("assignments")
      .update({
        completed: !item.completed,
        completed_at: !item.completed ? new Date().toISOString() : null,
      })
      .eq("id", item.id),
  );

  const confirmLesson = useSave<{ id: string; confirmation: "confirmado" | "nao_vai" }>(
    "my-student-lessons",
    ({ id, confirmation }) =>
      supabase.rpc("confirm_my_lesson", {
        p_lesson_id: id,
        p_confirmation: confirmation,
      }),
  );

  const acceptContract = useSave<string>("student-contracts", (contractId) =>
    supabase.rpc("accept_my_contract", { p_contract_id: contractId }),
  );

  return (
    <AlunoPortalView
      student={student}
      lessons={lessons}
      assignments={assignments}
      materials={materials}
      payments={payments}
      contracts={contracts}
      onToggleAssignment={(item) =>
        toggleAssignment.mutate(item, {
          onError: () => toast.error("Não foi possível atualizar a lição."),
        })
      }
      onConfirmLesson={(lesson, confirmation) =>
        confirmLesson.mutate(
          { id: lesson.id, confirmation },
          {
            onSuccess: () =>
              toast.success(
                confirmation === "confirmado"
                  ? "Presença confirmada!"
                  : "Aviso registrado. Abrindo o WhatsApp do professor.",
              ),
            onError: () => toast.error("Não foi possível salvar a confirmação agora."),
          },
        )
      }
      onAcceptContract={(contract) =>
        acceptContract.mutate(contract.id, {
          onSuccess: () => toast.success("Contrato confirmado com sucesso!"),
          onError: () => toast.error("Não foi possível confirmar o contrato agora."),
        })
      }
    />
  );
}

function ProfessorAsStudentView({ alunoId }: { alunoId?: string | undefined }) {
  const nav = useNavigate();
  const { data: students } = useSuspenseQuery(studentsQuery);
  const { data: allLessons } = useSuspenseQuery(lessonsQuery);
  const { data: allAssignments } = useSuspenseQuery(assignmentsQuery);
  const { data: allMaterials } = useSuspenseQuery(materialsQuery);
  const { data: allPayments } = useSuspenseQuery(paymentsQuery);
  const { data: allContracts } = useSuspenseQuery(studentContractsQuery);

  const sortedStudents = useMemo(
    () => [...students].sort((a, b) => Number(b.active) - Number(a.active)),
    [students],
  );
  const student =
    sortedStudents.find((s) => s.id === alunoId) ?? sortedStudents[0] ?? null;

  const lessons = useMemo(
    () => (student ? allLessons.filter((l) => l.student_id === student.id) : []),
    [allLessons, student],
  );
  const assignments = useMemo(
    () => (student ? allAssignments.filter((a) => a.student_id === student.id) : []),
    [allAssignments, student],
  );
  const payments = useMemo(
    () => (student ? allPayments.filter((p) => p.student_id === student.id) : []),
    [allPayments, student],
  );
  const contracts = useMemo(
    () => (student ? allContracts.filter((c) => c.student_id === student.id) : []),
    [allContracts, student],
  );
  const materials = useMemo(() => {
    if (!student) return [];
    const studentInsts = [
      student.instrument,
      ...(student.instruments ?? []),
    ].map((i) => i.toLowerCase());
    return allMaterials.filter(
      (m) =>
        m.active &&
        (m.is_public ||
          m.instrument.toLowerCase() === "geral" ||
          studentInsts.includes(m.instrument.toLowerCase())),
    );
  }, [allMaterials, student]);

  const previewBar = (
    <div className="border-b border-accent/30 bg-accent/10 px-4 py-2.5 lg:px-8">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-accent">
            <Eye className="size-4" />
            Visualizando como aluno:
          </span>
          {student ? (
            <Select
              value={student.id}
              onValueChange={(id) =>
                nav({ to: "/aluno", search: { alunoId: id }, replace: true })
              }
            >
              <SelectTrigger className="h-8 w-56 bg-background text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortedStudents.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} ({s.instrument})
                    {!s.active ? " · inativo" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <span className="text-muted-foreground">Nenhum aluno cadastrado</span>
          )}
        </div>
        <Button asChild variant="outline" size="sm" className="h-8 text-xs">
          <Link to="/painel">
            <ArrowLeft className="size-3.5" />
            Voltar ao painel
          </Link>
        </Button>
      </div>
    </div>
  );

  return (
    <AlunoPortalView
      student={student}
      lessons={lessons}
      assignments={assignments}
      materials={materials}
      payments={payments}
      contracts={contracts}
      previewBar={previewBar}
      onToggleAssignment={() =>
        toast.info("Modo visualização: alterações de lição ficam desativadas.")
      }
      onConfirmLesson={() =>
        toast.info("Modo visualização: confirmação de presença fica desativada.")
      }
      onAcceptContract={() =>
        toast.info("Modo visualização: confirmação de contrato fica desativada.")
      }
    />
  );
}

function AlunoPortalView({
  student,
  lessons,
  assignments,
  materials,
  payments,
  contracts,
  previewBar,
  onToggleAssignment,
  onConfirmLesson,
  onAcceptContract,
}: {
  student: Student | null;
  lessons: AlunoLesson[];
  assignments: Assignment[];
  materials: Material[];
  payments: Payment[];
  contracts: StudentContract[];
  previewBar?: ReactNode;
  onToggleAssignment: (item: Assignment) => void;
  onConfirmLesson: (lesson: AlunoLesson, confirmation: "confirmado" | "nao_vai") => void;
  onAcceptContract: (contract: StudentContract) => void;
}) {
  const [tab, setTab] = useState<AlunoTab>("aulas");
  const [searchMaterial, setSearchMaterial] = useState("");
  const [activeContractModal, setActiveContractModal] = useState<StudentContract | null>(null);
  const pendingContract = contracts.find((c) => c.status === "pendente") ?? null;
  const latestContract = contracts[0] ?? null;
  const qc = useQueryClient();
  const nav = useNavigate();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    nav({ to: "/auth", replace: true });
  }

  const now = new Date();
  const upcomingLessons = useMemo(
    () => lessons.filter((l) => l.status === "agendada" && new Date(l.starts_at) >= now),
    [lessons, now],
  );
  const pastLessons = useMemo(
    () =>
      [...lessons].filter((l) => new Date(l.starts_at) < now || l.status !== "agendada").reverse(),
    [lessons, now],
  );
  const nextLesson = upcomingLessons[0] ?? null;
  const canConfirmNextLesson = useMemo(() => {
    if (!nextLesson) return false;
    const diffMs = new Date(nextLesson.starts_at).getTime() - now.getTime();
    return diffMs <= 24 * 60 * 60 * 1000 && diffMs >= -15 * 60 * 1000;
  }, [nextLesson, now]);

  const buildAbsenceWhatsappUrl = (lesson: AlunoLesson) => {
    const dt = new Date(lesson.starts_at);
    const dia = dt.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" });
    const hora = dt.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    const msg = `Olá professor Marcelo! Infelizmente não vou conseguir ir à minha aula de ${dia} às ${hora}. Podemos conversar sobre?`;
    return `https://wa.me/5511966899665?text=${encodeURIComponent(msg)}`;
  };

  const pendingAssignments = assignments.filter((a) => !a.completed);
  const completedAssignmentsCount = assignments.length - pendingAssignments.length;
  const { data: planLinks = [] } = useQuery(planPaymentLinksQuery);
  const paymentLink = useMemo(
    () => resolvePaymentLink(student, planLinks),
    [student, planLinks],
  );
  const openPayments = useMemo(() => payments.filter((p) => !p.paid_at), [payments]);
  const nextOpenPayment = openPayments[0] ?? null;
  const latestSharedNoteLesson = useMemo(
    () => pastLessons.find((l) => Boolean(l.shared_notes?.trim())) ?? null,
    [pastLessons],
  );
  const filteredMaterials = useMemo(() => {
    const q = searchMaterial.trim().toLowerCase();
    if (!q) return materials;
    return materials.filter((m) =>
      `${m.title} ${m.instrument} ${m.kind} ${m.level} ${m.description}`.toLowerCase().includes(q),
    );
  }, [materials, searchMaterial]);

  const studentInstruments = student?.instruments?.length
    ? student.instruments.join(", ")
    : student?.instrument || "Música";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col bg-sidebar p-4 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2 px-2 py-3">
          <img
            src={logoValentim}
            alt="Logo Instituto Valentim"
            className="size-10 rounded-full bg-card"
            width={40}
            height={40}
          />
          <div className="leading-tight">
            <div className="font-display font-bold">Instituto Valentim</div>
            <div className="text-xs text-sidebar-foreground/70">Painel do aluno</div>
          </div>
        </div>
        <nav className="mt-6 flex-1 space-y-1">
          {ALUNO_NAV.map((item) => (
            <button
              key={item.value}
              onClick={() => setTab(item.value)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm transition",
                tab === item.value
                  ? "bg-sidebar-primary font-semibold text-sidebar-primary-foreground"
                  : "hover:bg-sidebar-accent",
              )}
            >
              <span className="flex items-center gap-3">
                <item.icon className="size-4" />
                {item.label}
              </span>
              {item.value === "licoes" && pendingAssignments.length > 0 && (
                <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
                  {pendingAssignments.length}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="space-y-2 border-t border-sidebar-border pt-3">
          <InstituteSiteBanner variant="sidebar" />
          <a
            href="https://wa.me/5511966899665"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-whatsapp hover:bg-sidebar-accent"
          >
            <MessageCircle className="size-4" />
            Falar com professor
          </a>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-sidebar-accent"
          >
            <LogOut className="size-4" />
            Sair
          </button>
        </div>
      </aside>

      <div className="min-w-0 pb-24 lg:pb-10">
        {previewBar}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-background/90 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center gap-3">
            <StudentSelfAvatar
              student={student}
              canEdit={!previewBar && Boolean(student?.id)}
            />
            <div>
              <h1 className="font-display text-lg font-bold leading-tight">
                Olá, {student?.name?.split(" ")[0] ?? "aluno"}
              </h1>
              <p className="text-xs text-muted-foreground">
                {studentInstruments} · Professor Marcelo Valentim
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-whatsapp/40 text-whatsapp hover:text-whatsapp lg:hidden"
            >
              <a href="https://wa.me/5511966899665" target="_blank" rel="noopener noreferrer">
                <MessageCircle className="size-4" />
                WhatsApp
              </a>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={signOut}
              aria-label="Sair"
              className="lg:hidden"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-4 py-6 lg:px-8">
          {pendingContract && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/50 bg-accent/10 p-4 shadow-[var(--shadow-xs)]">
              <div className="flex items-center gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <FileText className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Contrato disponível para confirmação</p>
                  <p className="text-xs text-muted-foreground">{pendingContract.title}</p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                onClick={() => setActiveContractModal(pendingContract)}
              >
                Ler e confirmar contrato
              </Button>
            </div>
          )}
          <Tabs value={tab} onValueChange={(v) => setTab(v as AlunoTab)}>
            <TabsContent value="aulas" className="space-y-6">
              {/* Destaque da próxima aula */}
              <section className="rounded-2xl border border-accent/35 bg-gradient-to-br from-card via-card to-accent/10 p-5 shadow-[var(--shadow-sm)] sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent">
                      <Music2 className="size-3.5" />
                      {nextLesson ? "Próxima aula" : "Sua jornada musical"}
                    </span>
                    {nextLesson ? (
                      <>
                        <p className="font-display text-2xl font-bold capitalize sm:text-3xl">
                          {new Date(nextLesson.starts_at).toLocaleDateString("pt-BR", {
                            weekday: "long",
                            day: "2-digit",
                            month: "long",
                          })}
                        </p>
                        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                          <span className="inline-flex items-center gap-1 font-medium text-foreground">
                            <Clock className="size-3.5 text-accent" />
                            {new Date(nextLesson.starts_at).toLocaleTimeString("pt-BR", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          <span>· {nextLesson.duration_min} min</span>
                          {nextLesson.topic && <span>· {nextLesson.topic}</span>}
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="font-display text-xl font-bold sm:text-2xl">
                          Nenhuma aula futura agendada
                        </p>
                        <p className="max-w-lg text-sm text-muted-foreground">
                          Aproveite suas lições e materiais da semana ou combine seu próximo horário
                          com o professor Marcelo.
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {nextLesson && (
                      <Badge className="border-0 bg-status-scheduled text-status-scheduled-foreground">
                        Confirmada
                      </Badge>
                    )}
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="border-whatsapp/40 text-whatsapp hover:bg-whatsapp/10 hover:text-whatsapp"
                    >
                      <a
                        href="https://wa.me/5511966899665"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle className="size-4" />
                        Falar com professor
                      </a>
                    </Button>
                  </div>
                </div>
                {nextLesson && canConfirmNextLesson && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                    <div className="text-xs">
                      {nextLesson.student_confirmation === "confirmado" ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-status-present-foreground">
                          <CheckCircle2 className="size-4 text-emerald-600" />
                          Presença confirmada por você
                        </span>
                      ) : nextLesson.student_confirmation === "nao_vai" ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-amber-600">
                          Você avisou que não poderá ir
                        </span>
                      ) : (
                        <span className="text-muted-foreground">
                          Faltam menos de 24h para a aula. Você conseguirá ir?
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          nextLesson.student_confirmation === "confirmado" ? "default" : "outline"
                        }
                        onClick={() => onConfirmLesson(nextLesson, "confirmado")}
                      >
                        <CheckCircle2 className="size-4" />
                        Vou conseguir ir
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          nextLesson.student_confirmation === "nao_vai"
                            ? "destructive"
                            : "outline"
                        }
                        onClick={() => {
                          onConfirmLesson(nextLesson, "nao_vai");
                          window.open(
                            buildAbsenceWhatsappUrl(nextLesson),
                            "_blank",
                            "noopener,noreferrer",
                          );
                        }}
                      >
                        <MessageCircle className="size-4" />
                        Não vou conseguir ir
                      </Button>
                    </div>
                  </div>
                )}
              </section>

              {/* Resumo rápido clicável */}
              <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-xl border bg-card p-4 shadow-[var(--shadow-xs)]">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Aulas futuras</span>
                    <CalendarDays className="size-4 text-accent" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold">{upcomingLessons.length}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {upcomingLessons.length === 1 ? "horário marcado" : "horários marcados"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setTab("licoes")}
                  className="group rounded-xl border bg-card p-4 text-left shadow-[var(--shadow-xs)] transition hover:border-accent/50"
                >
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Lições de casa</span>
                    <ListChecks className="size-4 text-accent" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold">
                    {pendingAssignments.length}
                  </p>
                  <p className="mt-0.5 flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {pendingAssignments.length === 0
                        ? `${completedAssignmentsCount} concluída(s)`
                        : "pendente(s)"}
                    </span>
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setTab("materiais")}
                  className="group rounded-xl border bg-card p-4 text-left shadow-[var(--shadow-xs)] transition hover:border-accent/50"
                >
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Materiais</span>
                    <BookOpen className="size-4 text-accent" />
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold">{materials.length}</p>
                  <p className="mt-0.5 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="truncate">{studentInstruments}</span>
                    <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setTab("mensalidades")}
                  className="group rounded-xl border bg-card p-4 text-left shadow-[var(--shadow-xs)] transition hover:border-accent/50"
                >
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Mensalidade</span>
                    <Wallet className="size-4 text-accent" />
                  </div>
                  <p className="mt-2 font-display text-lg font-bold">
                    {nextOpenPayment ? brl(Number(nextOpenPayment.amount)) : "Em dia"}
                  </p>
                  <p className="mt-0.5 flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {nextOpenPayment
                        ? `Vence ${new Date(nextOpenPayment.due_date + "T12:00").toLocaleDateString("pt-BR")}`
                        : student
                          ? (PLANS[student.plan_type as PlanType]?.label ?? student.plan_type)
                          : "Sem pendências"}
                    </span>
                    <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                  </p>
                </button>
              </section>

              {/* Para praticar esta semana + última anotação */}
              {(pendingAssignments.length > 0 || latestSharedNoteLesson) && (
                <section className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-xs)] sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="flex items-center gap-2 font-semibold">
                        <ListChecks className="size-4 text-accent" />
                        Para praticar esta semana
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTab("licoes")}
                        className="text-xs font-medium text-accent hover:underline"
                      >
                        Ver todas
                      </button>
                    </div>
                    {pendingAssignments.length === 0 ? (
                      <p className="mt-3 text-sm text-muted-foreground">
                        Você concluiu todas as lições desta semana!
                      </p>
                    ) : (
                      <div className="mt-3 space-y-2.5">
                        {pendingAssignments.slice(0, 3).map((a) => (
                          <div
                            key={a.id}
                            className="flex items-start gap-2.5 rounded-xl border bg-background/60 p-3 text-sm"
                          >
                            <button
                              type="button"
                              onClick={() => onToggleAssignment(a)}
                              aria-label="Marcar lição como concluída"
                              className="mt-0.5 shrink-0 text-accent"
                            >
                              <Circle className="size-4" />
                            </button>
                            <div className="min-w-0 flex-1">
                              <p className="font-medium leading-snug">{a.title}</p>
                              {a.instructions && (
                                <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                                  {a.instructions}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-xs)] sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="flex items-center gap-2 font-semibold">
                        <Sparkles className="size-4 text-accent" />
                        Última anotação do professor
                      </h2>
                      {latestSharedNoteLesson && (
                        <span className="text-xs text-muted-foreground">
                          {new Date(latestSharedNoteLesson.starts_at).toLocaleDateString("pt-BR", {
                            day: "2-digit",
                            month: "2-digit",
                          })}
                        </span>
                      )}
                    </div>
                    {latestSharedNoteLesson ? (
                      <div className="mt-3 rounded-xl bg-muted/60 p-3.5 text-sm">
                        {latestSharedNoteLesson.topic && (
                          <p className="font-medium text-foreground">
                            {latestSharedNoteLesson.topic}
                          </p>
                        )}
                        <p className="mt-1 whitespace-pre-line text-muted-foreground">
                          {latestSharedNoteLesson.shared_notes}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-muted-foreground">
                        Quando o professor compartilhar anotações das suas aulas, a mais recente
                        aparecerá aqui em destaque.
                      </p>
                    )}
                  </div>
                </section>
              )}

              {upcomingLessons.length > 1 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-semibold">Próximos horários</h2>
                    <span className="text-xs text-muted-foreground">Deslize para o lado →</span>
                  </div>
                  <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
                    {upcomingLessons.slice(1).map((l) => (
                      <div
                        key={l.id}
                        className="min-w-[220px] max-w-[250px] shrink-0 snap-start rounded-xl border bg-card p-3.5 text-sm shadow-[var(--shadow-xs)]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold capitalize">
                            {new Date(l.starts_at).toLocaleDateString("pt-BR", {
                              weekday: "short",
                              day: "2-digit",
                              month: "2-digit",
                            })}
                          </span>
                          <span className="text-xs text-muted-foreground">{l.duration_min} min</span>
                        </div>
                        <p className="mt-1 text-base font-bold text-accent">
                          {new Date(l.starts_at).toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                        {l.topic && (
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {l.topic}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              <section className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold">Histórico e anotações do professor</h2>
                  {pastLessons.length > 1 && (
                    <span className="text-xs text-muted-foreground">Deslize para o lado →</span>
                  )}
                </div>
                {pastLessons.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Suas aulas realizadas e anotações compartilhadas aparecerão aqui.
                  </p>
                ) : (
                  <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
                    {pastLessons.map((l) => (
                      <div
                        key={l.id}
                        className="flex min-w-[270px] max-w-[320px] shrink-0 snap-start flex-col justify-between rounded-xl border bg-card p-4 shadow-[var(--shadow-xs)]"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="text-sm font-semibold capitalize">
                              {new Date(l.starts_at).toLocaleDateString("pt-BR", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </div>
                            <div className="flex items-center gap-1.5">
                              {l.progress_score && (
                                <span className="text-xs text-accent">
                                  {"★".repeat(l.progress_score)}
                                </span>
                              )}
                              <Badge variant="secondary">{STATUS_LABEL[l.status]}</Badge>
                            </div>
                          </div>
                          {l.topic && <p className="mt-1.5 text-sm font-medium">{l.topic}</p>}
                          {l.shared_notes && (
                            <div className="mt-2 rounded-lg bg-muted/60 p-3 text-xs text-foreground">
                              <span className="block text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                Anotação do professor
                              </span>
                              <p className="mt-1 line-clamp-4 whitespace-pre-line">{l.shared_notes}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </TabsContent>

            <TabsContent value="licoes" className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold">Lições de casa</h2>
                <p className="text-sm text-muted-foreground">
                  Exercícios e músicas indicadas pelo professor para sua prática semanal.
                </p>
              </div>
              {assignments.length === 0 ? (
                <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                  Nenhuma lição de casa cadastrada por enquanto.
                </div>
              ) : (
                <div className="space-y-3">
                  {assignments.map((a) => (
                    <div
                      key={a.id}
                      className={cn(
                        "rounded-xl border bg-card p-4 transition",
                        a.completed && "opacity-70",
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => onToggleAssignment(a)}
                          aria-label={
                            a.completed
                              ? "Desmarcar lição como concluída"
                              : "Marcar lição como concluída"
                          }
                          className="mt-0.5 shrink-0 text-accent"
                        >
                          {a.completed ? (
                            <CheckCircle2 className="size-5" />
                          ) : (
                            <Circle className="size-5" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className={cn("font-semibold", a.completed && "line-through")}>
                              {a.title}
                            </h3>
                            {a.due_date && (
                              <span className="text-xs text-muted-foreground">
                                Até {new Date(a.due_date + "T12:00").toLocaleDateString("pt-BR")}
                              </span>
                            )}
                          </div>
                          {a.instructions && (
                            <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">
                              {a.instructions}
                            </p>
                          )}
                          {a.material_url && (
                            <a
                              href={a.material_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                            >
                              Abrir material de apoio
                              <ExternalLink className="size-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="materiais" className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-xl font-bold">Materiais do seu instrumento</h2>
                  <p className="text-sm text-muted-foreground">
                    Partituras, cifras, áudios e vídeos selecionados para {studentInstruments}.
                  </p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={searchMaterial}
                    onChange={(e) => setSearchMaterial(e.target.value)}
                    placeholder="Buscar material..."
                    className="pl-9"
                  />
                </div>
              </div>

              {filteredMaterials.length === 0 ? (
                <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                  Nenhum material encontrado para este filtro.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {filteredMaterials.map((m) => (
                    <div
                      key={m.id}
                      className="flex flex-col justify-between rounded-xl border bg-card p-4 shadow-[var(--shadow-xs)]"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <Badge variant="secondary">{m.instrument}</Badge>
                          <Badge variant="outline">{m.kind}</Badge>
                          <Badge variant="outline">{m.level}</Badge>
                        </div>
                        <h3 className="mt-2 font-semibold">{m.title}</h3>
                        {m.description && (
                          <p className="mt-1 text-sm text-muted-foreground">{m.description}</p>
                        )}
                      </div>
                      <Button asChild size="sm" className="mt-4 w-full">
                        <a href={m.url} target="_blank" rel="noopener noreferrer">
                          Acessar material
                          <ExternalLink className="size-3.5" />
                        </a>
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="praticar">
              <MetronomeTool />
            </TabsContent>

            <TabsContent value="mensalidades" className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold">Meu plano e mensalidades</h2>
                <p className="text-sm text-muted-foreground">
                  Resumo do seu plano atual e histórico de pagamentos.
                </p>
              </div>

              {student && (
                <div className="rounded-xl border bg-card p-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs text-muted-foreground">Plano atual</span>
                      <p className="font-semibold">
                        {PLANS[student.plan_type as PlanType]?.label ?? student.plan_type}
                      </p>
                    </div>
                    {student.plan_value > 0 && (
                      <div className="text-right">
                        <span className="text-xs text-muted-foreground">Valor</span>
                        <p className="font-semibold">{brl(Number(student.plan_value))}</p>
                      </div>
                    )}
                  </div>
                  {student.payment_day && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Dia combinado para pagamento: todo dia {student.payment_day}.
                    </p>
                  )}
                </div>
              )}

              {paymentLink && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 p-4 text-sm">
                  <div>
                    <span className="text-xs font-medium text-primary">Pagamento recorrente</span>
                    <p className="font-semibold">
                      Pague ou assine sua mensalidade pela InfinitePay
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Cartão de crédito recorrente ou Pix conforme opções do link.
                    </p>
                  </div>
                  <Button asChild size="sm">
                    <a href={paymentLink} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="size-4" />
                      Abrir link de pagamento
                    </a>
                  </Button>
                </div>
              )}

              {latestContract && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground">Contrato de aulas</span>
                    <p className="font-semibold">{latestContract.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {latestContract.status === "aceito" && latestContract.accepted_at
                        ? `Confirmado em ${new Date(latestContract.accepted_at).toLocaleDateString("pt-BR")}`
                        : "Aguardando sua confirmação"}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={latestContract.status === "pendente" ? "default" : "outline"}
                    onClick={() => setActiveContractModal(latestContract)}
                  >
                    <FileText className="size-4" />
                    {latestContract.status === "pendente" ? "Ler e confirmar" : "Ver contrato"}
                  </Button>
                </div>
              )}

              {payments.length === 0 ? (
                <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                  Nenhum lançamento financeiro registrado ainda.
                </div>
              ) : (
                <div className="space-y-2">
                  {payments.map((p) => {
                    const paid = Boolean(p.paid_at);
                    return (
                      <div
                        key={p.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 text-sm"
                      >
                        <div>
                          <p className="font-semibold">{p.description || "Mensalidade"}</p>
                          <p className="text-xs text-muted-foreground">
                            Vencimento:{" "}
                            {new Date(p.due_date + "T12:00").toLocaleDateString("pt-BR")}
                            {p.paid_at &&
                              ` · Pago em ${new Date(p.paid_at + "T12:00").toLocaleDateString(
                                "pt-BR",
                              )}`}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-semibold">{brl(Number(p.amount))}</span>
                          <Badge
                            className={cn(
                              "border-0",
                              paid
                                ? "bg-status-present text-status-present-foreground"
                                : "bg-warning text-warning-foreground",
                            )}
                          >
                            {paid ? "Pago" : "Em aberto"}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </TabsContent>
          </Tabs>
          <InstituteSiteBanner variant="inline" className="mt-6" />
        </main>
      </div>

      {/* Navegação mobile fixa */}
      <nav
        aria-label="Menu do aluno"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/95 backdrop-blur lg:hidden"
      >
        {ALUNO_NAV.map((item) => (
          <button
            key={item.value}
            onClick={() => setTab(item.value)}
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium",
              tab === item.value ? "text-accent" : "text-muted-foreground",
            )}
          >
            <item.icon className="size-4" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <Dialog
        open={Boolean(activeContractModal)}
        onOpenChange={() => setActiveContractModal(null)}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{activeContractModal?.title}</DialogTitle>
          </DialogHeader>
          <div className="whitespace-pre-line rounded-xl bg-muted/50 p-4 text-sm leading-relaxed">
            {activeContractModal?.body}
          </div>
          <div className="rounded-xl border bg-white p-4 text-center text-zinc-900">
            <img
              src={assinaturaMarcelo}
              alt="Assinatura de Marcelo Alexandre Valentim"
              className="mx-auto h-14 w-auto object-contain mix-blend-multiply contrast-125"
            />
            <div className="mx-auto mt-1 h-px w-56 bg-zinc-300" />
            <p className="mt-1.5 text-xs font-semibold">
              IVEM — Instituto Valentim de Ensino Musical
            </p>
            <p className="text-[11px] text-zinc-600">
              Marcelo Alexandre Valentim · OMB 75.324 · CPF 215.328.108-30
            </p>
          </div>
          {activeContractModal?.status === "pendente" ? (
            <Button
              type="button"
              className="w-full"
              onClick={() => {
                onAcceptContract(activeContractModal);
                setActiveContractModal(null);
              }}
            >
              <CheckCircle2 className="size-4" />
              Li e confirmo o contrato
            </Button>
          ) : (
            activeContractModal?.accepted_at && (
              <p className="text-center text-xs text-emerald-700 dark:text-emerald-400">
                Contrato confirmado em{" "}
                {new Date(activeContractModal.accepted_at).toLocaleDateString("pt-BR")}
              </p>
            )
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StudentSelfAvatar({
  student,
  canEdit,
}: {
  student: Student | null;
  canEdit: boolean;
}) {
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  if (!canEdit || !student) {
    return (
      <StudentAvatar
        name={student?.name ?? "Aluno"}
        path={student?.photo_url ?? null}
        className="size-10"
      />
    );
  }

  async function onPickFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !student) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("A imagem deve ter no máximo 10 MB.");
      return;
    }

    setUploading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Sessão expirada");

      const optimized = await resizeAvatarImage(file, 320);
      const ext = optimized.type === "image/webp" ? "webp" : "jpg";
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, optimized, { contentType: optimized.type || "image/jpeg" });
      if (uploadError) throw uploadError;

      const { error: rpcError } = await supabase.rpc("set_my_photo_url", {
        new_photo_url: path,
      });
      if (rpcError) {
        await supabase.storage.from("avatars").remove([path]);
        throw rpcError;
      }

      if (student.photo_url && student.photo_url.startsWith(`${user.id}/`)) {
        await supabase.storage.from("avatars").remove([student.photo_url]);
      }

      await Promise.all([
        qc.invalidateQueries({ queryKey: ["my-student-profile"] }),
        qc.invalidateQueries({ queryKey: ["students"] }),
      ]);
      toast.success("Foto de perfil atualizada!");
    } catch {
      toast.error("Não foi possível atualizar a foto agora.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onPickFile}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="group relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Trocar foto de perfil"
        title="Trocar foto de perfil"
      >
        <StudentAvatar
          name={student.name}
          path={student.photo_url}
          className={uploading ? "size-10 opacity-60" : "size-10"}
        />
        <span className="absolute -bottom-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full border border-background bg-primary text-primary-foreground shadow-sm transition group-hover:scale-110">
          <Camera className="size-2.5" />
        </span>
      </button>
    </div>
  );
}
