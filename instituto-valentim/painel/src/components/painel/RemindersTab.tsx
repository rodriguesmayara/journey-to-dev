import { MessageCircle, CheckCircle2 } from "lucide-react";
import { monthlyReport } from "@/lib/reports";
import { reportText } from "@/lib/whatsapp";
import { isRegular } from "@/lib/plans";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { reminderText, whatsappLink } from "@/lib/whatsapp";
import { sameDay, useSave, type Lesson, type Student } from "@/lib/data";

export function RemindersTab({ students, lessons }: { students: Student[]; lessons: Lesson[] }) {
  const tomorrow = new Date(Date.now() + 864e5);
  const list = lessons.filter(
    (l) => l.status === "agendada" && sameDay(new Date(l.starts_at), tomorrow),
  );
  const byId = new Map(students.map((s) => [s.id, s]));
  const slotKey = (l: Lesson) => `${new Date(l.starts_at).getTime()}-${l.duration_min}`;
  const slotCount = new Map<string, number>();
  list.forEach((l) => slotCount.set(slotKey(l), (slotCount.get(slotKey(l)) ?? 0) + 1));
  const turmas = [
    ...new Set(list.filter((l) => (slotCount.get(slotKey(l)) ?? 0) > 1).map(slotKey)),
  ].map((key) => list.filter((l) => slotKey(l) === key));
  const mark = useSave<string>("lessons", (id) =>
    supabase.from("lessons").update({ reminder_sent_at: new Date().toISOString() }).eq("id", id),
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold">Aulas de amanhã</h2>
        <p className="text-sm text-muted-foreground">
          {tomorrow.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}{" "}
          — toque em enviar para abrir o WhatsApp com a mensagem pronta.
        </p>
      </div>
      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          Nenhuma aula agendada para amanhã.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {list.map((l) => {
            const st = byId.get(l.student_id);
            if (!st) return null;
            const text = reminderText(st.name, new Date(l.starts_at), st.instrument);
            return (
              <li key={l.id} className="rounded-xl border bg-card p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{st.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {st.phone || "Sem telefone cadastrado"}
                    </div>
                  </div>
                  {l.reminder_sent_at && (
                    <span className="flex items-center gap-1 text-xs text-success">
                      <CheckCircle2 className="size-4" />
                      Enviado
                    </span>
                  )}
                </div>
                <p className="rounded-lg bg-muted p-3 text-sm">{text}</p>
                <Button
                  asChild={!!st.phone}
                  disabled={!st.phone}
                  className="w-full bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90"
                >
                  {st.phone ? (
                    <a
                      href={whatsappLink(st.phone, text)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => mark.mutate(l.id)}
                    >
                      <MessageCircle className="size-4" />
                      {l.reminder_sent_at ? "Enviar novamente" : "Enviar lembrete"}
                    </a>
                  ) : (
                    <span>Cadastre o telefone do aluno</span>
                  )}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
      {turmas.map((turma) => {
        const time = new Date(turma[0]!.starts_at).toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        });
        const pending = turma.filter((l) => !l.reminder_sent_at && byId.get(l.student_id)?.phone);
        return (
          <section key={turma[0]!.id} className="space-y-3 rounded-xl border bg-card p-4">
            <div>
              <h3 className="font-display text-lg font-bold">
                Turma das {time} · {turma.length} alunos
              </h3>
              <p className="text-sm text-muted-foreground">
                O WhatsApp abre um chat por aluno. Toque em cada nome para enviar o lembrete; os
                enviados ficam marcados.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {turma.map((l) => {
                const st = byId.get(l.student_id);
                if (!st) return null;
                return st.phone ? (
                  <Button
                    key={l.id}
                    asChild
                    size="sm"
                    variant={l.reminder_sent_at ? "outline" : "default"}
                    className={
                      l.reminder_sent_at
                        ? ""
                        : "bg-whatsapp text-whatsapp-foreground hover:bg-whatsapp/90"
                    }
                  >
                    <a
                      href={whatsappLink(
                        st.phone,
                        reminderText(st.name, new Date(l.starts_at), st.instrument),
                      )}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => mark.mutate(l.id)}
                    >
                      {l.reminder_sent_at ? (
                        <CheckCircle2 className="size-4" />
                      ) : (
                        <MessageCircle className="size-4" />
                      )}
                      {st.name}
                    </a>
                  </Button>
                ) : (
                  <Button key={l.id} size="sm" variant="outline" disabled>
                    {st.name} (sem telefone)
                  </Button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground">
              {pending.length === 0
                ? "Todos os lembretes da turma foram enviados."
                : `Faltam ${pending.length} lembrete(s).`}
            </p>
          </section>
        );
      })}
      <MonthlyReports students={students} lessons={lessons} />
    </div>
  );
}

function MonthlyReports({ students, lessons }: { students: Student[]; lessons: Lesson[] }) {
  const now = new Date();
  const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const label = now.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const list = students.filter(isRegular);
  return (
    <section className="space-y-3 pt-6">
      <div>
        <h2 className="font-display text-xl font-bold">
          Boletim de evolução — <span className="capitalize">{label}</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Resumo do mês pronto para enviar ao aluno ou responsável.
        </p>
      </div>
      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed p-8 text-center text-muted-foreground">
          Nenhum aluno ativo.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {list.map((st) => {
            const text = reportText(st.name, label, monthlyReport(lessons, st.id, ym));
            return (
              <li key={st.id} className="space-y-3 rounded-xl border bg-card p-4">
                <div className="font-semibold">{st.name}</div>
                <p className="whitespace-pre-line rounded-lg bg-muted p-3 text-sm">{text}</p>
                <Button
                  asChild={!!st.phone}
                  disabled={!st.phone}
                  variant="outline"
                  className="w-full"
                >
                  {st.phone ? (
                    <a href={whatsappLink(st.phone, text)} target="_blank" rel="noreferrer">
                      <MessageCircle className="size-4" />
                      Enviar boletim
                    </a>
                  ) : (
                    <span>Cadastre o telefone do aluno</span>
                  )}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
