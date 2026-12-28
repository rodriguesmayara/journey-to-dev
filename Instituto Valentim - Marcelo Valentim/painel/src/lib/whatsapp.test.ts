import { describe, it, expect } from "vitest";
import { normalizePhone, attendanceRate, whatsappLink, nextLessonText } from "./whatsapp";

describe("whatsapp", () => {
  it("adds Brazil code to 11-digit numbers", () => {
    expect(normalizePhone("(11) 98765-4321")).toBe("5511987654321");
  });
  it("keeps numbers that already have country code", () => {
    expect(normalizePhone("+55 11 98765-4321")).toBe("5511987654321");
  });
  it("builds wa.me link", () => {
    expect(whatsappLink("11987654321", "oi")).toBe("https://wa.me/5511987654321?text=oi");
  });
  it("attendance ignores cancelled and scheduled", () => {
    expect(
      attendanceRate(["presente", "presente", "presente", "falta", "cancelada", "agendada"]),
    ).toBe(75);
    expect(attendanceRate(["agendada"])).toBeNull();
  });
  it("nextLessonText names the real day and time", () => {
    const text = nextLessonText("Ana Souza", new Date(2026, 10, 17, 14, 30), "piano");
    expect(text).toContain("Ana");
    expect(text).toContain("piano");
    expect(text).toContain("17/11");
    expect(text).toContain("14:30");
  });
  it("nextLessonText works without instrument", () => {
    const text = nextLessonText("Beto", new Date(2026, 10, 17, 9, 0));
    expect(text).toContain("09:00");
    expect(text).not.toContain("undefined");
  });
});
