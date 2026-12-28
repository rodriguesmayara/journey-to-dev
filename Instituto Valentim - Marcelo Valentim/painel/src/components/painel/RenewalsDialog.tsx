import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { PLANS, renewalOrder, type PlanType } from "@/lib/plans";
import type { Student } from "@/lib/data";
import { MessageCircle } from "lucide-react";
import { renewalText, whatsappLink } from "@/lib/whatsapp";

export function RenewalsDialog({
  students,
  onClose,
}: {
  students: Student[];
  onClose: () => void;
}) {
  const rows = renewalOrder(students);
  const today = new Date().toLocaleDateString("en-CA");
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="max-h-[85svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Renovação de planos</DialogTitle>
          <DialogDescription>Alunos ativos por vencimento do plano contratado.</DialogDescription>
        </DialogHeader>
        <ol className="divide-y">
          {rows.map((student) => (
            <li key={student.id} className="flex items-start justify-between gap-4 py-4">
              <div className="min-w-0">
                <p className="break-words font-semibold">{student.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {PLANS[student.plan_type as PlanType]?.label ?? student.plan_type}
                </p>
                <p className="text-xs text-muted-foreground">
                  {student.instruments.length ? student.instruments.join(", ") : student.instrument}
                </p>
              </div>
              <div className="shrink-0 text-right text-sm">
                <p className="font-semibold">
                  {student.plan_expires
                    ? new Date(student.plan_expires + "T12:00").toLocaleDateString("pt-BR")
                    : "Sem validade"}
                </p>
                {student.plan_expires && student.plan_expires < today && (
                  <p className="text-xs text-destructive">Plano vencido</p>
                )}
                {student.phone && (
                  <a
                    className="mt-2 inline-flex items-center gap-1 rounded-md bg-whatsapp px-2 py-1 text-xs font-medium text-whatsapp-foreground"
                    target="_blank"
                    rel="noreferrer"
                    href={whatsappLink(
                      student.phone,
                      renewalText(student.name, student.plan_expires),
                    )}
                  >
                    <MessageCircle className="size-3" />
                    Convidar a renovar
                  </a>
                )}
              </div>
            </li>
          ))}
          {!rows.length && (
            <li className="py-6 text-sm text-muted-foreground">
              Nenhum aluno ativo com plano de aulas.
            </li>
          )}
        </ol>
      </DialogContent>
    </Dialog>
  );
}
