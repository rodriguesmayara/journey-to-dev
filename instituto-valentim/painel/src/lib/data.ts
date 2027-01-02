import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Student = Database["public"]["Tables"]["students"]["Row"];
export type PlanPaymentLink = Database["public"]["Tables"]["plan_payment_links"]["Row"];
export type Lesson = Database["public"]["Tables"]["lessons"]["Row"];
export type Availability = Database["public"]["Tables"]["availability"]["Row"];
export type LessonStatus = Database["public"]["Enums"]["lesson_status"];
export type Material = Database["public"]["Tables"]["materials"]["Row"];
export type Assignment = Database["public"]["Tables"]["assignments"]["Row"];
export type ContractTemplate = Database["public"]["Tables"]["contract_templates"]["Row"];
export type StudentContract = Database["public"]["Tables"]["student_contracts"]["Row"];
export type StudentLesson = Database["public"]["Functions"]["get_my_lessons"]["Returns"][number];
export type UserRole = "professor" | "aluno";

export async function getMyRole(): Promise<UserRole | null> {
  const { data, error } = await supabase.rpc("get_my_role");
  if (error) return null;
  if (data === "professor" || data === "aluno") return data;
  return null;
}

export const planPaymentLinksQuery = queryOptions({
  queryKey: ["plan-payment-links"],
  queryFn: async () => {
    const { data, error } = await supabase.from("plan_payment_links").select("*");
    if (error) throw error;
    return data;
  },
});

export const studentsQuery = queryOptions({
  queryKey: ["students"],
  queryFn: async () => {
    const { data, error } = await supabase.from("students").select("*").order("name");
    if (error) throw error;
    return data;
  },
});

export const lessonsQuery = queryOptions({
  queryKey: ["lessons"],
  queryFn: async () => {
    const { data, error } = await supabase.from("lessons").select("*").order("starts_at");
    if (error) throw error;
    return data;
  },
});

export type Payment = Database["public"]["Tables"]["payments"]["Row"];
export const paymentsQuery = queryOptions({
  queryKey: ["payments"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("payments")
      .select("*")
      .order("due_date", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const materialsQuery = queryOptions({
  queryKey: ["materials"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("materials")
      .select("*")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

export const assignmentsQuery = queryOptions({
  queryKey: ["assignments"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("assignments")
      .select("*")
      .order("completed", { ascending: true })
      .order("due_date", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
});

const isMissingRelationError = (error: unknown) => {
  const code = (error as { code?: string } | null)?.code;
  return code === "42P01" || code === "PGRST205";
};

export const contractTemplatesQuery = queryOptions({
  queryKey: ["contract-templates"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("contract_templates")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return data;
  },
});

export const studentContractsQuery = queryOptions({
  queryKey: ["student-contracts"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("student_contracts")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      if (isMissingRelationError(error)) return [];
      throw error;
    }
    return data;
  },
});

export const myStudentProfileQuery = queryOptions({
  queryKey: ["my-student-profile"],
  queryFn: async () => {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return null;
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .eq("user_id", userData.user.id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },
});

export const myStudentLessonsQuery = queryOptions({
  queryKey: ["my-student-lessons"],
  queryFn: async () => {
    const { data, error } = await supabase.rpc("get_my_lessons");
    if (error) throw error;
    return data;
  },
});

export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const availabilityQuery = queryOptions({
  queryKey: ["availability"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("availability")
      .select("*")
      .order("weekday")
      .order("start_time");
    if (error) throw error;
    return data;
  },
});

export function useSave<T>(key: string, fn: (v: T) => PromiseLike<{ error: unknown }>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: T) => {
      const { error } = await fn(v);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [key] }),
  });
}

export const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const STATUS_LABEL: Record<LessonStatus, string> = {
  agendada: "Agendada",
  presente: "Presente",
  falta: "Falta",
  cancelada: "Cancelada",
};

export function sameDay(a: Date, b: Date) {
  return a.toDateString() === b.toDateString();
}
