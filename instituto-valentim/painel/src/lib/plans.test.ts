import { describe, expect, it } from "vitest";
import {
  MENTORING_PRICE,
  isMenteeOnly,
  isRegular,
  planExpiry,
  planPrice,
  needsRenewalInMonth,
  renewalOrder,
} from "./plans";

describe("plans", () => {
  it("mensal expira em 1 mês", () => expect(planExpiry("2026-01-10", "mensal")).toBe("2026-02-10"));
  it("trimestral expira em 3 meses", () =>
    expect(planExpiry("2026-01-10", "trimestral")).toBe("2026-04-10"));
  it("semestral expira em 6 meses", () =>
    expect(planExpiry("2026-01-10", "semestral")).toBe("2026-07-10"));
  it("ativo só com plano regular", () => {
    expect(isRegular({ active: true, plan_type: "mensal", mentoring: "nao" })).toBe(true);
    expect(isRegular({ active: true, plan_type: "nenhum", mentoring: "fez" })).toBe(false);
  });
  it("mentorado = só mentoria, sem plano", () => {
    expect(isMenteeOnly({ active: true, plan_type: "nenhum", mentoring: "fez" })).toBe(true);
    expect(isMenteeOnly({ active: true, plan_type: "mensal", mentoring: "fez" })).toBe(false);
  });
  it("valores 2026", () => {
    expect(planPrice("mensal")).toBe(240);
    expect(planPrice("trimestral")).toBe(230);
    expect(planPrice("semestral")).toBe(220);
    expect(planPrice("grupo_dupla")).toBe(160);
    expect(planPrice("grupo_11")).toBe(80);
    expect(MENTORING_PRICE).toBe(120);
  });
});

import { coversMonth as cm } from "./plans";
describe("coversMonth", () => {
  it("trimestral jan-mar só cobre jan, fev, mar", () => {
    const s = { plan_start: "2026-01-10", plan_expires: "2026-04-10" };
    expect(["2025-12", "2026-01", "2026-03", "2026-04"].map((m) => cm(s, m))).toEqual([
      false,
      true,
      true,
      false,
    ]);
  });
});

describe("renewal alerts", () => {
  const student = {
    active: true,
    plan_type: "trimestral",
    mentoring: "nao",
    plan_start: "2026-10-10",
    plan_expires: "2027-01-10",
  };
  it("lists the final contracted month, including the year boundary", () => {
    expect(needsRenewalInMonth(student, "2026-12")).toBe(true);
    expect(needsRenewalInMonth(student, "2026-11")).toBe(false);
    expect(needsRenewalInMonth(student, "2027-01")).toBe(false);
  });
  it("excludes inactive students and mentoring-only students", () => {
    expect(needsRenewalInMonth({ ...student, active: false }, "2026-12")).toBe(false);
    expect(
      needsRenewalInMonth({ ...student, plan_type: "nenhum", mentoring: "fez" }, "2026-12"),
    ).toBe(false);
  });
  it("requires a known expiration but does not require payment details", () => {
    expect(needsRenewalInMonth({ ...student, plan_expires: null }, "2026-12")).toBe(false);
    expect(needsRenewalInMonth(student, "2026-12")).toBe(true);
  });
});

describe("renewal priority", () => {
  const base = { active: true, plan_type: "mensal", mentoring: "nao" };
  it("orders all active lesson students by expiration with unknown dates last", () => {
    expect(
      renewalOrder([
        { ...base, name: "Sem data", plan_expires: null },
        { ...base, name: "Mais tarde", plan_expires: "2027-02-10" },
        { ...base, name: "Vencido", plan_expires: "2026-10-10" },
        { ...base, name: "Próximo", plan_expires: "2026-11-20" },
      ]).map((s) => s.name),
    ).toEqual(["Vencido", "Próximo", "Mais tarde", "Sem data"]);
  });
  it("excludes inactive and mentoring-only students", () => {
    expect(
      renewalOrder([
        { ...base, name: "Inativo", active: false },
        { ...base, name: "Mentoria", plan_type: "nenhum", mentoring: "fez" },
        { ...base, name: "Aulas" },
      ]).map((s) => s.name),
    ).toEqual(["Aulas"]);
  });
});

import { planExpiry as _pe, resolvePaymentLink } from "./plans";
describe("planExpiry end of month", () => {
  it("31/jan + 1 mês = 28/fev", () => expect(_pe("2026-01-31", "mensal")).toBe("2026-02-28"));
  it("31/mar + 1 mês = 30/abr", () => expect(_pe("2026-03-31", "mensal")).toBe("2026-04-30"));
});

describe("resolvePaymentLink", () => {
  const planLinks = [
    { plan_type: "mensal", payment_link: "https://pay.infinitepay.io/mensal" },
    { plan_type: "trimestral", payment_link: "  " },
  ];

  it("prioriza o link individual do aluno sobre o link do plano", () => {
    expect(
      resolvePaymentLink(
        { plan_type: "mensal", payment_link: "https://pay.infinitepay.io/aluno-1" },
        planLinks,
      ),
    ).toBe("https://pay.infinitepay.io/aluno-1");
  });

  it("usa o link do plano quando o aluno não tem link individual", () => {
    expect(resolvePaymentLink({ plan_type: "mensal", payment_link: null }, planLinks)).toBe(
      "https://pay.infinitepay.io/mensal",
    );
  });

  it("retorna null quando nenhum link está configurado", () => {
    expect(resolvePaymentLink({ plan_type: "trimestral", payment_link: "" }, planLinks)).toBeNull();
    expect(resolvePaymentLink(null, planLinks)).toBeNull();
  });
});
