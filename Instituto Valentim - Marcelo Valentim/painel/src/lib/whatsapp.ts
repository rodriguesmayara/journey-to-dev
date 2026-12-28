/** Normaliza telefone para dígitos E.164 (sem +). Números brasileiros com 10–11 dígitos recebem 55. */
export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) return "55" + digits;
  return digits;
}

export function reminderText(name: string, date: Date, instrument?: string) {
  const hora = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const first = name.split(" ")[0];
  return `Olá, ${first}! 🎵 Passando para lembrar da sua aula${instrument ? ` de ${instrument}` : ""} amanhã às ${hora}. Até lá!`;
}

/** Lembrete da próxima aula do aluno, citando o dia e o horário reais (não apenas "amanhã"). */
export function nextLessonText(name: string, date: Date, instrument?: string) {
  const dia = date.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
  });
  const hora = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const first = name.split(" ")[0];
  return `Olá, ${first}! 🎵 Passando para lembrar da sua aula${instrument ? ` de ${instrument}` : ""} ${dia} às ${hora}. Até lá!`;
}

export function whatsappLink(phone: string, text: string) {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(text)}`;
}

/** Frequência = presenças / (presenças + faltas), em %. Aulas canceladas/agendadas não contam. */
export function attendanceRate(statuses: string[]): number | null {
  const p = statuses.filter((s) => s === "presente").length;
  const f = statuses.filter((s) => s === "falta").length;
  if (p + f === 0) return null;
  return Math.round((p / (p + f)) * 100);
}

const brDate = (iso: string) => new Date(`${iso}T12:00`).toLocaleDateString("pt-BR");
const brMoney = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function chargeText(name: string, amount: number, dueDate: string, today: string) {
  const first = name.split(" ")[0];
  const late = dueDate < today;
  return late
    ? `Olá, ${first}! 🎵 Notamos que a mensalidade de ${brMoney(amount)} com vencimento em ${brDate(dueDate)} ainda está em aberto. Se já pagou, desconsidere. Qualquer dúvida, estamos à disposição! — Instituto Valentim`
    : `Olá, ${first}! 🎵 Lembrete da sua mensalidade de ${brMoney(amount)} com vencimento em ${brDate(dueDate)}. Obrigado! — Instituto Valentim`;
}

export function renewalText(name: string, expires: string | null) {
  const first = name.split(" ")[0];
  return `Olá, ${first}! 🎶 ${expires ? `Seu plano de aulas vence em ${brDate(expires)}.` : "Seu plano de aulas está chegando ao fim."} Adoramos acompanhar sua evolução — vamos renovar para o próximo ciclo? — Instituto Valentim`;
}

export function reportText(
  name: string,
  monthLabel: string,
  s: { present: number; absent: number; topics: string[]; avgScore: number | null },
) {
  const first = name.split(" ")[0];
  const lines = [
    `Olá, ${first}! 🎵 Boletim de ${monthLabel} — Instituto Valentim`,
    `✅ Presenças: ${s.present}`,
    `❌ Faltas: ${s.absent}`,
  ];
  if (s.avgScore !== null) lines.push(`⭐ Evolução média: ${s.avgScore.toFixed(1)}/5`);
  if (s.topics.length) lines.push(`🎼 Conteúdos trabalhados: ${s.topics.join("; ")}`);
  lines.push("Parabéns pela dedicação!");
  return lines.join("\n");
}
