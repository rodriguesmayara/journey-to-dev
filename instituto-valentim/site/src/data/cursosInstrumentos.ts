import { COURSES } from "@/data/instituto";

export interface CursoFaqItem {
  pergunta: string;
  resposta: string;
}

export interface CursoInstrumento {
  slug: string;
  ordem: string;
  nome: string;
  eyebrow: string;
  familia: string;
  subtitle: string;
  paraQuemE: string[];
  oQueDesenvolve: string[];
  historia?: string;
  maisProcurados?: string[];
  faq?: CursoFaqItem[];
  formTitle: string;
  formSubtitle: string;
  coverImage: string;
}

const MODALIDADES = ["Online ao vivo", "Presencial (Santo André)"];
const DEFAULT_FORM_SUBTITLE =
  "Aulas individuais 100% online ao vivo ou presenciais em Santo André.";

interface CursoDetalheExtra {
  slug: string;
  subtitle: string;
  paraQuemE: string[];
  oQueDesenvolve: string[];
  historia?: string;
  maisProcurados?: string[];
  faq?: CursoFaqItem[];
}

function buildCurso(extra: CursoDetalheExtra): CursoInstrumento {
  const base = COURSES.find((c) => c.slug === extra.slug);
  if (!base) {
    throw new Error(`Curso não encontrado em COURSES: ${extra.slug}`);
  }
  return {
    slug: base.slug,
    ordem: base.number,
    nome: base.name,
    eyebrow: `${base.number} · ${base.category.toUpperCase()} · AULAS INDIVIDUAIS`,
    familia: base.category,
    subtitle: extra.subtitle,
    paraQuemE: extra.paraQuemE,
    oQueDesenvolve: extra.oQueDesenvolve,
    historia: extra.historia,
    maisProcurados: extra.maisProcurados,
    faq: extra.faq,
    formTitle: `Quer começar suas aulas de ${base.name}?`,
    formSubtitle: DEFAULT_FORM_SUBTITLE,
    coverImage: base.coverImage,
  };
}

const CURSOS_DETALHES: CursoDetalheExtra[] = [
  {
    slug: "piano",
    subtitle:
      "Aprenda piano com leveza, postura saudável e repertório que você ama.",
    paraQuemE: [
      "Iniciantes que nunca encostaram nas teclas",
      "Quem já toca de ouvido e quer ler partitura ou cifra",
      "Alunos que pararam há anos e querem retomar com método claro",
    ],
    oQueDesenvolve: [
      "Independência e coordenação entre mão direita e esquerda",
      "Leitura musical progressiva aplicada às músicas do seu gosto",
      "Formação de acordes, inversões e acompanhamento",
      "Dinâmica, pedal de sustentação e expressividade",
    ],
    historia:
      "Criado no início do século XVIII por Bartolomeo Cristofori a partir do cravo, o piano revolucionou a música ao permitir tocar piano (suave) e forte (intenso) conforme o toque — tornando-se base do erudito, do jazz, da MPB e do pop.",
    maisProcurados: [
      "Para Elisa (Beethoven)",
      "River Flows in You (Yiruma)",
      "Asa Branca ou Trem-Bala",
      "Clair de Lune (Debussy)",
      "Trilhas de filmes e séries",
    ],
    faq: [
      {
        pergunta: "Preciso ter piano acústico em casa?",
        resposta:
          "Não; teclado sensível ou piano digital já atendem muito bem o início.",
      },
      {
        pergunta: "Nunca li partitura, consigo começar?",
        resposta: "Sim, a leitura entra de forma gradual junto com o repertório.",
      },
    ],
  },
  {
    slug: "teclado",
    subtitle:
      "Harmonia prática, levadas e confiança para tocar sozinho ou em grupo.",
    paraQuemE: [
      "Quem quer tocar na igreja, em banda ou acompanhar voz",
      "Iniciantes que buscam uma primeira música já nas primeiras aulas",
      "Músicos que querem sair do automático e entender cifragem e timbres",
    ],
    oQueDesenvolve: [
      "Campo harmônico, inversões e condução de acordes",
      "Ritmos, levadas e uso consciente de timbres e efeitos",
      "Escuta ativa para acompanhar outros instrumentos no tempo certo",
      "Segurança para tirar músicas de ouvido e por cifra",
    ],
    historia:
      "Os teclados eletrônicos ganharam força entre os anos 1960 e 1980 com sintetizadores e arranjadores portáteis, reunindo pianos, cordas, órgãos e bases num único instrumento para palcos, igrejas e estúdios.",
    maisProcurados: [
      "Repertório gospel/worship contemporâneo",
      "Pop/rock nacional (Legião Urbana, Skank, Titãs)",
      "Imagine",
      "Let It Be",
      "Baladas de MPB e sertanejo",
    ],
    faq: [
      {
        pergunta: "Qualquer teclado serve para começar?",
        resposta:
          "Sim, mas modelos com teclas sensitivas ao toque ajudam mais na dinâmica.",
      },
      {
        pergunta: "Vou aprender cifras ou partitura?",
        resposta:
          "O foco acompanha seu objetivo — muita gente começa por cifras e harmonia prática.",
      },
    ],
  },
  {
    slug: "canto",
    subtitle:
      "Desenvolva afinação, potência e saúde vocal sem tensão ou medo de errar.",
    paraQuemE: [
      "Quem sente vergonha de cantar ou cansa a voz rápido",
      "Iniciantes que querem descobrir seu timbre natural",
      "Quem canta em coral, ministério ou eventos e busca mais controle",
    ],
    oQueDesenvolve: [
      "Respiração, apoio diafragmático e emissão vocal confortável",
      "Afinação, percepção melódica e extensão gradual",
      "Articulação, dinâmica e interpretação no repertório escolhido",
      "Hábitos de aquecimento e preservação vocal no dia a dia",
    ],
    historia:
      "A voz é o instrumento mais antigo da humanidade, presente em tradições orais, rituais e palcos muito antes de qualquer corda ou tecla — e hoje reúne técnicas do canto lírico ao soul, samba e pop.",
    maisProcurados: [
      "Shallow",
      "Evidências",
      "Someone Like You",
      "Louvor",
      "MPB (Djavan, Marisa Monte) e pop nacional",
    ],
    faq: [
      {
        pergunta: "Canto desafinado, tem jeito?",
        resposta:
          "Sim; com exercícios de escuta, apoio e repertório na tonalidade certa, a afinação evolui.",
      },
      {
        pergunta: "Preciso de microfone ou equipamento em casa?",
        resposta: "Não, apenas um espaço tranquilo para praticar.",
      },
    ],
  },
  {
    slug: "violao",
    subtitle: "Ritmo, pestana sem trauma e repertório construído no seu tempo.",
    paraQuemE: [
      "Quem tentou sozinho na internet e travou nos primeiros acordes",
      "Iniciantes que querem tocar e cantar suas músicas favoritas",
      "Alunos que buscam fluidez entre batidas, dedilhados e cifras",
    ],
    oQueDesenvolve: [
      "Postura confortável e sincronia entre mão direita e esquerda",
      "Troca limpa de acordes, pestanas e ritmos variados",
      "Dedilhados, levadas e leitura de cifras com autonomia",
      "Repertório montado a partir do que te motiva a praticar",
    ],
    historia:
      "Descendente de instrumentos de cordas dedilhadas da Europa e do Oriente Médio, o violão ganhou seu formato moderno na Espanha do século XIX e virou símbolo da música brasileira — do choro e bossa nova ao samba.",
    maisProcurados: [
      "Tempo Perdido",
      "Garota de Ipanema",
      "Trem das Onze ou Anna Júlia",
      "Wish You Were Here",
    ],
    faq: [
      {
        pergunta: "A mão dói muito no começo?",
        resposta:
          "Um leve desconforto nas pontas dos dedos é comum nas primeiras semanas, mas passa com postura e regulagem adequadas.",
      },
      {
        pergunta: "Consigo aprender sem fazer pestana logo de cara?",
        resposta:
          "Sim, dá para usar transposições e formas alternativas no início.",
      },
    ],
  },
  {
    slug: "baixo",
    subtitle: "Groove, precisão rítmica e presença para segurar qualquer música.",
    paraQuemE: [
      "Iniciantes fascinados pelo peso e pela função do contrabaixo",
      "Quem já toca violão/guitarra e quer pensar como baixista",
      "Músicos que querem melhorar o tempo e a conversa com a bateria",
    ],
    oQueDesenvolve: [
      "Controle de tempo, articulação e abafamento das cordas",
      "Construção de linhas de baixo e conexão com o bumbo",
      "Mapeamento do braço, intervalos e tríades/tétrades",
      "Leitura de cifras, tablaturas e noções essenciais de groove",
    ],
    historia:
      "Criado por Leo Fender em 1951, o contrabaixo elétrico resolveu o transporte e o volume do contrabaixo acústico em bandas amplificadas, unindo ritmo e harmonia.",
    maisProcurados: [
      "Another One Bites the Dust",
      "Come Together",
      "Seven Nation Army",
      "Grooves brasileiros (Tim Maia, Jorge Ben Jor, Paralamas)",
    ],
    faq: [
      {
        pergunta: "Preciso saber violão antes de tocar baixo?",
        resposta: "Não, você pode começar direto no baixo.",
      },
      {
        pergunta: "As aulas focam só em tablatura?",
        resposta: "Não; combinamos leitura prática, ouvido e função rítmica.",
      },
    ],
  },
  {
    slug: "flauta-doce",
    subtitle:
      "Musicalidade imediata, sopro controlado e base sólida desde o início.",
    paraQuemE: [
      "Crianças, jovens e adultos dando os primeiros passos na música",
      "Quem busca um instrumento acessível para desenvolver leitura e ouvido",
      "Educadores ou estudantes que querem domínio técnico do sopro",
    ],
    oQueDesenvolve: [
      "Coluna de ar estável, articulação limpa e afinação",
      "Digitação progressiva e agilidade entre registros",
      "Leitura de partitura aplicada a melodias conhecidas",
      "Fraseado, respiração musical e confiança ao tocar",
    ],
    historia:
      "Com raízes medievais e auge no Renascimento e no Barroco — com obras de Bach e Vivaldi —, a flauta doce é leve, acessível e excelente para formar ouvido e leitura.",
    maisProcurados: [
      "Ode à Alegria",
      "Asa Branca",
      "Temas de cinema (Harry Potter, Titanic)",
      "Minueto em Sol (Bach)",
    ],
    faq: [
      {
        pergunta: "Qual modelo comprar para começar?",
        resposta:
          "Em geral, a flauta doce soprano (germânica ou barroca, conforme orientação do professor na aula experimental).",
      },
      {
        pergunta: "É instrumento só para criança?",
        resposta:
          "Não; adultos também usam muito para leitura, sopro e repertório melódico.",
      },
    ],
  },
  {
    slug: "teoria-musical",
    subtitle: "Entenda como a música funciona na prática, sem decoreba solta.",
    paraQuemE: [
      "Alunos de qualquer instrumento que querem destravar a cabeça",
      "Quem toca de ouvido e deseja ler partituras ou cifras com clareza",
      "Autodidatas com lacunas em intervalos, escalas e harmonia",
    ],
    oQueDesenvolve: [
      "Leitura rítmica e melódica conectada ao seu instrumento",
      "Intervalos, escalas, campos harmônicos e funções tonais",
      "Percepção auditiva para reconhecer acordes e cadências",
      "Ferramentas para analisar, transpor e estudar com autonomia",
    ],
    historia:
      "A pauta de cinco linhas e os nomes das notas se consolidaram por volta do século XI, com Guido d'Arezzo, criando uma linguagem comum para músicos de diferentes estilos.",
    maisProcurados: [
      "Ler partitura/cifra sem depender só da memória",
      "Entender campo harmônico",
      "Transpor tons",
      "Tirar músicas de ouvido",
    ],
    faq: [
      {
        pergunta: "Preciso fazer teoria separada do instrumento?",
        resposta:
          "Não é obrigatório, mas ajuda muito quem quer destravar harmonia, leitura ou composição.",
      },
      {
        pergunta: "Serve para quem já toca há anos?",
        resposta:
          "Sim, é ótima para preencher lacunas de quem aprendeu na prática.",
      },
    ],
  },
];

export const CURSOS_INSTRUMENTOS_DATA = {
  instituto: "Instituto Valentim",
  localidade: "Santo André (SP)",
  modalidades: MODALIDADES,
  cursos: CURSOS_DETALHES.map(buildCurso) satisfies CursoInstrumento[],
};
