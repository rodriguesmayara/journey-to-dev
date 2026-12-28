import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG, getWhatsAppUrl } from "@/data/instituto";
import { InstagramIcon, WhatsAppIcon } from "@/components/SocialIcons";
import { SobrePhotoCoverflow } from "@/components/SobrePhotoCoverflow";
import { SobreTimeline } from "@/components/SobreTimeline";

export const metadata: Metadata = {
  title: "Sobre Marcelo Valentim",
  description:
    "Conheça a história de Marcelo Valentim: 30 anos ensinando piano, teclado e música com acolhimento, escuta e método personalizado.",
};

export default function SobrePage() {
  return (
    <div className="bg-[var(--papel)] text-[var(--tinta)]">
      <section className="bg-[var(--escuro)] py-10 text-[var(--creme)] sm:py-12">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--destaque)]">
            Prazer, {SITE_CONFIG.teacher}
          </p>
          <h1 className="mt-2 font-display text-3xl leading-tight sm:text-5xl">
            Aprender música começa com escuta.
          </h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl items-start gap-12 px-5 py-16 sm:px-8 lg:grid-cols-12">
        <div className="lg:sticky lg:top-24 lg:col-span-5">
          <SobrePhotoCoverflow />
        </div>

        <div className="max-w-prose space-y-5 text-base leading-relaxed text-[var(--tinta-suave)] lg:col-span-7">
          <h2 className="font-display text-3xl text-[var(--tinta)]">
            Uma trajetória construída com acolhimento
          </h2>
          <p>
            Sou Marcelo Valentim, Esposo da Elisangela e pai orgulhoso de quatro
            filhos: Lele, Grazi, Gui e Pedro. A família é a minha base, o meu
            porto seguro e a razão pela qual acredito tanto na força do cuidado,
            da paciência e da escuta no dia a dia. E é com esse mesmo olhar que
            encaro a música — algo que entrou muito cedo na minha vida e nunca
            mais saiu. Comecei a tocar teclado aos 8 anos de idade, em uma fase
            em que tudo era descoberta, encantamento e curiosidade. Desde
            aquele primeiro contato, algo acendeu dentro de mim e eu nunca mais
            parei.
          </p>
          <p>
            Há mais de 30 anos dedico a minha vida a ensinar música. Olhando para
            trás, fico emocionado em lembrar que essa jornada começou antes
            mesmo de eu ter o meu próprio instrumento em casa. Não havia atalhos
            nem facilidades, mas havia um sonho enorme e genuíno: o de me tornar
            tecladista. Essa vontade foi o combustível que me fez superar
            obstáculos, persistir nos treinos e descobrir que a música vai muito
            além de apertar teclas — ela é sobre realização, persistência e
            alegria.
          </p>
          <p>
            No início da minha caminhada como professor, eu ensinava exatamente
            da forma tradicional como eu havia aprendido. Seguia o roteiro
            clássico, passo a passo, cheio de teorias extensas antes mesmo de
            deixar o som acontecer de verdade. Mas, com o passar do tempo e
            observando de perto os olhos dos meus alunos, algo começou a me
            inquietar profundamente: eu percebia o quanto era frustrante para
            eles terem que esperar semanas, às vezes meses, até conseguirem
            tocar a primeira música. Muitos chegavam cheios de entusiasmo e
            acabavam desanimando no meio do caminho.
          </p>
          <p>
            Foi dessa escuta atenta — e do desejo real de transformar essa
            experiência — que nasceu um jeito diferente de ensinar. Criei um
            método próprio, pensado com todo o cuidado para que, já na primeira
            aula, cada pessoa possa sentir a emoção única de tocar a sua
            primeira música. Porque eu acredito que nada motiva mais do que se
            ouvir tocando, perceber que você é capaz e levar essa conquista para
            casa logo no começo.
          </p>
          <p>
            Para mim, esse método não começa nas partituras nem nos exercícios
            mecânicos: ele começa no acolhimento. Eu sei que cada aluno que
            senta na frente do instrumento tão desejado, chega com uma história
            de vida única, um ritmo próprio, uma rotina diferente e sonhos muito
            pessoais. Alguns querem realizar um desejo antigo de infância;
            outros buscam um momento de paz e desconexão na correria da semana;
            outros querem evoluir tecnicamente para tocar em seus projetos e
            igrejas.
          </p>
          <p>
            Por isso, o meu compromisso é escutar de verdade, adaptar o caminho
            à realidade de cada um e acompanhar de perto cada pequena vitória —
            sempre sem comparações, sem cobranças desnecessárias e sem fórmulas
            prontas que ignoram quem está do outro lado. Aqui, a técnica e a
            expressão musical caminham sempre de mãos dadas com a confiança e a
            autoestima. O meu maior objetivo é fazer com que aprender música
            deixe de ser um peso ou um privilégio distante e se torne uma
            experiência leve, possível, prazerosa e verdadeiramente sua.
          </p>
          <p className="font-display text-xl text-[var(--tinta)]">
            — {SITE_CONFIG.teacher}
          </p>

          <div className="flex flex-wrap gap-3 pt-4">
            <a
              href={getWhatsAppUrl(
                "Olá, Marcelo! Li sua história e quero conversar sobre as aulas."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-btn pill-btn-dark"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
              <span>WhatsApp</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={SITE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pill-btn pill-btn-light"
            >
              <InstagramIcon className="h-4 w-4 text-[#E4405F]" />
              <span>Instagram</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link href="/cursos" className="pill-btn pill-btn-light">
              Conheça os instrumentos
            </Link>
          </div>
        </div>
      </section>

      <SobreTimeline />
    </div>
  );
}
