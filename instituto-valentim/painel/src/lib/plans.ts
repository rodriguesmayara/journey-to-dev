/** Tabela oficial Instituto Valentim 2026 (valor por mês). */
export const PLANS = {
  nenhum: { label: "Sem plano regular", months: 0, price: 0 },
  mensal: { label: "Individual · Mensal recorrente", months: 1, price: 240 },
  trimestral: { label: "Individual · Trimestral", months: 3, price: 230 },
  semestral: { label: "Individual · Semestral", months: 6, price: 220 },
  grupo_dupla: { label: "Grupo · Dupla", months: 1, price: 160 },
  grupo_3a5: { label: "Grupo · 3 a 5 pessoas", months: 1, price: 120 },
  grupo_6a10: { label: "Grupo · 6 a 10 pessoas", months: 1, price: 100 },
  grupo_11: { label: "Grupo · 11 ou mais", months: 1, price: 80 },
} as const;

/** Mentoria & Assessoria: valor por sessão (~40 min). */
export const MENTORING_PRICE = 120;

export const planPrice = (plan: string) => PLANS[plan as PlanType]?.price ?? 0;
export type PlanType = keyof typeof PLANS;

export const MENTORING = {
  nao: "Não",
  solicitou: "Solicitou",
  fez: "Já fez",
} as const;
export type Mentoring = keyof typeof MENTORING;

export const INSTRUMENTS = [
  "Piano",
  "Teclado",
  "Canto",
  "Violão",
  "Baixo",
  "Flauta doce",
  "Teoria musical",
];

/** Expiry date (YYYY-MM-DD) = start + plan months. */
export function planExpiry(start: string, plan: string): string | null {
  const months = PLANS[plan as PlanType]?.months ?? 0;
  if (!start || !months) return null;
  const [y = 0, m = 1, d = 1] = start.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  const dt = new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay)));
  return dt.toISOString().slice(0, 10);
}

type S = { active: boolean; plan_type: string; mentoring: string };
/** Active students = active and on a regular lesson plan. */
export const isRegular = (s: S) => s.active && s.plan_type !== "nenhum";
/** Mentees = no regular plan, but did or requested mentoring. */
export const isMenteeOnly = (s: S) => s.plan_type === "nenhum" && s.mentoring !== "nao";

/** Active lesson students ordered by expiration; unknown dates go last. */
export function renewalOrder<T extends S & { name: string; plan_expires?: string | null }>(
  students: T[],
): T[] {
  return students
    .filter(isRegular)
    .sort(
      (a, b) =>
        (a.plan_expires || "9999-12-31").localeCompare(b.plan_expires || "9999-12-31") ||
        a.name.localeCompare(b.name, "pt-BR"),
    );
}

/** True if month "YYYY-MM" is covered by the plan (start month up to the month before expiry). */
export function coversMonth(
  s: { plan_start?: string | null; plan_expires?: string | null },
  ym: string,
) {
  if (s.plan_start && ym < s.plan_start.slice(0, 7)) return false;
  if (s.plan_expires && ym >= s.plan_expires.slice(0, 7)) return false;
  return true;
}

/** Resolves effective payment link: individual student link overrides plan default. */
export function resolvePaymentLink(
  student: { payment_link?: string | null; plan_type: string } | null | undefined,
  planLinks: ReadonlyArray<{ plan_type: string; payment_link: string }> = [],
): string | null {
  if (!student) return null;
  const individual = student.payment_link?.trim();
  if (individual) return individual;
  const byPlan = planLinks.find((item) => item.plan_type === student.plan_type)?.payment_link?.trim();
  return byPlan || null;
}

/** Renewal warning for the final contracted month, not the expiry month. */
export function needsRenewalInMonth(
  s: S & { plan_start?: string | null; plan_expires?: string | null },
  ym: string,
) {
  if (!isRegular(s) || !s.plan_expires || !coversMonth(s, ym)) return false;
  const [year = 0, month = 1] = ym.split("-").map(Number);
  const following = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 7);
  return s.plan_expires.slice(0, 7) === following;
}
