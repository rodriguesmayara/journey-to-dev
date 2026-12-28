import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { studentsQuery } from "@/lib/data";
import { MENTORING, PLANS, type Mentoring, type PlanType } from "@/lib/plans";
import logoValentim from "@/assets/logo-ivem.png";

export const Route = createFileRoute("/_authenticated/exportar")({
  head: () => ({
    meta: [
      { title: "Lista de alunos para impressão — Instituto Valentim" },
      {
        name: "description",
        content:
          "Relatório de alunos, planos, modalidades, vencimentos e mentoria do Instituto Valentim.",
      },
      { property: "og:title", content: "Lista de alunos — Instituto Valentim" },
      { property: "og:description", content: "Relatório de planos e mentoria para impressão." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(studentsQuery),
  component: ExportStudents,
});

function ExportStudents() {
  const { data: students } = useSuspenseQuery(studentsQuery);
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
        <p className="w-full text-sm text-muted-foreground">
          Para exportar em PDF, escolha “Salvar como PDF” na janela de impressão.
        </p>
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
          <h1 className="mt-1 text-lg font-semibold">Lista de alunos</h1>
          <p className="text-sm text-muted-foreground">
            {students.length} alunos cadastrados · Ensino musical
          </p>
        </div>
      </header>
      <div className="report-table overflow-x-auto">
        <table className="w-full min-w-[800px] border-collapse text-left text-sm">
          <thead className="bg-primary text-primary-foreground">
            <tr>
              {[
                "Aluno",
                "Instrumentos",
                "Plano",
                "Modalidade",
                "Vencimento do plano",
                "Mentoria",
                "Situação",
              ].map((label) => (
                <th key={label} scope="col" className="px-3 py-3 font-semibold">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-b even:bg-muted/40">
                <td className="px-3 py-3 font-semibold">{student.name}</td>
                <td className="px-3 py-3">
                  {student.instruments.length
                    ? student.instruments.join(", ")
                    : student.instrument || "—"}
                </td>
                <td className="px-3 py-3">
                  {PLANS[student.plan_type as PlanType]?.label ?? student.plan_type}
                </td>
                <td className="px-3 py-3">
                  {student.plan_type === "nenhum"
                    ? "Sem aulas regulares"
                    : student.plan_type.startsWith("grupo_")
                      ? "Grupo"
                      : "Individual"}
                </td>
                <td className="px-3 py-3">
                  {student.plan_type !== "nenhum" && student.plan_expires
                    ? new Date(student.plan_expires + "T12:00").toLocaleDateString("pt-BR")
                    : "—"}
                </td>
                <td className="px-3 py-3">
                  {MENTORING[student.mentoring as Mentoring] ?? student.mentoring}
                </td>
                <td className="px-3 py-3">{student.active ? "Ativo" : "Inativo"}</td>
              </tr>
            ))}
            {!students.length && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-muted-foreground">
                  Nenhum aluno cadastrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
