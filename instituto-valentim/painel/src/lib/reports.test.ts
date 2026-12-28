import { describe, expect, it } from "vitest";
import { filterLessons, monthlyReport, pendingMakeups, MAKEUP_DONE_TAG } from "./reports";
import { chargeText } from "./whatsapp";

const L = (o: Record<string, unknown>) =>
  ({
    id: "x",
    owner_id: "o",
    student_id: "a",
    starts_at: "2026-10-05T14:00:00",
    duration_min: 50,
    status: "presente",
    topic: "",
    progress_score: null,
    notes: "",
    reminder_sent_at: null,
    created_at: "",
    ...o,
  }) as never;

describe("reports", () => {
  it("counts only cancelled lessons not yet made up", () => {
    expect(
      pendingMakeups([
        L({ status: "cancelada" }),
        L({ status: "cancelada", notes: MAKEUP_DONE_TAG }),
        L({ status: "falta" }),
      ]),
    ).toBe(1);
  });
  it("filters by instrument", () => {
    const students = [
      { id: "a", instruments: ["Piano"], instrument: "" },
      { id: "b", instruments: ["Canto"], instrument: "" },
    ] as never;
    expect(
      filterLessons([L({}), L({ student_id: "b" })], students, {
        studentId: "todos",
        instrument: "Canto",
      }),
    ).toHaveLength(1);
  });
  it("summarises the month", () => {
    const r = monthlyReport(
      [
        L({ progress_score: 4, topic: "Escalas" }),
        L({ progress_score: 2 }),
        L({ status: "falta" }),
        L({ starts_at: "2026-11-02T14:00:00" }),
      ],
      "a",
      "2026-10",
    );
    expect(r).toEqual({ present: 2, absent: 1, topics: ["Escalas"], avgScore: 3 });
  });
  it("charge text flags overdue", () => {
    expect(chargeText("Ana Souza", 240, "2026-10-05", "2026-10-10")).toContain("em aberto");
    expect(chargeText("Ana Souza", 240, "2026-10-15", "2026-10-10")).not.toContain("em aberto");
  });
});

import { saoPauloMonth } from "./reports";
describe("saoPauloMonth", () => {
  it("aula 22h de 31/jan em Brasília conta em janeiro", () =>
    expect(saoPauloMonth("2026-02-01T01:00:00Z")).toBe("2026-01"));
});
