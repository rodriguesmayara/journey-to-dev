import { useMemo, useState } from "react";
import { CheckCircle2, Clock, FileText, Pencil, Plus, Send, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import assinaturaMarcelo from "@/assets/assinatura-marcelo.jpg";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  brl,
  useSave,
  type ContractTemplate,
  type Student,
  type StudentContract,
} from "@/lib/data";
import { PLANS, type PlanType } from "@/lib/plans";
import { OFFICIAL_IVEM_CONTRACTS } from "@/lib/contractTemplatesSeed";

const DEFAULT_CONTRACT_BODY = `CONTRATO DE PRESTAÇÃO DE SERVIÇOS MUSICAIS — INSTITUTO VALENTIM

Aluno(a): {{aluno}}
Instrumento: {{instrumento}}
Plano / Pacote: {{plano}}
Valor acordado: {{valor}} (vencimento todo dia {{dia_pagamento}})

1. OBJETO
O Instituto Valentim compromete-se a ministrar aulas de música conforme o plano {{plano}}, no formato combinado com o professor Marcelo Valentim.

2. REPOSIÇÕES E AVISOS
Caso não possa comparecer à aula, o(a) aluno(a) deve avisar com antecedência mínima de 24 horas pelo painel ou WhatsApp do professor para alinhamento de reposição.

3. MENSALIDADE
O pagamento mensal no valor de {{valor}} deve ser realizado até o dia {{dia_pagamento}} de cada mês.

São Paulo / Santo André, {{data}}.`;

const TEMPLATE_VARS = [
  "{{aluno}}",
  "{{instrumento}}",
  "{{plano}}",
  "{{valor}}",
  "{{dia_pagamento}}",
  "{{data}}",
];

function fillTemplateVariables(body: string, student: Student): string {
  const planLabel = PLANS[student.plan_type as PlanType]?.label ?? student.plan_type;
  const valor =
    student.plan_value > 0 ? brl(Number(student.plan_value)) : "Conforme combinado";
  const dia = student.payment_day ? String(student.payment_day) : "10";
  const instrumento = student.instruments?.length
    ? student.instruments.join(", ")
    : student.instrument;
  const hoje = new Date().toLocaleDateString("pt-BR");

  return body
    .replaceAll("{{aluno}}", student.name)
    .replaceAll("{{instrumento}}", instrumento)
    .replaceAll("{{plano}}", planLabel)
    .replaceAll("{{valor}}", valor)
    .replaceAll("{{dia_pagamento}}", dia)
    .replaceAll("{{data}}", hoje);
}

export function ContractsTab({
  students,
  templates,
  contracts,
}: {
  students: Student[];
  templates: ContractTemplate[];
  contracts: StudentContract[];
}) {
  const activeStudents = useMemo(
    () => students.filter((s) => s.active).sort((a, b) => a.name.localeCompare(b.name)),
    [students],
  );

  // Estado do formulário de modelo
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [tplTitle, setTplTitle] = useState("");
  const [tplPlan, setTplPlan] = useState<string>("todos");
  const [tplBody, setTplBody] = useState(DEFAULT_CONTRACT_BODY);

  // Estado do envio para o aluno
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    activeStudents[0]?.id ?? "",
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("");
  const [sendTitle, setSendTitle] = useState("");
  const [sendBody, setSendBody] = useState("");
  const [previewContract, setPreviewContract] = useState<StudentContract | null>(null);

  const saveTemplate = useSave<{
    id?: string | undefined;
    title: string;
    plan_type: string;
    body: string;
  }>("contract-templates", (payload) =>
    payload.id
      ? supabase
          .from("contract_templates")
          .update({
            title: payload.title,
            plan_type: payload.plan_type,
            body: payload.body,
            updated_at: new Date().toISOString(),
          })
          .eq("id", payload.id)
      : supabase.from("contract_templates").insert({
          title: payload.title,
          plan_type: payload.plan_type,
          body: payload.body,
        }),
  );

  const deleteTemplate = useSave<string>("contract-templates", (id) =>
    supabase.from("contract_templates").delete().eq("id", id),
  );

  const sendContract = useSave<{
    student_id: string;
    template_id: string | null;
    title: string;
    body: string;
  }>("student-contracts", (payload) => supabase.from("student_contracts").insert(payload));

  const deleteContract = useSave<string>("student-contracts", (id) =>
    supabase.from("student_contracts").delete().eq("id", id),
  );

  const seedOfficialTemplates = useSave<void>("contract-templates", async () => {
    const existingTitles = new Set(templates.map((t) => t.title));
    const missing = OFFICIAL_IVEM_CONTRACTS.filter((t) => !existingTitles.has(t.title));
    if (missing.length === 0) return { error: null };
    return supabase.from("contract_templates").insert(missing);
  });

  const resetTemplateForm = () => {
    setEditingTemplateId(null);
    setTplTitle("");
    setTplPlan("todos");
    setTplBody(DEFAULT_CONTRACT_BODY);
  };

  const applyTemplateForStudent = (studentId: string, templateId?: string) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;

    const matched =
      (templateId ? templates.find((t) => t.id === templateId) : null) ??
      templates.find((t) => t.plan_type === student.plan_type) ??
      templates[0];

    if (matched) {
      setSelectedTemplateId(matched.id);
      setSendTitle(matched.title);
      setSendBody(fillTemplateVariables(matched.body, student));
    } else {
      setSelectedTemplateId("");
      setSendTitle("Contrato de Aulas — Instituto Valentim");
      setSendBody(fillTemplateVariables(DEFAULT_CONTRACT_BODY, student));
    }
  };

  const handleSelectStudent = (id: string) => {
    setSelectedStudentId(id);
    applyTemplateForStudent(id);
  };

  const handleSelectTemplateForSend = (tid: string) => {
    setSelectedTemplateId(tid);
    if (selectedStudentId) {
      applyTemplateForStudent(selectedStudentId, tid);
    }
  };

  return (
    <div className="space-y-8">
      {/* Seção 1: Modelos editáveis */}
      <section className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold">Modelos de contrato</h2>
              <p className="text-xs text-muted-foreground">
                Salve modelos editáveis por pacote para reutilizar com qualquer aluno.
              </p>
            </div>
            {editingTemplateId && (
              <Button type="button" size="sm" variant="outline" onClick={resetTemplateForm}>
                <Plus className="size-3.5" />
                Novo
              </Button>
            )}
          </div>

          {templates.length === 0 ? (
            <div className="space-y-3 rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              <p>Nenhum modelo salvo ainda.</p>
              <Button
                type="button"
                variant="outline"
                disabled={seedOfficialTemplates.isPending}
                onClick={() =>
                  seedOfficialTemplates.mutate(undefined, {
                    onSuccess: () => toast.success("4 modelos oficiais do IVEM carregados!"),
                    onError: () =>
                      toast.error(
                        "Não foi possível carregar. Confira se o SQL 0009_contracts.sql já foi rodado no Supabase.",
                      ),
                  })
                }
              >
                <Sparkles className="size-4" />
                Carregar 4 modelos oficiais do IVEM
              </Button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {templates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-xl border bg-card p-4 shadow-[var(--shadow-xs)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{tpl.title}</h3>
                      <Badge variant="secondary" className="mt-1">
                        {tpl.plan_type === "todos"
                          ? "Todos os pacotes"
                          : (PLANS[tpl.plan_type as PlanType]?.label ?? tpl.plan_type)}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Editar modelo"
                        onClick={() => {
                          setEditingTemplateId(tpl.id);
                          setTplTitle(tpl.title);
                          setTplPlan(tpl.plan_type);
                          setTplBody(tpl.body);
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Excluir modelo"
                        onClick={() =>
                          deleteTemplate.mutate(tpl.id, {
                            onSuccess: () => toast.success("Modelo removido."),
                          })
                        }
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{tpl.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <form
          className="space-y-3 rounded-2xl border bg-card p-5 shadow-[var(--shadow-xs)]"
          onSubmit={(e) => {
            e.preventDefault();
            if (!tplTitle.trim() || !tplBody.trim()) {
              toast.error("Preencha o título e o texto do modelo.");
              return;
            }
            saveTemplate.mutate(
              {
                id: editingTemplateId ?? undefined,
                title: tplTitle.trim(),
                plan_type: tplPlan,
                body: tplBody.trim(),
              },
              {
                onSuccess: () => {
                  toast.success(editingTemplateId ? "Modelo atualizado!" : "Modelo salvo!");
                  resetTemplateForm();
                },
                onError: () =>
                  toast.error(
                    "Não foi possível salvar. Confira se a migração 0009_contracts.sql já foi executada no Supabase.",
                  ),
              },
            );
          }}
        >
          <h3 className="font-display text-base font-bold">
            {editingTemplateId ? "Editar modelo de contrato" : "Criar novo modelo"}
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="tpl-title">Nome do modelo</Label>
              <Input
                id="tpl-title"
                value={tplTitle}
                onChange={(e) => setTplTitle(e.target.value)}
                placeholder="Ex.: Contrato Mensal Individual"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Pacote vinculado</Label>
              <Select value={tplPlan} onValueChange={setTplPlan}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todos">Qualquer pacote</SelectItem>
                  {Object.entries(PLANS).map(([key, plan]) => (
                    <SelectItem key={key} value={key}>
                      {plan.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="tpl-body">Texto do contrato</Label>
              <div className="flex flex-wrap gap-1">
                {TEMPLATE_VARS.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setTplBody((prev) => `${prev}${prev.endsWith(" ") ? "" : " "}${v}`)}
                    className="rounded-md border bg-muted/60 px-1.5 py-0.5 text-[11px] font-mono hover:border-accent"
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <Textarea
              id="tpl-body"
              rows={9}
              value={tplBody}
              onChange={(e) => setTplBody(e.target.value)}
            />
          </div>

          <Button type="submit" className="w-full" disabled={saveTemplate.isPending}>
            <FileText className="size-4" />
            {editingTemplateId ? "Salvar alterações do modelo" : "Salvar modelo"}
          </Button>
        </form>
      </section>

      {/* Seção 2: Disponibilizar para o aluno e acompanhar confirmações */}
      <section className="grid gap-6 border-t pt-6 lg:grid-cols-[1fr_1fr]">
        <form
          className="space-y-3 rounded-2xl border bg-card p-5 shadow-[var(--shadow-xs)]"
          onSubmit={(e) => {
            e.preventDefault();
            if (!selectedStudentId || !sendTitle.trim() || !sendBody.trim()) {
              toast.error("Escolha o aluno e preencha o contrato antes de enviar.");
              return;
            }
            sendContract.mutate(
              {
                student_id: selectedStudentId,
                template_id: selectedTemplateId || null,
                title: sendTitle.trim(),
                body: sendBody.trim(),
              },
              {
                onSuccess: () => toast.success("Contrato disponibilizado no painel do aluno!"),
                onError: () => toast.error("Erro ao disponibilizar contrato."),
              },
            );
          }}
        >
          <div>
            <h2 className="font-display text-lg font-bold">Disponibilizar no app do aluno</h2>
            <p className="text-xs text-muted-foreground">
              Ao escolher o aluno, o sistema preenche o modelo do pacote dele para você revisar.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Aluno</Label>
              <Select value={selectedStudentId} onValueChange={handleSelectStudent}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um aluno" />
                </SelectTrigger>
                <SelectContent>
                  {activeStudents.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} ({PLANS[s.plan_type as PlanType]?.label ?? s.plan_type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Modelo</Label>
              <Select value={selectedTemplateId} onValueChange={handleSelectTemplateForSend}>
                <SelectTrigger>
                  <SelectValue placeholder="Padrão / automático" />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="send-title">Título para o aluno</Label>
            <Input
              id="send-title"
              value={sendTitle}
              onChange={(e) => setSendTitle(e.target.value)}
              placeholder="Ex.: Contrato de Aulas — Mensal Individual"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="send-body">Texto preenchido (editável)</Label>
              {selectedStudentId && !sendBody && (
                <button
                  type="button"
                  onClick={() => applyTemplateForStudent(selectedStudentId)}
                  className="text-xs font-medium text-accent hover:underline"
                >
                  Preencher com dados do aluno
                </button>
              )}
            </div>
            <Textarea
              id="send-body"
              rows={8}
              value={sendBody}
              onChange={(e) => setSendBody(e.target.value)}
              placeholder="Selecione um aluno acima para gerar o texto..."
            />
          </div>

          <Button type="submit" className="w-full" disabled={sendContract.isPending}>
            <Send className="size-4" />
            Disponibilizar contrato no painel do aluno
          </Button>
        </form>

        <div className="space-y-3">
          <div>
            <h2 className="font-display text-lg font-bold">Contratos enviados</h2>
            <p className="text-xs text-muted-foreground">
              Acompanhe quais alunos já leram e confirmaram o contrato pelo app.
            </p>
          </div>

          {contracts.length === 0 ? (
            <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              Nenhum contrato enviado aos alunos ainda.
            </div>
          ) : (
            <div className="space-y-2.5">
              {contracts.map((c) => {
                const student = students.find((s) => s.id === c.student_id);
                const accepted = c.status === "aceito";
                return (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-3.5 shadow-[var(--shadow-xs)]"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">{student?.name ?? "Aluno"}</p>
                      <p className="truncate text-xs text-muted-foreground">{c.title}</p>
                      {accepted && c.accepted_at && (
                        <p className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400">
                          Confirmado em{" "}
                          {new Date(c.accepted_at).toLocaleDateString("pt-BR")}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        className={
                          accepted
                            ? "border-0 bg-status-present text-status-present-foreground"
                            : "border-0 bg-warning text-warning-foreground"
                        }
                      >
                        {accepted ? (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="size-3" />
                            Confirmado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="size-3" />
                            Pendente
                          </span>
                        )}
                      </Badge>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setPreviewContract(c)}
                      >
                        Ver
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label="Excluir contrato"
                        onClick={() =>
                          deleteContract.mutate(c.id, {
                            onSuccess: () => toast.success("Contrato removido."),
                          })
                        }
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Dialog open={Boolean(previewContract)} onOpenChange={() => setPreviewContract(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{previewContract?.title}</DialogTitle>
          </DialogHeader>
          <div className="whitespace-pre-line rounded-xl bg-muted/50 p-4 text-sm leading-relaxed">
            {previewContract?.body}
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
        </DialogContent>
      </Dialog>
    </div>
  );
}
