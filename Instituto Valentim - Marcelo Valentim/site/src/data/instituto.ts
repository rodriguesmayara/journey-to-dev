export interface Course {
  slug: string;
  number: string;
  category: string;
  name: string;
  shortDesc: string;
  heroHeadline: string;
  forWhom: string[];
  whatYouLearn: string[];
  formats: string;
  coverImage: string;
  accentColor: string;
}

export interface VitrolaTrack {
  id: string;
  title: string;
  subtitle: string;
  instrument: string;
  cover: string;
  audio: string;
}

export const SITE_CONFIG = {
  name: "Instituto Valentim de Ensino Musical",
  shortName: "Instituto Valentim",
  acronym: "IVEM",
  teacher: "Marcelo Valentim",
  yearsExperience: 30,
  tagline: "Música, educação e vida. No seu ritmo.",
  subTagline: "Seu ritmo. Seu repertório. Seu caminho.",
  location: "Santo André (SP) e aulas online para todo o Brasil",
  whatsappNumber: "5511966899665",
  whatsappDisplay: "(11) 96689-9665",
  instagramHandle: "@institutovalentimensinomusical",
  instagramUrl: "https://www.instagram.com/institutovalentimensinomusical/",
  emailPlaceholder: "ma_teclado@hotmail.com",
  domainPlaceholder: "https://institutovalentim.com.br",
};

export function getWhatsAppUrl(customMessage?: string): string {
  const msg =
    customMessage ??
    "Olá, Marcelo! Quero saber mais sobre as aulas do Instituto Valentim.";
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}

export const HERO_SLIDES = [
  {
    src: "/fotos/hero-auditorio.jpg",
    alt: "Auditório e palco do Instituto Valentim de Ensino Musical",
    spine: "IVEM · 01 | PALCO & ESCUTA | MARCELO VALENTIM",
  },
];

export const VITROLA_TRACKS: VitrolaTrack[] = [
  {
    id: "faixa-01",
    title: "Para Elisa",
    subtitle: "Ludwig van Beethoven · Uma das mais pedidas no piano",
    instrument: "Piano · Clássico",
    cover: "/capas/para-elisa.jpg",
    audio: "/audio/mare-mansa.mp3",
  },
  {
    id: "faixa-02",
    title: "River Flows in You",
    subtitle: "Yiruma · Expressão e pedal de sustentação no piano",
    instrument: "Piano · Contemporâneo",
    cover: "/capas/river-flows-in-you.jpg",
    audio: "/audio/cartas.mp3",
  },
  {
    id: "faixa-03",
    title: "Garota de Ipanema",
    subtitle: "Tom Jobim & Vinícius · Levada e acordes na bossa nova",
    instrument: "Violão · Bossa Nova",
    cover: "/capas/garota-de-ipanema.jpg",
    audio: "/audio/primeiro-take.mp3",
  },
  {
    id: "faixa-04",
    title: "Imagine",
    subtitle: "John Lennon · Condução de acordes e acompanhamento",
    instrument: "Teclado & Piano",
    cover: "/capas/imagine.jpg",
    audio: "/audio/mare-mansa.mp3",
  },
  {
    id: "faixa-05",
    title: "Asa Branca",
    subtitle: "Luiz Gonzaga · Melodia brasileira para primeiros passos",
    instrument: "Flauta Doce & Teclas",
    cover: "/capas/asa-branca.jpg",
    audio: "/audio/cartas.mp3",
  },
];

export const METHOD_PILLARS = [
  {
    number: "01",
    title: "Seu objetivo guia a aula",
    description:
      "Você não segue uma apostila engessada. Escolhemos o repertório que faz sentido para o que você quer tocar ou cantar.",
  },
  {
    number: "02",
    title: "Seu ritmo é respeitado",
    description:
      "Cada aluno aprende de um jeito. As aulas são individuais, sem comparação e sem pressão de turma.",
  },
  {
    number: "03",
    title: "Orientação de perto",
    description:
      "Acompanhamento direto do professor Marcelo Valentim, ajustando técnica, postura e leitura na medida certa.",
  },
];

export const STUDIO_STAGES = [
  {
    step: "01 · Escuta",
    title: "Conversa inicial e aula demonstrativa",
    description:
      "Entendemos sua história com a música e você faz uma aula demonstrativa gratuita para sentir o método na prática.",
    image: "/fotos/etapa-01-escuta.jpg",
  },
  {
    step: "02 · Primeira música",
    title: "Prática já no primeiro encontro",
    description:
      "Sem meses de teoria abstrata antes de encostar no instrumento: você já sai tocando ou cantando.",
    image: "/fotos/etapa-02-primeira-musica.jpg",
  },
  {
    step: "03 · Construção",
    title: "Técnica a serviço da música",
    description:
      "Coordenação, percepção e teoria entram quando resolvem uma dificuldade real da música que você está tocando.",
    image: "/fotos/etapa-03-construcao.jpg",
  },
  {
    step: "04 · Autonomia",
    title: "Segurança para tocar sozinho",
    description:
      "O objetivo é que você ganhe independência para tirar músicas, ler partituras ou cifras e curtir o instrumento.",
    image: "/fotos/etapa-04-autonomia.jpg",
  },
];

export const COURSES: Course[] = [
  {
    slug: "piano",
    number: "01",
    category: "Teclas",
    name: "Piano",
    shortDesc:
      "Coordenação das duas mãos, leitura, dinâmica e repertório do popular ao erudito, no seu ritmo.",
    heroHeadline: "Aprenda piano com leveza, postura saudável e repertório que você ama.",
    forWhom: [
      "Iniciantes que nunca encostaram nas teclas",
      "Quem já toca de ouvido e quer ler partitura ou cifra",
      "Alunos que pararam há anos e querem retomar com método claro",
    ],
    whatYouLearn: [
      "Independência e coordenação entre mão direita e esquerda",
      "Leitura musical progressiva aplicada às músicas do seu gosto",
      "Formação de acordes, inversões e acompanhamento",
      "Dinâmica, pedal de sustentação e expressividade",
    ],
    formats: "Aulas individuais 100% online ao vivo ou presenciais em Santo André.",
    coverImage: "/instrumentos/piano.webp",
    accentColor: "var(--marca)",
  },
  {
    slug: "teclado",
    number: "02",
    category: "Teclas",
    name: "Teclado",
    shortDesc:
      "Acordes, ritmos, timbres e acompanhamento para tocar suas músicas favoritas desde o começo.",
    heroHeadline: "Domine acordes, levadas e arranjos no teclado de forma prática.",
    forWhom: [
      "Quem quer tocar em casa, na igreja ou com amigos",
      "Iniciantes buscando resultados rápidos com cifras",
      "Quem precisa de ajuda até para escolher o primeiro teclado",
    ],
    whatYouLearn: [
      "Cifras, campo harmônico e transposição de tons",
      "Uso consciente de timbres, camadas e ritmos",
      "Acompanhamento de voz e outros instrumentos",
      "Repertório nacional e internacional escolhido com você",
    ],
    formats: "Aulas individuais 100% online ao vivo ou presenciais em Santo André.",
    coverImage: "/instrumentos/teclado.webp",
    accentColor: "var(--destaque)",
  },
  {
    slug: "canto",
    number: "03",
    category: "Voz",
    name: "Canto",
    shortDesc:
      "Respiração, afinação, projeção e cuidado vocal sem forçar a garganta.",
    heroHeadline: "Descubra sua voz natural com técnica vocal segura e musicalidade.",
    forWhom: [
      "Quem canta por hobby e quer ganhar afinação e segurança",
      "Pessoas que sentem cansaço ou rouquidão ao cantar",
      "Quem deseja acompanhar o próprio canto no piano ou violão",
    ],
    whatYouLearn: [
      "Apoio respiratório e controle do fluxo de ar",
      "Afinação, percepção auditiva e extensão vocal",
      "Articulação, dicção e interpretação de letras",
      "Aquecimento e saúde vocal para o dia a dia",
    ],
    formats: "Aulas individuais 100% online ao vivo ou presenciais em Santo André.",
    coverImage: "/instrumentos/canto.webp",
    accentColor: "var(--acento-2)",
  },
  {
    slug: "violao",
    number: "04",
    category: "Cordas",
    name: "Violão",
    shortDesc:
      "Batidas, dedilhados, pestana sem dor e repertório variado da MPB ao pop.",
    heroHeadline: "Toque violão com fluidez, ritmo firme e repertório desde a primeira aula.",
    forWhom: [
      "Iniciantes que acham a pestana impossível",
      "Quem já sabe alguns acordes mas trava na troca e no ritmo",
      "Crianças, jovens e adultos que querem tocar por prazer",
    ],
    whatYouLearn: [
      "Postura, digitação limpa e troca ágil de acordes",
      "Batidas brasileiras (MPB, samba, pop, rock) e dedilhados",
      "Leitura de cifras e tablatura na prática",
      "Percepção rítmica para tocar junto com gravações",
    ],
    formats: "Aulas individuais 100% online ao vivo ou presenciais em Santo André.",
    coverImage: "/instrumentos/violao.webp",
    accentColor: "var(--acento-3)",
  },
  {
    slug: "baixo",
    number: "05",
    category: "Cordas",
    name: "Baixo",
    shortDesc:
      "Groove, tempo, conexão com a bateria e construção de linhas musicais sólidas.",
    heroHeadline: "Sinta o groove e construa linhas de baixo que sustentam qualquer música.",
    forWhom: [
      "Iniciantes no contrabaixo elétrico",
      "Músicos que vêm do violão e querem entender o papel do baixo",
      "Quem toca em bandas ou ministérios e quer evoluir no tempo",
    ],
    whatYouLearn: [
      "Técnica de mão direita (pizzicato) e mão esquerda sem tensão",
      "Relação baixo-bateria e precisão rítmica",
      "Escalas, tríades e condução harmônica",
      "Criação de grooves e leitura de cifras/partituras",
    ],
    formats: "Aulas individuais 100% online ao vivo ou presenciais em Santo André.",
    coverImage: "/instrumentos/baixo.webp",
    accentColor: "var(--acento-4)",
  },
  {
    slug: "flauta-doce",
    number: "06",
    category: "Sopros",
    name: "Flauta Doce",
    shortDesc:
      "Musicalização, sopro equilibrado e leitura melódica para crianças e adultos.",
    heroHeadline: "Um instrumento acessível, expressivo e excelente para desenvolver o ouvido.",
    forWhom: [
      "Crianças em fase de musicalização inicial",
      "Estudantes que precisam de apoio para aulas da escola",
      "Adultos que buscam um instrumento melódico leve",
    ],
    whatYouLearn: [
      "Controle de sopro e emissão limpa nas notas graves e agudas",
      "Digitação germânica ou barroca com postura confortável",
      "Leitura rítmica e melódica na clave de sol",
      "Repertório folclórico, erudito e popular",
    ],
    formats: "Aulas individuais 100% online ao vivo ou presenciais em Santo André.",
    coverImage: "/instrumentos/flauta-doce.webp",
    accentColor: "var(--marca)",
  },
  {
    slug: "teoria-musical",
    number: "07",
    category: "Fundamentos",
    name: "Teoria Musical",
    shortDesc:
      "Leitura, harmonia e percepção ensinadas de forma clara e conectada ao som real.",
    heroHeadline: "Entenda o porquê da música sem decorar regras soltas do som.",
    forWhom: [
      "Quem já toca um instrumento e quer entender o que está fazendo",
      "Estudantes se preparando para provas ou conservatórios",
      "Alunos que precisam de reforço escolar em música",
    ],
    whatYouLearn: [
      "Leitura de partitura (ritmo, claves, compassos e intervalos)",
      "Escalas maiores, menores e formação de acordes",
      "Campo harmônico e análise de músicas reais",
      "Percepção auditiva e ditado rítmico/melódico",
    ],
    formats: "Aulas individuais 100% online ao vivo ou presenciais em Santo André.",
    coverImage: "/instrumentos/teoria-musical.webp",
    accentColor: "var(--destaque)",
  },
];

export const INSTITUTO_TESTIMONIALS = [
  {
    name: "Lucas Jesus",
    username: "@Lucas.jesus.3958",
    body: "O teclado é meu lugar de encontro com Deus. Cada nota me traz uma paz que silencia o barulho do mundo e acalma o que há dentro de mim.",
    country: "🎹 Teclado",
    img: "/fotos/depoimentos/lucas-jesus.jpg",
  },
  {
    name: "Beatriz Almeida",
    username: "@bia.almeidapiano",
    body: "Eu achava que precisava de meses só lendo partitura antes de tocar algo bonito, e o Marcelo mostrou o oposto desde a primeira semana.",
    country: "🎹 Piano",
    img: "/fotos/artistas/retrato-1-rosa.webp",
  },
  {
    name: "Daniela Souza",
    username: "@danisouza.abc",
    body: "A consultoria me poupou de comprar um teclado básico demais; saí com o modelo certo para o meu espaço e orçamento.",
    country: "🧭 Escolha de instrumento",
    img: "/fotos/artistas/retrato-4-lia.webp",
  },
  {
    name: "Lucas Martins",
    username: "@lucasmartins_violao",
    body: "O ajuste na pegada e nas pestanas tirou a dor das primeiras semanas e finalmente mantive a constância.",
    country: "🎸 Violão",
    img: "/fotos/artistas/retrato-2-teo.webp",
  },
  {
    name: "Aluna de Canto",
    username: "@institutovalentimensinomusical",
    body: "As aulas me ajudaram a destravar e perder a vergonha de cantar. Hoje me sinto muito mais confiante e segura.",
    country: "🎤 Canto",
    img: "/fotos/depoimentos/aluna-canto.jpg",
  },
  {
    name: "Larissa Campos",
    username: "@larissacampos.ao_vivo",
    body: "A mentoria ajudou a estruturar setlist, dinâmica de palco e segurança vocal para apresentações maiores.",
    country: "🌟 Progressão de artistas",
    img: "/fotos/artistas/retrato-5-nina.webp",
  },
  {
    name: "Tiago Oliveira",
    username: "@tiagooliveira.groove",
    body: "Entender o diálogo com a bateria e o tempo certo do metrônomo mudou completamente a minha leitura no instrumento.",
    country: "🎸 Baixo",
    img: "/fotos/artistas/retrato-8-sereno.webp",
  },
  {
    name: "Juliana Prado",
    username: "@juprado.estudos",
    body: "Em poucas sessões organizamos a rotina de revisão e corrigimos pontos cegos que estavam travando minhas provas práticas.",
    country: "📘 Reforço",
    img: "/fotos/artistas/retrato-6-iara.webp",
  },
  {
    name: "Helena Duarte",
    username: "@helenaduarte.flauta",
    body: "Excelente base para leitura e sopro — meu filho pegou o ritmo rápido e ainda criou gosto pelo estudo diário.",
    country: "🎵 Flauta Doce",
    img: "/fotos/artistas/retrato-1-rosa.webp",
  },
  {
    name: "Gabriela Carvalho",
    username: "@gcarvalho.notas",
    body: "Finalmente parei de decorar regras soltas: agora entendo cifra, harmonia e partitura ligadas à música que eu toco.",
    country: "🎼 Teoria Musical",
    img: "/fotos/artistas/retrato-4-lia.webp",
  },
  {
    name: "Henrique Costa",
    username: "@hcosta_sp",
    body: "A paciência para ajustar postura e dinâmica fez toda a diferença; hoje consigo estudar 20 minutos por dia sem travar.",
    country: "🎹 Piano",
    img: "/fotos/artistas/retrato-2-teo.webp",
  },
  {
    name: "Bruno Teixeira",
    username: "@brunoteixeira.sp",
    body: "Conversar antes de gastar ajudou a comparar violão de aço e nylon com critério, sem achismo de vitrine.",
    country: "🧭 Escolha de instrumento",
    img: "/fotos/artistas/retrato-7-fervo.webp",
  },
  {
    name: "Aluno de Teclado",
    username: "@institutovalentimensinomusical",
    body: "As aulas são bem produtivas, descontraídas e muito boas para quem tá começando, no intermediário e avançado, tanto na teoria quanto na prática. Com exercícios simples, que fazem a maior diferença no aprendizado.",
    country: "🎹 Teclado",
    img: "/fotos/depoimentos/aluno-teclado.jpg",
  },
  {
    name: "Rafael Nogueira",
    username: "@rafanogueira.cantor",
    body: "O repertório escolhido junto com o professor me deu confiança para cantar inteiro sem medo de errar o tom.",
    country: "🎤 Canto",
    img: "/fotos/artistas/retrato-8-sereno.webp",
  },
  {
    name: "Murilo Gomes",
    username: "@murilogomes.mus",
    body: "O acompanhamento pontual devolveu o ritmo de estudo sem sobrecarregar a semana de trabalho e faculdade.",
    country: "📘 Reforço",
    img: "/fotos/artistas/retrato-2-teo.webp",
  },
  {
    name: "Sofia Ribeiro",
    username: "@sofiaribeiro.acordes",
    body: "Comecei do zero pensando em tocar músicas simples em família e já estou montando meu próprio caderno de cifras.",
    country: "🎸 Violão",
    img: "/fotos/artistas/retrato-5-nina.webp",
  },
  {
    name: "Mariana Santos",
    username: "@marisantos.baixo",
    body: "As explicações de levada e divisão rítmica são muito claras; dá para aplicar na prática no mesmo dia.",
    country: "🎸 Baixo",
    img: "/fotos/artistas/retrato-6-iara.webp",
  },
  {
    name: "André Vasconcelos",
    username: "@andrevasc.som",
    body: "Ganhei clareza para amadurecer arranjos, postura de estúdio e consistência de repertório sem perder minha identidade.",
    country: "🌟 Progressão de artistas",
    img: "/fotos/artistas/retrato-7-fervo.webp",
  },
  {
    name: "Eduardo Lima",
    username: "@edulima_sopros",
    body: "A diferença entre digitação, articulação e afinação ficou simples de acompanhar, mesmo fazendo aula online.",
    country: "🎵 Flauta Doce",
    img: "/fotos/artistas/retrato-8-sereno.webp",
  },
  {
    name: "Felipe Araújo",
    username: "@felipearaujo.harmonia",
    body: "Destravou anos de dúvida sobre intervalos e campo harmônico com exemplos práticos que fazem sentido de verdade.",
    country: "🎼 Teoria Musical",
    img: "/fotos/artistas/retrato-2-teo.webp",
  },
];

export const ASSESSORIA_SERVICES = [
  {
    id: "escolha-instrumento",
    number: "01",
    badge: "01 · Assessoria",
    title: "Escolha de instrumento",
    heroPhrase:
      "Descubra qual instrumento combina com você — ou receba orientação imparcial antes de comprar o primeiro.",
    subtitle: "Para quem ainda não decidiu ou vai comprar agora",
    image: "/fotos/assessoria-escolha.jpg",
    highlights: [
      "Conversa exploratória e teste prático de aptidão musical (opcional)",
      "Análise do seu objetivo, rotina semanal e espaço em casa",
      "Indicação de modelos e marcas com melhor custo-benefício",
      "Orientação para evitar compras erradas ou instrumentos desconfortáveis",
      "Cobre Piano, Teclado, Canto, Violão, Baixo e Flauta Doce",
    ],
    paths: [
      {
        label: "Caminho 1 — Ainda não sabe o que aprender?",
        text: "Fazemos uma conversa exploratória (com teste prático de aptidão opcional) para identificar qual instrumento combina com sua rotina e seu jeito.",
      },
      {
        label: "Caminho 2 — Já sabe o que quer e vai comprar?",
        text: "Orientação imparcial de modelos, marcas e custo-benefício dentro do seu orçamento para você não gastar errado no primeiro instrumento.",
      },
    ],
    whatsappText:
      "Olá, Marcelo! Gostaria de saber mais sobre a assessoria para escolha de instrumento.",
  },
  {
    id: "mentoria",
    number: "02",
    badge: "02 · Mentoria",
    title: "Mentoria para progredir",
    heroPhrase:
      "Para quem já toca, sentiu que estagnou e precisa de um roteiro claro para voltar a evoluir.",
    subtitle: "Acompanhamento para quem já toca e travou",
    image: "/fotos/assessoria-mentoria.jpg",
    highlights: [
      "Diagnóstico técnico e musical do ponto exato de estagnação",
      "Ajuste de postura, leitura e hábitos de estudo na semana",
      "Roteiro objetivo com metas realistas para o seu repertório",
      "Materiais exclusivos preparados sob medida pelo professor",
      "Encontros avulsos ou acompanhamento quinzenal/mensal",
    ],
    paths: [
      {
        label: "Diagnóstico e plano personalizado",
        text: "Mapeamos exatamente onde seu estudo estagnou, ajustamos hábitos de prática e montamos um roteiro objetivo com materiais exclusivos.",
      },
    ],
    whatsappText:
      "Olá, Marcelo! Quero destravar minha evolução musical com a mentoria.",
  },
  {
    id: "apoio-escolar",
    number: "03",
    badge: "03 · Acompanhamento",
    title: "Apoio nos estudos musicais",
    heroPhrase:
      "Reforço escolar musical com didática clara para transformar teoria pesada em som compreensível.",
    subtitle: "Reforço escolar musical com didática alternativa",
    image: "/fotos/assessoria-reforco.jpg",
    highlights: [
      "Análise direta do material da escola ou conservatório do aluno",
      "Explicação por outro ângulo, sem decoreba ou pressão",
      "Preparação para provas práticas, solfejo e leitura de partitura",
      "Apoio para crianças, jovens e estudantes em formação",
      "Aulas online ao vivo com acompanhamento próximo",
    ],
    paths: [
      {
        label: "Tradução clara do material da escola",
        text: "Analisamos o conteúdo que o aluno está vendo na escola ou conservatório e ensinamos por outro ângulo, sem decoreba.",
      },
    ],
    whatsappText:
      "Olá, Marcelo! Preciso de apoio nos estudos musicais / reforço escolar.",
  },
];

export const LINKS_HUB = [
  {
    title: "Site Oficial e Cursos",
    subtitle: "Conheça as aulas e o método do Instituto",
    href: "/",
    external: false,
    active: true,
  },
  {
    title: "Agendar Conversa / Aula",
    subtitle: "Fale direto com o professor Marcelo no WhatsApp",
    href: getWhatsAppUrl("Olá, Marcelo! Vim pelo link do Instituto e quero agendar uma conversa."),
    external: true,
    active: true,
  },
  {
    title: "Assessoria e Mentoria",
    subtitle: "Escolha de instrumento, mentoria e apoio escolar",
    href: "/assessoria",
    external: false,
    active: true,
  },
  {
    title: "Instagram",
    subtitle: "@institutovalentimensinomusical",
    href: SITE_CONFIG.instagramUrl,
    external: true,
    active: true,
  },
  {
    title: "YouTube",
    subtitle: "Em breve, novos conteúdos musicais",
    href: "#",
    external: false,
    active: false,
  },
  {
    title: "Plataforma de Aulas",
    subtitle: "Em breve, área de materiais para alunos",
    href: "#",
    external: false,
    active: false,
  },
];
