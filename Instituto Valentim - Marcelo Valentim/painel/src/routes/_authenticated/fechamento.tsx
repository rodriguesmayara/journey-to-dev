import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { brl, paymentsQuery, studentsQuery } from "@/lib/data";
import logoValentim from "@/assets/logo-ivem.png";

const KIND: Record<string, string> = {
  plano: "Plano de aulas",
  mentoria: "Mentoria/Assessoria",
  outro: "Outro",
};
const currentYm = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

export const Route = createFileRoute("/_authenticated/fechamento")({
  validateSearch: (s: Record<string, unknown>) => ({
    mes: typeof s["mes"] === "string" && /^\d{4}-\d{2}$/.test(s["mes"]) ? s["mes"] : currentYm(),
  }),
  head: () => ({
    meta: [
      { title: "Fechamento financeiro do mês — Instituto Valentim" },
      {
        name: "description",
        content:
          "Relatório mensal de valores recebidos e a receber do Instituto Valentim para impressão.",
      },
      { property: "og:title", content: "Fechamento financeiro — Instituto Valentim" },
      { property: "og:description", content: "Recebido e a receber no mês, pronto para imprimir." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(paymentsQuery),
      context.queryClient.ensureQueryData(studentsQuery),
    ]),
  component: Closing,
});

function Closing() {
  const { mes } = Route.useSearch();
  const { data: payments } = useSuspenseQuery(paymentsQuery);
  const { data: students } = useSuspenseQuery(studentsQuery);
  const rows = payments
    .filter((p) => p.due_date.startsWith(mes))
    .sort((a, b) => a.due_date.localeCompare(b.due_date));
  const total = rows.reduce((a, p) => a + Number(p.amount), 0);
  const received = rows.filter((p) => p.paid_at).reduce((a, p) => a + Number(p.amount), 0);
  const label = new Date(`${mes}-15T12:00`).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  const name = (id: string | null) => students.find((s) => s.id === id)?.name ?? "—";
  return (
    <main className="student-report mx-auto max-w-6xl px-4 py-8 sm:px-8">
      <div className="report-controls mb-8 flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline">
          <Link to="/painel">
            <ArrowLeft className="size-4" />
            Voltar ao painel
          </Link>
        </Button>
        <Button onClick={() => window.print()}>
          <Printer className="size-4" />
          Imprimir / Salvar PDF
        </Button>
      </div>
      <header className="mb-6 flex items-center gap-4 border-b-2 border-secondary pb-5">
        <img
          src={logoValentim}
          alt="Instituto Valentim"
          width={48}
          height={48}
          className="size-12 shrink-0"
        />
        <div>
          <p className="font-display text-xl font-bold">Instituto Valentim</p>
          <h1 className="mt-1 text-lg font-semibold capitalize">Fechamento financeiro — {label}</h1>
          <p className="text-sm text-muted-foreground">
            Previsto {brl(total)} · Recebido {brl(received)} · A receber {brl(total - received)}
          </p>
        </div>
      </header>
      <div className="report-table overflow-x-auto">
        <table className="w-full min-w-[700px] border-collapse text-left text-sm">
          <thead className="bg-primary text-primary-foreground">
            <tr>
              {["Aluno", "Tipo", "Descrição", "Vencimento", "Valor", "Situação"].map((l) => (
                <th key={l} scope="col" className="px-3 py-3 font-semibold">
                  {l}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b even:bg-muted/40">
                <td className="px-3 py-3 font-semibold">{name(p.student_id)}</td>
                <td className="px-3 py-3">{KIND[p.kind] ?? p.kind}</td>
                <td className="px-3 py-3">{p.description || "—"}</td>
                <td className="px-3 py-3">
                  {new Date(p.due_date + "T12:00").toLocaleDateString("pt-BR")}
                </td>
                <td className="px-3 py-3">{brl(Number(p.amount))}</td>
                <td className="px-3 py-3">
                  {p.paid_at
                    ? `Pago em ${new Date(p.paid_at + "T12:00").toLocaleDateString("pt-BR")}`
                    : "Em aberto"}
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-muted-foreground">
                  Nenhum lançamento neste mês.
                </td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <td colSpan={4} className="px-3 py-3 text-right">
                Total recebido
              </td>
              <td colSpan={2} className="px-3 py-3">
                {brl(received)} de {brl(total)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </main>
  );
}
