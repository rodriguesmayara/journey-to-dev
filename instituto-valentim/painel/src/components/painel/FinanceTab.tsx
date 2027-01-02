import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MENTORING_PRICE, PLANS, resolvePaymentLink, type PlanType } from "@/lib/plans";
import { toast } from "sonner";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Link2,
  MessageCircle,
  Plus,
  Printer,
  Trash2,
  Wand2,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { chargeText, whatsappLink } from "@/lib/whatsapp";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  brl,
  planPaymentLinksQuery,
  useSave,
  type Payment,
  type PlanPaymentLink,
  type Student,
} from "@/lib/data";
import { coversMonth, isRegular } from "@/lib/plans";
import { cn } from "@/lib/utils";

const KIND: Record<string, string> = {
  plano: "Plano de aulas",
  mentoria: "Mentoria/Assessoria",
  outro: "Outro",
};
const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function FinanceTab({ students, payments }: { students: Student[]; payments: Payment[] }) {
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [adding, setAdding] = useState(false);
  const [editingPlanLinks, setEditingPlanLinks] = useState(false);
  const { data: planLinks = [] } = useQuery(planPaymentLinksQuery);
  const studentOf = (id: string | null) => students.find((s) => s.id === id) ?? null;
  const prefix = iso(month).slice(0, 7);
  const rows = payments
    .filter((p) => p.due_date.startsWith(prefix))
    .sort((a, b) => a.due_date.localeCompare(b.due_date));
  const name = (id: string | null) => students.find((s) => s.id === id)?.name ?? "—";
  const phone = (id: string | null) => students.find((s) => s.id === id)?.phone ?? "";
  const total = rows.reduce((a, p) => a + Number(p.amount), 0);
  const received = rows.filter((p) => p.paid_at).reduce((a, p) => a + Number(p.amount), 0);
  const today = iso(new Date());
  const overdue = rows
    .filter((p) => !p.paid_at && p.due_date < today)
    .reduce((a, p) => a + Number(p.amount), 0);

  const isPast = prefix < today.slice(0, 7);
  const missing = isPast
    ? []
    : students.filter(
        (s) =>
          isRegular(s) &&
          s.payment_day &&
          coversMonth(s, prefix) &&
          !rows.some((p) => p.kind === "plano" && p.student_id === s.id),
      );
  const generate = useSave<void>("payments", () =>
    supabase.from("payments").insert(
      missing.map((s) => {
        const last = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
        return {
          student_id: s.id,
          kind: "plano",
          amount: Number(s.plan_value),
          description: "Mensalidade",
          due_date: `${prefix}-${String(Math.min(s.payment_day ?? 1, last)).padStart(2, "0")}`,
        };
      }),
    ),
  );
  const togglePaid = useSave<Payment>("payments", (p) =>
    supabase
      .from("payments")
      .update({ paid_at: p.paid_at ? null : today })
      .eq("id", p.id),
  );
  const remove = useSave<string>("payments", (id) =>
    supabase.from("payments").delete().eq("id", id),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-36 text-center font-display text-lg font-semibold capitalize">
            {month.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {missing.length > 0 && (
            <Button
              variant="outline"
              disabled={generate.isPending}
              onClick={() =>
                generate.mutate(undefined, {
                  onSuccess: () => toast.success(`${missing.length} cobrança(s) criada(s)`),
                })
              }
            >
              <Wand2 className="size-4" />
              Gerar mensalidades ({missing.length})
            </Button>
          )}
          <Button variant="outline" onClick={() => setEditingPlanLinks(true)}>
            <Link2 className="size-4" />
            Links por plano
          </Button>
          <Button asChild variant="outline">
            <Link to="/fechamento" search={{ mes: prefix }}>
              <Printer className="size-4" />
              Fechamento do mês
            </Link>
          </Button>
          <Button onClick={() => setAdding(true)}>
            <Plus className="size-4" />
            Lançamento
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Previsto no mês" value={brl(total)} />
        <Kpi label="Recebido" value={brl(received)} tone="text-success" />
        <Kpi label="A receber" value={brl(total - received)} />
        <Kpi
          label="Em atraso"
          value={brl(overdue)}
          tone={overdue ? "text-destructive" : undefined}
        />
      </div>
      <div className="rounded-xl border bg-card">
        <ul className="divide-y">
          {rows.map((p) => {
            const late = !p.paid_at && p.due_date < today;
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-3 p-3 text-sm">
                <div className="flex-1 min-w-40">
                  <div className="font-semibold">{name(p.student_id)}</div>
                  <div className="text-xs text-muted-foreground">
                    {KIND[p.kind] ?? p.kind}
                    {p.description ? ` · ${p.description}` : ""} · vence{" "}
                    {new Date(p.due_date + "T12:00").toLocaleDateString("pt-BR")}
                  </div>
                </div>
                <span className="font-semibold">{brl(Number(p.amount))}</span>
                <Button
                  size="sm"
                  variant={p.paid_at ? "default" : "outline"}
                  className={cn(late && "border-destructive text-destructive")}
                  onClick={() => togglePaid.mutate(p)}
                >
                  <Check className="size-4" />
                  {p.paid_at ? "Pago" : late ? "Atrasado" : "Pendente"}
                </Button>
                {!p.paid_at && phone(p.student_id) && (
                  <Button
                    asChild
                    size="sm"
                    className="bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90"
                  >
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={whatsappLink(
                        phone(p.student_id),
                        (() => {
                          const base = chargeText(
                            name(p.student_id),
                            Number(p.amount),
                            p.due_date,
                            today,
                          );
                          const link = resolvePaymentLink(studentOf(p.student_id), planLinks);
                          return link ? `${base}\n\nLink para pagamento: ${link}` : base;
                        })(),
                      )}
                    >
                      <MessageCircle className="size-4" />
                      Cobrar
                    </a>
                  </Button>
                )}
                <Button size="icon" variant="ghost" onClick={() => remove.mutate(p.id)}>
                  <Trash2 className="size-4" />
                </Button>
              </li>
            );
          })}
          {rows.length === 0 && (
            <li className="p-6 text-center text-sm text-muted-foreground">
              Nenhum lançamento neste mês. Cadastre o valor e o dia de pagamento nos alunos para
              gerar as mensalidades.
            </li>
          )}
        </ul>
      </div>
      {editingPlanLinks && (
        <PlanPaymentLinksDialog
          initial={planLinks}
          onClose={() => setEditingPlanLinks(false)}
        />
      )}
      {adding && (
        <PaymentForm
          students={students}
          defaultDate={`${prefix}-${String(new Date().getDate()).padStart(2, "0")}`}
          onClose={() => setAdding(false)}
        />
      )}
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone?: string | undefined }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className={cn("font-display text-xl font-bold", tone)}>{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function PaymentForm({
  students,
  defaultDate,
  onClose,
}: {
  students: Student[];
  defaultDate: string;
  onClose: () => void;
}) {
  const [f, setF] = useState({
    student_id: "",
    kind: "mentoria",
    description: "Sessão de mentoria",
    amount: String(MENTORING_PRICE),
    due_date: defaultDate,
    paid: false,
  });
  const save = useSave<void>("payments", () =>
    supabase.from("payments").insert({
      student_id: f.student_id || null,
      kind: f.kind,
      description: f.description,
      amount: Number(f.amount) || 0,
      due_date: f.due_date,
      paid_at: f.paid ? f.due_date : null,
    }),
  );
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo lançamento</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate(undefined, {
              onSuccess: () => {
                toast.success("Lançamento salvo");
                onClose();
              },
              onError: () => toast.error("Erro ao salvar"),
            });
          }}
        >
          <div className="space-y-1.5">
            <Label>Aluno</Label>
            <Select value={f.student_id} onValueChange={(v) => setF({ ...f, student_id: v })}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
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
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <Select value={f.kind} onValueChange={(v) => setF({ ...f, kind: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(KIND).map(([k, l]) => (
                    <SelectItem key={k} value={k}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Valor (R$)</Label>
              <Input
                required
                type="number"
                step="0.01"
                value={f.amount}
                onChange={(e) => setF({ ...f, amount: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Descrição</Label>
            <Input
              value={f.description}
              onChange={(e) => setF({ ...f, description: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Vencimento</Label>
            <Input
              required
              type="date"
              value={f.due_date}
              onChange={(e) => setF({ ...f, due_date: e.target.value })}
            />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={f.paid}
              onChange={(e) => setF({ ...f, paid: e.target.checked })}
            />
            Já foi pago
          </label>
          <Button className="w-full" disabled={save.isPending}>
            Salvar
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const PLAN_KEYS = (Object.keys(PLANS) as PlanType[]).filter((key) => key !== "nenhum");

function PlanPaymentLinksDialog({
  initial,
  onClose,
}: {
  initial: PlanPaymentLink[];
  onClose: () => void;
}) {
  const [links, setLinks] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      PLAN_KEYS.map((key) => [
        key,
        initial.find((item) => item.plan_type === key)?.payment_link ?? "",
      ]),
    ),
  );

  const save = useSave<void>("plan-payment-links", async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Sessão expirada");

    const rows = PLAN_KEYS.map((plan_type) => ({
      owner_id: user.id,
      plan_type,
      payment_link: (links[plan_type] ?? "").trim(),
      updated_at: new Date().toISOString(),
    }));
    return supabase.from("plan_payment_links").upsert(rows, { onConflict: "owner_id,plan_type" });
  });

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Links de pagamento por plano (InfinitePay)</DialogTitle>
        </DialogHeader>
        <p className="text-xs text-muted-foreground">
          Cole aqui o link de assinatura/recorrência de cada plano. Alunos sem link individual
          receberão automaticamente o link do plano deles.
        </p>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate(undefined, {
              onSuccess: () => {
                toast.success("Links dos planos salvos");
                onClose();
              },
              onError: () => toast.error("Não foi possível salvar os links"),
            });
          }}
        >
          {PLAN_KEYS.map((key) => (
            <div key={key} className="space-y-1">
              <Label htmlFor={`plan-link-${key}`}>
                {PLANS[key].label} ({brl(PLANS[key].price)}/mês)
              </Label>
              <Input
                id={`plan-link-${key}`}
                type="url"
                placeholder="https://..."
                value={links[key] ?? ""}
                onChange={(e) => setLinks((prev) => ({ ...prev, [key]: e.target.value }))}
              />
            </div>
          ))}
          <Button className="w-full" disabled={save.isPending}>
            {save.isPending ? "Salvando…" : "Salvar links"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
