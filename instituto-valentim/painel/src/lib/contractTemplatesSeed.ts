export interface OfficialContractSeed {
  title: string;
  plan_type: string;
  body: string;
}

export const OFFICIAL_IVEM_CONTRACTS: OfficialContractSeed[] = [
  {
    title: "Contrato — Planos e Serviços (Individual / Geral)",
    plan_type: "todos",
    body: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS EDUCACIONAIS — IVEM
Instituto Valentim de Ensino Musical — IVEM

DADOS DAS PARTES
CONTRATADA: IVEM — Instituto Valentim de Ensino Musical
Responsável Técnico: Marcelo Alexandre Valentim | CPF: 215.328.108-30 | OMB: 75.324
Telefone / WhatsApp IVEM: (11) 96689-9665

CONTRATANTE — ALUNO / RESPONSÁVEL:
Nome: {{aluno}}
Instrumento / Disciplina: {{instrumento}}
Plano selecionado: {{plano}}
Valor mensal / combinado: {{valor}} (vencimento todo dia {{dia_pagamento}})

CLÁUSULA 1 — INSTRUMENTOS / DISCIPLINAS
1.1. Aulas pelo método próprio de 150 aulas, com técnica + teoria em cada aula, repertório e avaliação por módulo, sob responsabilidade técnica de Marcelo Alexandre Valentim — OMB 75.324.
1.2. Material de estudo, apostilas e repertório indicados pelo professor fazem parte do método. Aulas regulares: 4 aulas por mês, 50 a 60 min cada.

CLÁUSULA 2 — PLANOS, VALORES E PAGAMENTO
• Aulas Regulares (Individuais): Mensal Recorrente R$ 240,00/mês | Trimestral R$ 230,00/mês | Semestral R$ 220,00/mês.
• Aulas em Grupo (Presenciais em Santo André): Dupla R$ 160,00/pessoa | 3 a 5 pessoas R$ 120,00/pessoa | 6 a 10 pessoas R$ 100,00/pessoa | 11+ pessoas R$ 80,00/pessoa.
• Mentoria & Assessoria: R$ 120,00 por sessão (~40 min).
2.1. Vencimento: todo dia {{dia_pagamento}} de cada mês, via Pix / dinheiro / cartão.
2.2. Atraso: multa de 2% + juros de 1% ao mês. Após 10 dias, o IVEM pode suspender as aulas até regularizar, sem reposição.
2.3. Reajuste: 1x por ano, com aviso de 30 dias.
2.4. Desconto fora do contrato é pessoal, excepcional e temporário, não gerando direito adquirido sem documento escrito.

CLÁUSULA 3 — DURAÇÃO E CANCELAMENTO
3.1. Plano Mensal: vale mês a mês. Trimestral: 3 meses. Semestral: 6 meses. Plano pedagógico completo: 150 aulas.
3.2. Cancelamento pelo aluno a qualquer momento, com 15 dias de antecedência. Mês iniciado não é devolvido.
3.3. Cancelamento pelo IVEM por falta de pagamento acima de 30 dias ou comportamento que prejudique as aulas.
3.4. Trancamento até 30 dias, 1x por semestre, com 15 dias de aviso.

CLÁUSULA 4 — FALTAS E REPOSIÇÃO
4.1. Avisar falta com 24h de antecedência para ter reposição (1 reposição por mês).
4.2. Falta sem aviso não dá reposição. Se o professor faltar, a aula será reposta sem custo.
4.3. Feriados e recessos avisados não têm reposição.

CLÁUSULA 5 — DIREITO DE IMAGEM E RESPONSABILIDADES
5.1. O uso de imagem e audiovisual em divulgação do IVEM (redes sociais, site e apresentações) depende da autorização do aluno/responsável, podendo ser revogado a qualquer momento por escrito.
5.2. Cuidar dos instrumentos e materiais; danos por mau uso serão reparados. O IVEM não se responsabiliza por objetos pessoais perdidos.
5.3. Autoriza contato por WhatsApp, SMS e e-mail — LGPD.

CLÁUSULA 6 — DISPOSIÇÕES FINAIS
6.1. Regido pelas leis brasileiras. Foro de Santo André — SP.

Santo André — SP, {{data}}.`,
  },
  {
    title: "Contrato — Aulas em Dupla",
    plan_type: "dupla_mensal",
    body: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS EDUCACIONAIS — DUPLA
Instituto Valentim de Ensino Musical — IVEM • Aulas em Dupla

DADOS DAS PARTES
CONTRATADA: IVEM — Instituto Valentim de Ensino Musical
Responsável Técnico: Marcelo Alexandre Valentim | CPF: 215.328.108-30 | OMB: 75.324
Telefone / WhatsApp IVEM: (11) 96689-9665

CONTRATANTE — ALUNO / RESPONSÁVEL:
Nome: {{aluno}}
Instrumento: {{instrumento}}
Plano: {{plano}} — Valor por pessoa: {{valor}} (vencimento todo dia {{dia_pagamento}})

MODALIDADE — DUPLA
• Os 2 alunos assistem à mesma aula (online ou presencial em Santo André — SP), no mesmo dia e horário.
• Aulas regulares: 4 aulas por mês, 50 a 60 min cada, pelo método próprio de 150 aulas.

CLÁUSULA 1 — PLANO, VALORES E PAGAMENTO
• Dupla Mensal: R$ 160,00 por pessoa/mês | Dupla Trimestral: R$ 150,00 por pessoa/mês | Dupla Semestral: R$ 140,00 por pessoa/mês.
• Cada aluno/responsável paga a sua parte. Falta de um não dá desconto para o outro.
• Vencimento todo dia {{dia_pagamento}} via Pix/dinheiro/cartão. Atraso: multa de 2% + juros de 1% ao mês; após 10 dias pode haver suspensão sem reposição.

CLÁUSULA 2 — DURAÇÃO, SAÍDA E CANCELAMENTO
• Cancelamento pelo aluno com 15 dias de antecedência. Mês iniciado não é devolvido.
• Trancamento até 30 dias, 1x por semestre, com 15 dias de aviso.
• Se um aluno da dupla sair, o outro pode continuar sozinho no valor individual, formar nova dupla em 30 dias ou encerrar sem multa.

CLÁUSULA 3 — FALTAS E REPOSIÇÃO
• Avisar falta com 24h de antecedência para ter reposição (1 por mês).
• Falta de um aluno não cancela a aula da dupla — a aula acontece normalmente com o aluno presente.
• Falta sem aviso não dá reposição. Se o professor faltar, a aula será reposta sem custo.

CLÁUSULA 4 — DIREITO DE IMAGEM, LGPD E FORO
• Uso de imagem/áudio para divulgação do IVEM mediante autorização, revogável por escrito.
• Autoriza contato via WhatsApp, SMS e e-mail (LGPD). Foro de Santo André — SP.

Santo André — SP, {{data}}.`,
  },
  {
    title: "Contrato — Aulas em Grupo",
    plan_type: "grupo_3_5",
    body: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS EDUCACIONAIS — GRUPOS
Instituto Valentim de Ensino Musical — IVEM • Aulas em Grupo (Presenciais em Santo André — SP)

DADOS DAS PARTES
CONTRATADA: IVEM — Instituto Valentim de Ensino Musical
Responsável Técnico: Marcelo Alexandre Valentim | CPF: 215.328.108-30 | OMB: 75.324
Telefone / WhatsApp IVEM: (11) 96689-9665

CONTRATANTE — ALUNO / RESPONSÁVEL:
Nome: {{aluno}}
Instrumento: {{instrumento}}
Plano: {{plano}} — Valor por pessoa: {{valor}} (vencimento todo dia {{dia_pagamento}})

CLÁUSULA 1 — MODALIDADE E MÉTODO
• Aulas em grupo somente presenciais em Santo André — SP, 4 aulas por mês, 50 a 60 min cada, pelo método próprio de 150 aulas.

CLÁUSULA 2 — VALORES POR FAIXA E PAGAMENTO
• Grupo 3 a 5 pessoas: R$ 120,00 por pessoa/mês | 6 a 10 pessoas: R$ 100,00 por pessoa/mês | 11+ pessoas: R$ 80,00 por pessoa/mês.
• Se a turma mudar de faixa de tamanho, o valor muda no mês seguinte com aviso prévio.
• Vencimento todo dia {{dia_pagamento}} via Pix/dinheiro/cartão. Atraso: multa de 2% + juros de 1% ao mês.

CLÁUSULA 3 — DURAÇÃO, REMANEJAMENTO E CANCELAMENTO
• Cancelamento pelo aluno com 15 dias de antecedência. Mês iniciado não é devolvido.
• Se um aluno sair, a turma continua. Turma com menos de 3 alunos pode ser remanejada ou encerrada com aviso de 15 dias.

CLÁUSULA 4 — FALTAS E REPOSIÇÃO
• Avisar falta com 24h de antecedência.
• Falta de um aluno não cancela a aula da turma; falta individual não gera reposição individual nem desconto.
• Se o professor faltar, a aula será reposta sem custo. Feriados e recessos avisados não têm reposição.

CLÁUSULA 5 — DIREITO DE IMAGEM, LGPD E FORO
• Uso de imagem/áudio para divulgação do IVEM mediante autorização, revogável por escrito.
• Autoriza contato via WhatsApp, SMS e e-mail (LGPD). Foro de Santo André — SP.

Santo André — SP, {{data}}.`,
  },
  {
    title: "Contrato — Musicoterapia",
    plan_type: "avulso",
    body: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS — MUSICOTERAPIA
Instituto Valentim de Ensino Musical — IVEM • Musicoterapia

DADOS DAS PARTES
CONTRATADA: IVEM — Instituto Valentim de Ensino Musical
Responsável Técnico: Marcelo Alexandre Valentim | CPF: 215.328.108-30 | OMB: 75.324
Telefone / WhatsApp IVEM: (11) 96689-9665

CONTRATANTE — PACIENTE / RESPONSÁVEL:
Nome: {{aluno}}
Plano / Sessões: {{plano}}
Valor: {{valor}} (vencimento todo dia {{dia_pagamento}})

CLÁUSULA 1 — MUSICOTERAPIA
1.1. Musicoterapia é um processo terapêutico que usa música e sons para promover saúde, bem-estar, comunicação e desenvolvimento. Não é aula de música e não garante aprendizado de instrumento.
1.2. Sessões individuais (online ou presenciais em Santo André — SP), 50 a 60 min cada, sob responsabilidade técnica de Marcelo Alexandre Valentim — OMB 75.324.
1.3. Objetivos, frequência e plano terapêutico são definidos na avaliação inicial e revistos periodicamente.

CLÁUSULA 2 — PLANOS, VALORES E PAGAMENTO
• Avaliação Inicial: R$ 120,00 | Sessão Avulsa: R$ 140,00 | Mensal (4 sessões): R$ 480,00/mês | Trimestral (12 sessões): R$ 440,00/mês | Semestral (24 sessões): R$ 400,00/mês.
• Vencimento todo dia {{dia_pagamento}} (sessão avulsa paga antes da sessão). Atraso: multa de 2% + juros de 1% ao mês.

CLÁUSULA 3 — CANCELAMENTO, PAUSA E REPOSIÇÃO
• Cancelamento pelo paciente/responsável com 15 dias de antecedência; mês iniciado não é devolvido.
• Pausa de até 30 dias, 1x por semestre, com 15 dias de aviso.
• Avisar falta com 24h de antecedência para ter reposição (1 por mês). Falta sem aviso não dá reposição.

CLÁUSULA 4 — SIGILO, SAÚDE E IMAGEM
• Nas sessões de musicoterapia NÃO há uso de imagem, voz ou nome para divulgação, salvo autorização escrita e específica.
• Musicoterapia não substitui tratamento médico ou psicológico. Informar condições de saúde, medicações e alergias.
• Sessões são sigilosas (LGPD). Foro de Santo André — SP.

Santo André — SP, {{data}}.`,
  },
];
