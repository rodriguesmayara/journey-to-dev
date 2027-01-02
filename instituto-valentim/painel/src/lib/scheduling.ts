import { addDays, startOfDay, startOfWeek } from "date-fns";
import type { Lesson } from "./data";

type ScheduledLesson = Pick<Lesson, "id" | "starts_at" | "duration_min" | "status"> & {
  student_id?: string;
};

/** Group-plan students may share a slot only when it is the same class (same start and duration). */
export type GroupCheck = { isGroup: (studentId: string) => boolean; studentId: string };

export function scheduleConflict(
  lessons: ScheduledLesson[],
  startsAt: string,
  duration: number,
  excludeId?: string,
  group?: GroupCheck,
) {
  const start = new Date(startsAt).getTime();
  const end = start + duration * 60_000;
  const newIsGroup = !!group && group.isGroup(group.studentId);
  return lessons.find((lesson) => {
    if (lesson.id === excludeId || lesson.status === "cancelada") return false;
    const ls = new Date(lesson.starts_at).getTime();
    if (!(ls < end && start < ls + lesson.duration_min * 60_000)) return false;
    const sameClass = ls === start && lesson.duration_min === duration;
    return !(newIsGroup && sameClass && !!lesson.student_id && group!.isGroup(lesson.student_id));
  });
}

export function lessonOccurrences(date: string, time: string, repeat: number) {
  const base = new Date(`${date}T${time}`);
  return Array.from({ length: repeat }, (_, index) => addDays(base, index * 7).toISOString());
}

/** Future scheduled lessons of a student from `fromDate` (inclusive, strictly after `now`). */
export function upcomingScheduledLessons<
  T extends Pick<Lesson, "id" | "starts_at" | "status" | "duration_min"> & { student_id: string },
>(lessons: T[], studentId: string, fromDate: string, now = new Date()): T[] {
  const cutoff = Math.max(now.getTime(), startOfDay(new Date(`${fromDate}T12:00`)).getTime());
  return lessons
    .filter(
      (lesson) =>
        lesson.student_id === studentId &&
        lesson.status === "agendada" &&
        new Date(lesson.starts_at).getTime() >= cutoff,
    )
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}

export function historyDays(date: string, mode: "day" | "week") {
  const selected = new Date(`${date}T12:00`);
  const start = mode === "week" ? startOfWeek(selected, { weekStartsOn: 1 }) : startOfDay(selected);
  return Array.from({ length: mode === "week" ? 7 : 1 }, (_, index) => addDays(start, index));
}

export function previousWeek(now: Date) {
  return addDays(startOfWeek(now, { weekStartsOn: 1 }), -7);
}

export function lessonSaveError(error: unknown) {
  if (error && typeof error === "object" && "code" in error && error.code === "23P01") {
    return "Já existe uma aula nesse horário. Escolha outro horário.";
  }
  return "Não foi possível salvar a aula. Tente novamente.";
}
