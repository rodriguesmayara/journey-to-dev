import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PLANS, MENTORING, type PlanType, type Mentoring } from "@/lib/plans";

const ResultSchema = z.object({
  summary: z.string(),
  matches: z.array(z.object({ student_id: z.string(), reason: z.string(), score: z.number() })),
});
export type MatchResult = z.infer<typeof ResultSchema> & { error?: string };

export const findStudents = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { query: string }) => ({ query: String(d.query ?? "").slice(0, 2000) }))
  .handler(async ({ data, context }): Promise<MatchResult> => {
    if (!data.query.trim())
      return { summary: "", matches: [], error: "Descreva o que você procura." };
    const { data: students, error } = await context.supabase
      .from("students")
      .select(
        "id, name, instruments, instrument, level, active, plan_type, plan_expires, mentoring, notes",
      );
    if (error) return { summary: "", matches: [], error: "Não foi possível ler os alunos." };
    if (!students?.length) return { summary: "Nenhum aluno cadastrado.", matches: [] };
    const wantsInactive = /inativ|antig|ex-aluno|todos/i.test(data.query);
    const pool = wantsInactive ? students : students.filter((s) => s.active);

    const roster = pool.map((s) => ({
      id: s.id,
      nome: s.name,
      instrumentos: s.instruments?.length ? s.instruments : [s.instrument].filter(Boolean),
      nivel: s.level,
      ativo: s.active,
      plano: PLANS[s.plan_type as PlanType]?.label ?? s.plan_type,
      modalidade: s.plan_type.startsWith("grupo")
        ? "Grupo (presencial)"
        : s.plan_type === "nenhum"
          ? "Sem plano"
          : "Individual",
      validade_plano: s.plan_expires,
      mentoria: MENTORING[s.mentoring as Mentoring] ?? s.mentoring,
      obs: s.notes,
    }));

    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) return { summary: "", matches: [], error: "IA não configurada." };
    const { createOpenAI } = await import("@ai-sdk/openai");
    const { streamText, Output } = await import("ai");
    const provider = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey,
      headers: { "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    });
    try {
      const result = streamText({
        model: provider.responses("openai/gpt-6-astra"),
        instructions:
          "Você ajuda um professor de música do Instituto Valentim a encontrar alunos na lista cadastrada. " +
          "Use instrumentos, plano, modalidade (individual/grupo), nível, mentoria, validade e observações. " +
          "Retorne apenas alunos realmente compatíveis, ordenados por score (0-100), com motivo curto em português. " +
          "Use exatamente os ids fornecidos. summary: uma frase em português.",
        messages: [
          {
            role: "user",
            content: `Pedido: ${data.query}\n\nAlunos (JSON):\n${JSON.stringify(roster)}`,
          },
        ],
        output: Output.object({ schema: ResultSchema }),
        providerOptions: {
          openai: {
            forceReasoning: true,
            reasoningEffort: "low",
            reasoningSummary: "auto",
            store: false,
            include: ["reasoning.encrypted_content"],
          },
        },
      });
      const out = await result.output;
      const ids = new Set(students.map((s) => s.id));
      return { summary: out.summary, matches: out.matches.filter((m) => ids.has(m.student_id)) };
    } catch (e) {
      const status = (e as { statusCode?: number }).statusCode;
      console.error("match error", status, e);
      const msg =
        status === 402
          ? "Créditos de IA esgotados. Adicione créditos em Configurações → Planos e créditos."
          : status === 429
            ? "Muitas buscas seguidas. Tente novamente em instantes."
            : "Não foi possível concluir a busca agora.";
      return { summary: "", matches: [], error: msg };
    }
  });
