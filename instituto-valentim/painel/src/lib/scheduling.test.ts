import { describe, expect, it } from "vitest";
import { format } from "date-fns";
import {
  historyDays,
  lessonOccurrences,
  previousWeek,
  scheduleConflict,
  upcomingScheduledLessons,
} from "./scheduling";

const lesson = {
  id: "aula",
  starts_at: "2026-11-11T10:00:00Z",
  duration_min: 50,
  status: "agendada" as const,
};

describe("conflitos de aulas", () => {
  it("bloqueia o mesmo horário e intervalos sobrepostos", () => {
    expect(scheduleConflict([lesson], "2026-11-11T10:00:00Z", 50)?.id).toBe("aula");
    expect(scheduleConflict([lesson], "2026-11-11T09:40:00Z", 30)?.id).toBe("aula");
    expect(scheduleConflict([lesson], "2026-11-11T10:30:00Z", 30)?.id).toBe("aula");
  });
  it("permite aulas consecutivas e ignora aulas canceladas", () => {
    expect(scheduleConflict([lesson], "2026-11-11T10:50:00Z", 50)).toBeUndefined();
    expect(
      scheduleConflict([{ ...lesson, status: "cancelada" }], lesson.starts_at, 50),
    ).toBeUndefined();
  });
  it("editar não entra em conflito com a própria aula, mas bloqueia outra", () => {
    expect(scheduleConflict([lesson], lesson.starts_at, 50, "aula")).toBeUndefined();
    expect(scheduleConflict([lesson], lesson.starts_at, 50, "outra")?.id).toBe("aula");
  });
  it("verifica todas as repetições semanais", () => {
    const dates = lessonOccurrences("2026-11-11", "10:00", 3);
    const secondStart = dates[1];
    if (!secondStart) throw new Error("A segunda repetição precisa existir");
    const occupied = { ...lesson, starts_at: secondStart };
    expect(dates.map((date) => Boolean(scheduleConflict([occupied], date, 50)))).toEqual([
      false,
      true,
      false,
    ]);
  });
});

describe("histórico", () => {
  it("seleciona a data exata", () => {
    expect(historyDays("2026-11-03", "day").map((day) => format(day, "yyyy-MM-dd"))).toEqual([
      "2026-11-03",
    ]);
  });
  it("semana anterior vai de segunda a domingo e cruza o ano", () => {
    const previous = previousWeek(new Date("2027-01-04T12:00"));
    expect(format(previous, "yyyy-MM-dd")).toBe("2026-12-28");
    expect(
      historyDays(format(previous, "yyyy-MM-dd"), "week").map((day) => format(day, "yyyy-MM-dd")),
    ).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
  });
});
describe("aulas em grupo", () => {
  const g = (studentId: string) => ({ isGroup: (id: string) => id.startsWith("g"), studentId });
  const turma = { ...lesson, student_id: "g1" };
  it("alunos de grupo dividem o mesmo horário", () => {
    expect(scheduleConflict([turma], lesson.starts_at, 50, undefined, g("g2"))).toBeUndefined();
  });
  it("aluno individual continua bloqueado", () => {
    expect(scheduleConflict([turma], lesson.starts_at, 50, undefined, g("i1"))?.id).toBe("aula");
    expect(
      scheduleConflict([{ ...lesson, student_id: "i1" }], lesson.starts_at, 50, undefined, g("g2"))
        ?.id,
    ).toBe("aula");
  });
  it("grupo em horário deslocado é bloqueado", () => {
    expect(scheduleConflict([turma], "2026-11-11T10:20:00Z", 50, undefined, g("g2"))?.id).toBe(
      "aula",
    );
  });
});

describe("troca de horário recorrente", () => {
  const now = new Date("2026-11-11T12:00:00");
  const sample = [
    {
      id: "passada",
      student_id: "s1",
      starts_at: "2026-11-04T14:00:00",
      duration_min: 50,
      status: "presente" as const,
    },
    {
      id: "hoje-cedo",
      student_id: "s1",
      starts_at: "2026-11-11T09:00:00",
      duration_min: 50,
      status: "agendada" as const,
    },
    {
      id: "futura-1",
      student_id: "s1",
      starts_at: "2026-11-11T15:00:00",
      duration_min: 50,
      status: "agendada" as const,
    },
    {
      id: "futura-cancelada",
      student_id: "s1",
      starts_at: "2026-11-18T15:00:00",
      duration_min: 50,
      status: "cancelada" as const,
    },
    {
      id: "futura-outro-aluno",
      student_id: "s2",
      starts_at: "2026-11-18T16:00:00",
      duration_min: 50,
      status: "agendada" as const,
    },
    {
      id: "futura-2",
      student_id: "s1",
      starts_at: "2026-11-25T15:00:00",
      duration_min: 50,
      status: "agendada" as const,
    },
  ];

  it("seleciona apenas aulas futuras agendadas do aluno a partir da data", () => {
    expect(upcomingScheduledLessons(sample, "s1", "2026-11-11", now).map((l) => l.id)).toEqual([
      "futura-1",
      "futura-2",
    ]);
    expect(upcomingScheduledLessons(sample, "s1", "2026-11-18", now).map((l) => l.id)).toEqual([
      "futura-2",
    ]);
  });
});
