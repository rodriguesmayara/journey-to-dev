import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  BookOpen,
  CalendarDays,
  Users,
  MessageCircle,
  Clock,
  LogOut,
  Wallet,
  CalendarClock,
  ChevronRight,
  Printer,
  History,
  RotateCcw,
  Eye,
  EyeOff,
  Menu,
  FileText,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { pendingMakeups } from "@/lib/reports";
import logoValentim from "@/assets/logo-ivem.png";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  assignmentsQuery,
  availabilityQuery,
  brl,
  contractTemplatesQuery,
  lessonsQuery,
  materialsQuery,
  paymentsQuery,
  sameDay,
  studentContractsQuery,
  studentsQuery,
} from "@/lib/data";
import { needsRenewalInMonth } from "@/lib/plans";
import { FinanceTab } from "@/components/painel/FinanceTab";
import { AgendaTab } from "@/components/painel/AgendaTab";
import { HistoryTab } from "@/components/painel/HistoryTab";
import { StudentsTab } from "@/components/painel/StudentsTab";
import { RemindersTab } from "@/components/painel/RemindersTab";
import { AvailabilityTab } from "@/components/painel/AvailabilityTab";
import { MaterialsTab } from "@/components/painel/MaterialsTab";
import { ContractsTab } from "@/components/painel/ContractsTab";
import { RenewalsDialog } from "@/components/painel/RenewalsDialog";
import { InstituteSiteBanner } from "@/components/InstituteSiteBanner";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({
    meta: [
      { title: "Painel — Instituto Valentim" },
      { name: "description", content: "Agenda, presença, evolução e lembretes dos seus alunos." },
      { property: "og:title", content: "Painel — Instituto Valentim" },
      {
        property: "og:description",
        content: "Agenda, presença, evolução e lembretes dos seus alunos.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(studentsQuery),
      context.queryClient.ensureQueryData(lessonsQuery),
      context.queryClient.ensureQueryData(availabilityQuery),
      context.queryClient.ensureQueryData(paymentsQuery),
      context.queryClient.ensureQueryData(materialsQuery),
      context.queryClient.ensureQueryData(assignmentsQuery),
      context.queryClient.ensureQueryData(contractTemplatesQuery),
      context.queryClient.ensureQueryData(studentContractsQuery),
    ]);
  },
  component: Painel,
});

const NAV = [
  { value: "agenda", label: "Agenda", icon: CalendarDays },
  { value: "alunos", label: "Alunos", icon: Users },
  { value: "lembretes", label: "Lembretes", icon: MessageCircle },
  { value: "materiais", label: "Materiais & Lições", icon: BookOpen },
  { value: "contratos", label: "Contratos", icon: FileText },
  { value: "financeiro", label: "Financeiro", icon: Wallet },
  { value: "historico", label: "Histórico", icon: History },
  { value: "horarios", label: "Disponibilidade", icon: Clock },
] as const;
type TabValue = (typeof NAV)[number]["value"];

function Painel() {
  const [renewalsOpen, setRenewalsOpen] = useState(false);
  const [tab, setTab] = useState<TabValue>("agenda");
  const [showMoney, setShowMoney] = useState(false);
  const qc = useQueryClient();
  const nav = useNavigate();
  const { data: students } = useSuspenseQuery(studentsQuery);
  const { data: lessons } = useSuspenseQuery(lessonsQuery);
  const { data: availability } = useSuspenseQuery(availabilityQuery);
  const { data: payments } = useSuspenseQuery(paymentsQuery);
  const { data: materials } = useSuspenseQuery(materialsQuery);
  const { data: assignments } = useSuspenseQuery(assignmentsQuery);
  const { data: contractTemplates } = useSuspenseQuery(contractTemplatesQuery);
  const { data: studentContracts } = useSuspenseQuery(studentContractsQuery);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    nav({ to: "/auth", replace: true });
  }

  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const today = lessons.filter(
    (l) => sameDay(new Date(l.starts_at), now) && l.status !== "cancelada",
  );
  const todayDone = today.filter((l) => l.status !== "agendada").length;
  const makeups = pendingMakeups(lessons);
  const renewals = students.filter((s) => needsRenewalInMonth(s, ym)).length;
  const revenue = payments
    .filter((p) => p.due_date.slice(0, 7) === ym)
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const go = (value: TabValue) => {
    setTab(value);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const extra = NAV.slice(4);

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
            <div className="text-xs text-sidebar-foreground/70">Painel do professor</div>
          </div>
        </div>
        <nav className="mt-6 flex-1 space-y-1">
          {NAV.map((item) => (
            <button
              key={item.value}
              onClick={() => go(item.value)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                tab === item.value
                  ? "bg-sidebar-primary font-semibold text-sidebar-primary-foreground"
                  : "hover:bg-sidebar-accent",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </button>
          ))}
          <div className="my-3 border-t border-sidebar-border" />
          <Link
            to="/fechamento"
            search={{ mes: ym }}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-sidebar-accent"
          >
            <FileText className="size-4" />
            Fechamento
          </Link>
          <Link
            to="/exportar"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-sidebar-accent"
          >
            <Printer className="size-4" />
            Exportar alunos
          </Link>
          <Link
            to="/aluno"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm hover:bg-sidebar-accent"
          >
            <Eye className="size-4" />
            Ver como aluno
          </Link>
        </nav>
        <div className="space-y-2 pt-3">
          <InstituteSiteBanner variant="sidebar" />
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
        <header className="flex items-center justify-between border-b bg-card px-4 py-3 lg:hidden">
          <div className="flex min-w-0 items-center gap-2">
            <img
              src={logoValentim}
              alt="Logo Instituto Valentim"
              className="size-9 shrink-0"
              width={36}
              height={36}
            />
            <span className="truncate font-display text-lg font-bold">Instituto Valentim</span>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="size-4" />
            Sair
          </Button>
        </header>

        <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 lg:px-8">
          <div>
            <p className="text-sm text-muted-foreground">Bom trabalho hoje 🎵</p>
            <h1 className="font-display text-2xl font-bold first-letter:uppercase sm:text-3xl">
              {now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
            </h1>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi
              icon={CalendarDays}
              label="Aulas hoje"
              value={`${todayDone}/${today.length}`}
              hint={today.length ? `${today.length - todayDone} restante(s)` : "Nenhuma aula hoje"}
              onClick={() => go("agenda")}
            />
            <Kpi
              icon={RotateCcw}
              label="Reposições pendentes"
              value={makeups}
              hint={makeups ? "Ver na agenda" : "Tudo em dia"}
              tone={makeups ? "accent" : undefined}
              onClick={() => go("agenda")}
            />
            <Kpi
              icon={CalendarClock}
              label="Renovações do mês"
              value={renewals}
              hint="Ver ordem de renovação"
              tone={renewals ? "warning" : undefined}
              onClick={() => setRenewalsOpen(true)}
            />
            <div className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-xs)]">
              <div className="flex items-center justify-between text-muted-foreground">
                <Wallet className="size-4" />
                <button
                  onClick={() => setShowMoney((v) => !v)}
                  aria-label={showMoney ? "Ocultar valores" : "Mostrar valores"}
                  className="rounded-md p-1 hover:bg-muted"
                >
                  {showMoney ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              <div className="tnum mt-2 text-2xl font-bold sm:text-2xl">
                {showMoney ? brl(revenue) : "R$ ••••"}
              </div>
              <div className="text-xs text-muted-foreground">Receita prevista no mês</div>
            </div>
          </div>

          <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)}>
            <TabsContent value="agenda" className="mt-0">
              <AgendaTab students={students} lessons={lessons} availability={availability} />
            </TabsContent>
            <TabsContent value="historico" className="mt-0">
              <HistoryTab students={students} lessons={lessons} />
            </TabsContent>
            <TabsContent value="alunos" className="mt-0">
              <StudentsTab students={students} lessons={lessons} />
            </TabsContent>
            <TabsContent value="lembretes" className="mt-0">
              <RemindersTab students={students} lessons={lessons} />
            </TabsContent>
            <TabsContent value="materiais" className="mt-0">
              <MaterialsTab students={students} materials={materials} assignments={assignments} />
            </TabsContent>
            <TabsContent value="horarios" className="mt-0">
              <AvailabilityTab availability={availability} lessons={lessons} />
            </TabsContent>
            <TabsContent value="contratos" className="mt-0">
              <ContractsTab
                students={students}
                templates={contractTemplates}
                contracts={studentContracts}
              />
            </TabsContent>
            <TabsContent value="financeiro" className="mt-0">
              <FinanceTab students={students} payments={payments} />
            </TabsContent>
          </Tabs>
          <InstituteSiteBanner variant="inline" className="mt-6" />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV.slice(0, 4).map((item) => (
          <button
            key={item.value}
            onClick={() => go(item.value)}
            className={cn(
              "flex flex-col items-center gap-0.5 py-2 text-[11px]",
              tab === item.value ? "font-semibold text-accent" : "text-muted-foreground",
            )}
          >
            <item.icon className="size-5" />
            {item.label}
          </button>
        ))}
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              "flex flex-col items-center gap-0.5 py-2 text-[11px]",
              extra.some((item) => item.value === tab)
                ? "font-semibold text-accent"
                : "text-muted-foreground",
            )}
          >
            <Menu className="size-5" />
            Mais
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="top" className="w-52">
            {extra.map((item) => (
              <DropdownMenuItem key={item.value} onSelect={() => go(item.value)}>
                <item.icon className="size-4" />
                {item.label}
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem asChild>
              <Link to="/fechamento" search={{ mes: ym }}>
                <FileText className="size-4" />
                Fechamento
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/exportar">
                <Printer className="size-4" />
                Exportar alunos
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/aluno">
                <Eye className="size-4" />
                Ver como aluno
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>
      {renewalsOpen && (
        <RenewalsDialog students={students} onClose={() => setRenewalsOpen(false)} />
      )}
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  hint,
  tone,
  onClick,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string | number;
  hint: string;
  tone?: "accent" | "warning" | undefined;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group rounded-2xl border bg-card p-4 text-left shadow-[var(--shadow-xs)] transition hover:border-accent/50"
    >
      <div className="flex items-center justify-between text-muted-foreground">
        <Icon className="size-4" />
        <ChevronRight className="size-4 opacity-0 transition group-hover:opacity-100" />
      </div>
      <div
        className={cn(
          "tnum mt-2 text-2xl font-bold sm:text-2xl",
          tone === "accent" && "text-accent",
          tone === "warning" && "text-warning-foreground",
        )}
      >
        {value}
      </div>
      <div className="text-xs font-medium">{label}</div>
      <div className="truncate text-[11px] text-muted-foreground">{hint}</div>
    </button>
  );
}
