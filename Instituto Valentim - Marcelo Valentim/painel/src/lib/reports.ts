import type { Lesson, Student } from "@/lib/data";

/** Marcador gravado nas observações de uma aula cancelada já reposta. */
export const MAKEUP_DONE_TAG = "[reposição feita]";

export const needsMakeup = (l: Pick<Lesson, "status" | "notes">) =>
  l.status === "cancelada" && !l.notes.includes(MAKEUP_DONE_TAG);

export const pendingMakeups = (
  lessons: Pick<Lesson, "status" | "notes" | "student_id">[],
  studentId?: string,
) => lessons.filter((l) => needsMakeup(l) && (!studentId || l.student_id === studentId)).length;

export type LessonFilter = { studentId: string; instrument: string };
export const ALL = "todos";

export function filterLessons<T extends Pick<Lesson, "student_id">>(
  lessons: T[],
  students: Student[],
  f: LessonFilter,
) {
  return lessons.filter((l) => {
    if (f.studentId !== ALL && l.student_id !== f.studentId) return false;
    if (f.instrument === ALL) return true;
    const s = students.find((st) => st.id === l.student_id);
    return !!s && (s.instruments.includes(f.instrument) || s.instrument === f.instrument);
  });
}

const ymFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
});
/** Mês "YYYY-MM" de um instante no fuso de Brasília. */
export const saoPauloMonth = (iso: string) => ymFormatter.format(new Date(iso)).slice(0, 7);

/** Resumo do mês (ym = "YYYY-MM", fuso de Brasília) para o boletim. */
export function monthlyReport(lessons: Lesson[], studentId: string, ym: string) {
  const inMonth = lessons.filter((l) => {
    return l.student_id === studentId && saoPauloMonth(l.starts_at) === ym;
  });
  const present = inMonth.filter((l) => l.status === "presente");
  const scores = present
    .map((l) => l.progress_score)
    .filter((n): n is number => typeof n === "number");
  return {
    present: present.length,
    absent: inMonth.filter((l) => l.status === "falta").length,
    topics: [...new Set(present.map((l) => l.topic.trim()).filter(Boolean))],
    avgScore: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null,
  };
}
