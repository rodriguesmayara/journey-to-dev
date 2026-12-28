"use client"

import * as React from "react"

/**
 * Progressive Blur Card — um cartão de foto com o pé desfocado aos poucos, onde pousam o título, a legenda e o botão de
 * seta.
 *
 * O desfoque é um backdrop-filter numa camada que cobre os 40% de baixo da foto, com uma máscara em degradê: inteira
 * embaixo e sumindo para cima, então o borrão nasce no meio da foto sem linha nenhuma. Por cima dele, um degradê escuro
 * dá contraste ao texto branco. A moldura é o branco do cartão, 8 px em volta da foto.
 *
 * Dentro de um card ou modal com cantos arredondados, o Chrome não recortaria o desfoque nos cantos da foto: um filtro
 * neutro na foto, só nos navegadores Chromium, mantém o desfoque dentro dela.
 *
 * No hover o cartão cresce um pouco e a sombra abre, a foto aproxima devagar, o título sobe e cresce e a legenda
 * clareia. O botão, no hover dele, gira e cresce, e a seta anda para a direita e fica azul.
 *
 * Posição, margem e largura aceitam as classes do projeto (Tailwind, CSS Modules, CSS comum); o cartão é quadrado, com
 * 380 px de largura e nunca mais largo que o pai. ProgressiveBlur, o desfoque sozinho, também sai daqui. A seta é a do
 * Lucide (licença ISC), desenhada aqui.
 *
 * Autocontido: o React é o único import. Sem Tailwind, sem bibliotecas, sem arquivo CSS.
 */

export type ProgressiveBlurProps = {
  className?: string
  style?: React.CSSProperties
  /** O raio do desfoque, em px. */
  blurIntensity?: number
}

export type ProgressiveBlurCardProps = Omit<React.ComponentPropsWithoutRef<"div">, "title"> & {
  /** A foto. Ela cobre o cartão inteiro (object-fit: cover), recortada no centro. */
  src: string
  alt: string
  title: React.ReactNode
  subtitle?: React.ReactNode
  /** O raio do desfoque do pé, em px. */
  blurIntensity?: number
  /** "lazy" para cartões numa grade longa, abaixo da dobra. */
  loading?: "eager" | "lazy"
  /** Com href, o botão de seta vira um link. */
  href?: string
  /** O clique no botão de seta. */
  onAction?: React.MouseEventHandler<HTMLElement>
  /** O nome do botão para o leitor de tela. */
  actionLabel?: string
}

// O React 19 sobe uma <style> com href e precedence para o <head>, uma vez só para todos os cartões (fora do cartão e do
// textContent dele). O React 18 não conhece isso: lá ela vai dentro do cartão, escondida e com o CSS cru, porque como
// filho de texto o SSR do 18 escaparia as aspas e quebraria os seletores.
const HOISTS_STYLES = Number(React.version.split(".")[0]) >= 19

function ProgressiveBlurStyles() {
  if (HOISTS_STYLES) {
    const hoist = { href: "progressive-blur-card", precedence: "default" } as React.StyleHTMLAttributes<HTMLStyleElement>
    return <style {...hoist}>{PBC_CSS}</style>
  }
  return <style hidden dangerouslySetInnerHTML={{ __html: PBC_CSS }} />
}

export function ProgressiveBlur({ className, style, blurIntensity = 10 }: ProgressiveBlurProps) {
  return (
    <>
      <ProgressiveBlurStyles />
      <div
        className={"pbc-blur" + (className ? " " + className : "")}
        style={{ "--pbc-blur": blurIntensity + "px", ...style } as React.CSSProperties}
        aria-hidden="true"
      />
    </>
  )
}

function ArrowRight() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  )
}

export const ProgressiveBlurCard = React.forwardRef<HTMLDivElement, ProgressiveBlurCardProps>(function ProgressiveBlurCard(
  { src, alt, title, subtitle, blurIntensity = 8, loading, href, onAction, actionLabel = "Ver mais", className, ...props },
  ref,
) {
  return (
    <div ref={ref} className={"pbc-card" + (className ? " " + className : "")} {...props}>
      <ProgressiveBlurStyles />
      <div className="pbc-card__photo">
        <img className="pbc-card__img" src={src} alt={alt} loading={loading} decoding="async" draggable={false} />
        <ProgressiveBlur className="pbc-card__blur" blurIntensity={blurIntensity} />
        <div className="pbc-card__shade">
          <div className="pbc-card__body">
            <div className="pbc-card__text">
              <h3 className="pbc-card__title">{title}</h3>
              {subtitle != null && <p className="pbc-card__subtitle">{subtitle}</p>}
            </div>
            {href != null ? (
              <a className="pbc-card__action" href={href} onClick={onAction} aria-label={actionLabel}>
                <ArrowRight />
              </a>
            ) : (
              <button className="pbc-card__action" type="button" onClick={onAction} aria-label={actionLabel}>
                <ArrowRight />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})

const PBC_CSS = `
/* o que o projeto pode trocar com uma classe (posição, margem, largura): na camada base, que vem antes das classes de
   componente e dos utilitários (Tailwind v4, Panda, Chakra) e perde para o CSS fora de camada (Tailwind v3, CSS
   Modules, CSS comum) */
@layer base {
  .pbc-card { position: relative; flex-shrink: 0; width: 380px; max-width: 100%; margin: 0; }
}
.pbc-card[hidden] { display: none; }
.pbc-card {
  box-sizing: border-box;
  display: block;
  isolation: isolate;
  aspect-ratio: 1;
  /* a moldura: o branco do cartão, 8 px em volta da foto */
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 4px 24px rgba(0, 0, 0, .2);
  /* nada de texto herdado da página: o cartão fica igual em qualquer projeto */
  font-family: ui-sans-serif, system-ui, -apple-system, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-style: normal;
  font-variant: normal;
  font-feature-settings: normal;
  font-variation-settings: normal;
  letter-spacing: normal;
  word-spacing: normal;
  text-align: left;
  text-transform: none;
  text-indent: 0;
  text-shadow: none;
  color: #fff;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  transition: box-shadow .5s cubic-bezier(.4, 0, .2, 1), scale .5s cubic-bezier(.4, 0, .2, 1);
}
.pbc-card *, .pbc-card *::before, .pbc-card *::after { box-sizing: border-box; }

/* a foto, o desfoque e o texto, 8 px para dentro da borda do cartão; o raio é o do cartão menos a moldura */
.pbc-card__photo {
  position: absolute;
  inset: 8px;
  margin: 0;
  overflow: hidden;
  isolation: isolate;
  border-radius: 16px;
  background: #e5e7eb;
}

/* a foto cobre o quadro inteiro, recortada no centro */
.pbc-card__img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  margin: 0;
  object-fit: cover;
  object-position: center;
  user-select: none;
  transition: scale .7s cubic-bezier(.4, 0, .2, 1);
}

/* o desfoque, inteiro embaixo e sumindo para cima: a máscara é o degradê */
.pbc-blur {
  pointer-events: none;
  -webkit-backdrop-filter: blur(var(--pbc-blur, 10px));
  backdrop-filter: blur(var(--pbc-blur, 10px));
  -webkit-mask-image: linear-gradient(to top, #000 0%, #000 60%, rgba(0, 0, 0, .95) 65%, rgba(0, 0, 0, .9) 70%, rgba(0, 0, 0, .8) 75%, rgba(0, 0, 0, .6) 80%, rgba(0, 0, 0, .4) 85%, rgba(0, 0, 0, .2) 90%, rgba(0, 0, 0, .1) 95%, transparent 100%);
  mask-image: linear-gradient(to top, #000 0%, #000 60%, rgba(0, 0, 0, .95) 65%, rgba(0, 0, 0, .9) 70%, rgba(0, 0, 0, .8) 75%, rgba(0, 0, 0, .6) 80%, rgba(0, 0, 0, .4) 85%, rgba(0, 0, 0, .2) 90%, rgba(0, 0, 0, .1) 95%, transparent 100%);
}
.pbc-card__blur { position: absolute; left: 0; bottom: 0; width: 100%; height: 40%; margin: 0; }
/* dentro de um card ou modal com cantos arredondados e overflow: hidden, o Chrome (e os outros Chromium) não recorta o
   desfoque nos cantos da foto: ele sai em retângulo por cima da moldura, e na borda sobra um fio da foto nítida. Um
   filtro neutro faz da foto a raiz do desfoque, e o recorte volta a valer; a camada passa 1 px das bordas da foto
   (cortado pelo recorte) para cobrir o fio. Só no Chromium: o Safari e o Firefox ficam como estão */
@supports (-webkit-app-region: drag) and (not (font: -apple-system-body)) {
  .pbc-card__photo { filter: opacity(1); }
  .pbc-card__blur { left: -1px; bottom: -1px; width: calc(100% + 2px); height: calc(40% + 1px); }
}

/* o degradê escuro que dá contraste ao texto, da altura do texto */
.pbc-card__shade {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  margin: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, .5), rgba(0, 0, 0, 0));
}
.pbc-card__body { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; margin: 0; padding: 24px; }
.pbc-card__text { display: flex; flex-direction: column; min-width: 0; margin: 0; transition: translate .3s cubic-bezier(.4, 0, .2, 1); }
.pbc-card__title {
  margin: 0;
  font-family: inherit;
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
  letter-spacing: normal;
  text-align: left;
  text-transform: none;
  color: #fff;
  transition: font-size .3s cubic-bezier(.4, 0, .2, 1);
}
.pbc-card__subtitle {
  margin: 0;
  font-family: inherit;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  letter-spacing: normal;
  text-align: left;
  text-transform: none;
  color: rgba(255, 255, 255, .9);
  transition: color .3s cubic-bezier(.4, 0, .2, 1);
}

/* o botão de seta: branco, redondo, com um fio de 1 px em volta */
.pbc-card__action {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: #fff;
  color: #1f2937;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, .05), 0 10px 15px -3px rgba(0, 0, 0, .1), 0 4px 6px -4px rgba(0, 0, 0, .1);
  font: inherit;
  text-decoration: none;
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
  -webkit-tap-highlight-color: transparent;
  transition-property: background-color, color, box-shadow, scale, rotate;
  transition-duration: .3s;
  transition-timing-function: cubic-bezier(.4, 0, .2, 1);
}
.pbc-card__action svg { display: block; flex-shrink: 0; width: 20px; height: 20px; transition: translate .3s cubic-bezier(.4, 0, .2, 1); }
.pbc-card__action:active { scale: .95; }
/* o anel de foco: a sombra, e um contorno transparente que aparece no modo de alto contraste */
.pbc-card__action:focus-visible {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: 0 0 0 3px rgba(255, 255, 255, .7), 0 10px 15px -3px rgba(0, 0, 0, .1), 0 4px 6px -4px rgba(0, 0, 0, .1);
}

/* o hover, só com mouse (no toque ele ficaria preso depois do toque) */
@media (hover: hover) {
  .pbc-card:hover { scale: 1.02; box-shadow: 0 8px 40px rgba(0, 0, 0, .3); }
  .pbc-card:hover .pbc-card__img { scale: 1.05; }
  .pbc-card:hover .pbc-card__shade { background: linear-gradient(to top, rgba(0, 0, 0, .6), rgba(0, 0, 0, 0)); }
  .pbc-card:hover .pbc-card__text { translate: 0 -2px; }
  .pbc-card:hover .pbc-card__title { font-size: 20px; }
  .pbc-card:hover .pbc-card__subtitle { color: #fff; }
  .pbc-card__action:hover {
    scale: 1.1;
    rotate: 12deg;
    background: #f3f4f6;
    color: #2563eb;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, .05), 0 20px 25px -5px rgba(0, 0, 0, .1), 0 8px 10px -6px rgba(0, 0, 0, .1);
  }
  .pbc-card__action:hover svg { translate: 2px 0; }
  .pbc-card__action:hover:active { scale: .95; }
}

@media (prefers-reduced-motion: reduce) {
  .pbc-card, .pbc-card * { transition-duration: .01ms !important; }
}
`
