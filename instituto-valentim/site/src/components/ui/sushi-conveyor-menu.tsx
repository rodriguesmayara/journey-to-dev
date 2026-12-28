"use client";

import * as React from "react";
import { createPortal } from "react-dom";

/*
 * Sushi Conveyor Menu — o cardápio numa esteira de sushi (kaiten) que gira na
 * página. Os pratos andam pela volta da esteira em perspectiva, o de trás menor;
 * passar o mouse num prato para a esteira e o levanta com o nome e o preço,
 * arrastar a gira (um puxão rápido continua girando) e o clique abre o prato num
 * diálogo, voando da esteira para o meio da tela. A cor do aro do prato é a faixa
 * de preço, como nos restaurantes de esteira.
 *
 * Mouse, toque, setas (←/→, Home e End), pausa e autoplay.
 */

export type DishTier = 1 | 2 | 3 | 4 | 5;

export interface ConveyorDish {
  id: string;
  /** Nome acessível, texto do selo e título do diálogo. */
  name: string;
  /** Uma ou duas frases para a legenda e o diálogo. */
  description?: string;
  /** O preço como texto ("R$ 12,90"), no selo, na legenda e no diálogo. */
  price: string;
  /** Faixa de preço de 1 a 5. Na esteira, o preço tem cor: a faixa é a cor do aro do prato. */
  tier?: DishTier;
  /** Foto do prato vista de cima, centralizada num quadrado com fundo transparente. */
  image: string;
  /** Fatos curtos, como as peças ou os alérgenos, em selos no diálogo. */
  details?: string[];
}

export interface SushiConveyorMenuLabels {
  add: string;
  close: string;
  previous: string;
  next: string;
  /** Nome acessível do botão de pausa. */
  pause?: string;
}

export interface SushiConveyorMenuProps extends Omit<React.ComponentProps<"section">, "ref"> {
  /** O <section> da esteira. No React 18 ele não chega (lá o ref não é prop). */
  ref?: React.Ref<HTMLElement>;
  items: ConveyorDish[];
  eyebrow?: string;
  heading?: string;
  /** Embaixo da esteira enquanto nenhum prato está levantado. */
  caption?: string;
  /** A chamada para ação embaixo da legenda. */
  action?: React.ReactNode;
  /** Velocidade de cruzeiro da esteira em px/s, medida na pista da frente. */
  speed?: number;
  /** Para a esteira (controlado). */
  paused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  /** Traz um prato depois do outro para a frente e o levanta, até a pessoa mexer. */
  autoplay?: boolean;
  /** Milissegundos entre um prato e outro no autoplay. */
  interval?: number;
  /** Índice do prato levantado (controlado). */
  active?: number | null;
  onActiveChange?: (index: number | null) => void;
  onOpenChange?: (index: number | null) => void;
  /** Chamado pelo botão de adicionar do diálogo. */
  onAdd?: (item: ConveyorDish) => void;
  /** O preço de cada faixa na legenda. Sem ele, sai dos pratos. */
  legend?: { [tier: number]: string };
  labels?: SushiConveyorMenuLabels;
  /** Claro (o padrão) ou escuro. */
  theme?: "light" | "dark";
  /** Elemento central opcional sobre a ilha do palco. */
  centerPiece?: React.ReactNode;
}

const SPACING = 1.35;
const CURVE = 0.95;
const BAND = 1.22;
const TILT = 0.8;
const SLAT = 0.34;
const LIFT_Y = -6;
const LIFT_SCALE = 0.08;
const BACK_SHADE = 0.15;
const CHIP_ROOM = 34;
const WIDE = 1024;
const HOLD = 1400;
const RUN = 0;
const SEEK = 1;
const DRAG = 2;
const DEFAULT_LABELS: SushiConveyorMenuLabels = { add: "Adicionar ao pedido", close: "Fechar", previous: "Prato anterior", next: "Próximo prato", pause: "Pausar a esteira" };

type Geo = {
  width: number; height: number; d: number; r: number; s: number; l: number; pitch: number; n: number;
  kb: number; cx: number; ym: number; a: number; b: number; band: number; slats: number; side: number; edgeTop: number;
};
type Point = { x: number; z: number; nx: number; nz: number; tx: number; tz: number };
type Sim = {
  offset: number; v: number; mode: number; target: number;
  lift: number[]; vlift: number[]; z: number[]; lane: string[];
  raf: number; last: number; visible: boolean; init: boolean; touched: boolean; l: number; center: number; published: string;
  px: number; py: number; inside: boolean; lock: boolean; lockX: number; lockY: number;
};

function makeSim(): Sim {
  return { offset: 0, v: 0, mode: RUN, target: 0, lift: [], vlift: [], z: [], lane: [], raf: 0, last: 0, visible: true, init: false, touched: false, l: 0, center: -1, published: "", px: 0, py: 0, inside: false, lock: false, lockX: 0, lockY: 0 };
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function tierOf(tier: number | undefined) {
  return clamp(Math.round(tier ?? 1), 1, 5);
}

/** A posição na volta da esteira. u é o comprimento do arco: a pista da frente anda da direita para a esquerda e a de trás, da esquerda para a direita. */
function along(g: Geo, u: number): Point {
  const { s, r } = g;
  let t = ((u % g.l) + g.l) % g.l;
  if (t < s) return { x: s / 2 - t, z: r, nx: 0, nz: 1, tx: -1, tz: 0 };
  t -= s;
  const arc = Math.PI * r;
  if (t < arc) {
    const f = t / r;
    const sin = Math.sin(f);
    const cos = Math.cos(f);
    return { x: -s / 2 - r * sin, z: r * cos, nx: -sin, nz: cos, tx: -cos, tz: -sin };
  }
  t -= arc;
  if (t < s) return { x: -s / 2 + t, z: -r, nx: 0, nz: -1, tx: 1, tz: 0 };
  t -= s;
  const f = Math.min(Math.PI, t / r);
  const sin = Math.sin(f);
  const cos = Math.cos(f);
  return { x: s / 2 + r * sin, z: -r * cos, nx: sin, nz: -cos, tx: cos, tz: sin };
}

/** Uma quase perspectiva: a pista de trás encolhe para kb e a profundidade é achatada por TILT. */
function project(g: Geo, x: number, z: number) {
  const k = g.a + g.b * z;
  return { x: g.cx + x * k, y: g.ym + TILT * (g.a * z + (g.b * z * z) / 2), k };
}

function makeGeo(width: number, n: number, d: number, kb: number): Geo {
  const l = Math.max(1, n) * SPACING * d;
  const r = Math.min(CURVE * d, l / (2 * Math.PI));
  const s = Math.max(0, (l - 2 * Math.PI * r) / 2);
  const g: Geo = { width, height: 0, d, r, s, l, pitch: l / Math.max(1, n), n: Math.max(1, n), kb, cx: width / 2, ym: 0, a: (1 + kb) / 2, b: (1 - kb) / (2 * r), band: BAND * d, slats: Math.max(10, Math.round(l / (SLAT * d))), side: Math.max(3, d * 0.07), edgeTop: 0 };
  let top = Infinity;
  let bottom = -Infinity;
  let edge = Infinity;
  for (let j = 0; j < 120; j++) {
    const p = along(g, (j / 120) * l);
    const rim = project(g, p.x + (p.nx * g.band) / 2, p.z + (p.nz * g.band) / 2);
    const plate = project(g, p.x, p.z);
    const half = (plate.k * d * TILT) / 2;
    edge = Math.min(edge, rim.y);
    top = Math.min(top, rim.y, plate.y + (LIFT_Y / 100) * half * 2 - half * (1 + LIFT_SCALE) - CHIP_ROOM);
    bottom = Math.max(bottom, rim.y + g.side + d * 0.06, plate.y + half + d * 0.08);
  }
  g.ym = Math.ceil(-top) + 2;
  g.height = Math.ceil(bottom - top) + 4;
  g.edgeTop = edge + g.ym;
  return g;
}

function halfSpan(g: Geo) {
  let span = 0;
  for (let j = 0; j < 120; j++) {
    const p = along(g, (j / 120) * g.l);
    const rim = project(g, p.x + (p.nx * g.band) / 2, p.z + (p.nz * g.band) / 2);
    const plate = project(g, p.x, p.z);
    span = Math.max(span, Math.abs(rim.x - g.cx) + 3, Math.abs(plate.x - g.cx) + (plate.k * g.d * (1 + LIFT_SCALE)) / 2);
  }
  return span;
}

function edgePath(g: Geo, offset: number) {
  let d = "";
  const steps = 168;
  for (let j = 0; j < steps; j++) {
    const p = along(g, (j / steps) * g.l);
    const q = project(g, p.x + p.nx * offset, p.z + p.nz * offset);
    d += `${j ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
  }
  return `${d}Z`;
}

/** As emendas em meia-lua das placas da esteira, refeitas a cada quadro para andarem com os pratos (e fazerem as curvas). */
function slatPath(g: Geo, offset: number, shift: number) {
  const half = g.band * 0.46;
  const pitch = g.l / g.slats;
  const bulge = pitch * 0.2;
  let d = "";
  for (let j = 0; j < g.slats; j++) {
    const p = along(g, offset + shift + j * pitch);
    const inner = project(g, p.x - p.nx * half, p.z - p.nz * half);
    const outer = project(g, p.x + p.nx * half, p.z + p.nz * half);
    const mid = project(g, p.x + p.tx * bulge, p.z + p.tz * bulge);
    d += `M${inner.x.toFixed(1)} ${inner.y.toFixed(1)}Q${(2 * mid.x - (inner.x + outer.x) / 2).toFixed(1)} ${(2 * mid.y - (inner.y + outer.y) / 2).toFixed(1)} ${outer.x.toFixed(1)} ${outer.y.toFixed(1)}`;
  }
  return d;
}

function pose(g: Geo, offset: number, i: number) {
  const p = along(g, offset - i * g.pitch);
  const q = project(g, p.x, p.z);
  return { x: q.x, y: q.y, k: q.k, depth: (p.z + g.r) / (2 * g.r) };
}

function centerOf(g: Geo, offset: number) {
  return ((Math.round((offset - g.s / 2) / g.pitch) % g.n) + g.n) % g.n;
}

function legendEntries(items: ConveyorDish[], legend: { [tier: number]: string } | undefined) {
  const out = [] as { tier: number; label: string }[];
  for (let tier = 1; tier <= 5; tier++) {
    const label = legend ? legend[tier] : items.find((item) => (item.tier ?? 1) === tier)?.price;
    if (label) out.push({ tier, label });
  }
  return out;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

/** A escala com que o elemento aparece na tela: 1, a não ser dentro de um transform (uma prévia encolhida, por exemplo). */
function screenScale(node: HTMLElement | null) {
  if (!node || !node.offsetWidth) return 1;
  return node.getBoundingClientRect().width / node.offsetWidth || 1;
}

export function SushiConveyorMenu({
  items,
  eyebrow,
  heading,
  caption,
  action,
  speed = 26,
  paused: pausedProp,
  onPausedChange,
  autoplay = false,
  interval = 3000,
  active: activeProp,
  onActiveChange,
  onOpenChange,
  onAdd,
  legend,
  labels = DEFAULT_LABELS,
  theme = "light",
  centerPiece,
  className,
  ref,
  ...rest
}: SushiConveyorMenuProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const count = items.length;
  const sectionRef = React.useRef(null as HTMLElement | null);
  const stageRef = React.useRef(null as HTMLDivElement | null);
  const beltRef = React.useRef(null as HTMLDivElement | null);
  const seamRef = React.useRef(null as SVGPathElement | null);
  const glintRef = React.useRef(null as SVGPathElement | null);
  const plates = React.useRef([] as (HTMLButtonElement | null)[]);
  const lifts = React.useRef([] as (HTMLSpanElement | null)[]);
  const shades = React.useRef([] as (HTMLSpanElement | null)[]);
  const shadows = React.useRef([] as (HTMLSpanElement | null)[]);
  const anchors = React.useRef([] as (HTMLSpanElement | null)[]);
  const sim = React.useRef(makeSim());
  const pointer = React.useRef({ id: -1, index: -1, x: 0, y: 0, moved: false, start: 0, lane: 1, lastX: 0, lastT: 0, v: 0, k: 1 });
  const pendingOpen = React.useRef(-1);
  const returnFocus = React.useRef(null as number | null);
  const autoActive = React.useRef(null as number | null);
  const autoLast = React.useRef(null as number | null);
  const [size, setSize] = React.useState({ section: 0, stage: 0 });
  const [innerActive, setInnerActive] = React.useState(null as number | null);
  const [innerPaused, setInnerPaused] = React.useState(false);
  const [openIndex, setOpenIndex] = React.useState(null as number | null);
  const [lifted, setLifted] = React.useState(null as number | null);
  const [reduced, setReduced] = React.useState(() => typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [playing, setPlaying] = React.useState(autoplay);
  // o autoplay ligado ou desligado por fora recomeça ou para o passeio
  const [autoplayProp, setAutoplayProp] = React.useState(autoplay);
  if (autoplay !== autoplayProp) { setAutoplayProp(autoplay); setPlaying(autoplay); }
  const [center, setCenter] = React.useState(0);
  const [failed, setFailed] = React.useState({} as { [id: string]: boolean });

  const requested = activeProp !== undefined ? activeProp : innerActive;
  const active = requested !== null && requested >= 0 && requested < count ? requested : null;
  const paused = pausedProp ?? innerPaused;
  const wide = size.section >= WIDE;
  const narrow = size.section > 0 && size.section < 480;
  const kb = narrow ? 0.65 : 0.68;

  const geo = React.useMemo(() => {
    if (!size.stage || count === 0) return null;
    const span = halfSpan(makeGeo(1000, count, 100, kb)) / 100;
    const cap = wide ? 150 : clamp(size.section * 0.25, 72, 150);
    const fit = (size.stage - 12) / (2 * span);
    return makeGeo(size.stage, count, Math.round(clamp(fit, 56, cap)), kb);
  }, [size.stage, size.section, count, kb, wide]);

  const live = React.useRef({
    geo: null as Geo | null, active: null as number | null, paused: false, reduced: false, open: false, count: 0, speed: 26,
    activeControlled: false, pausedControlled: false,
    onActiveChange: undefined as ((index: number | null) => void) | undefined,
    onPausedChange: undefined as ((value: boolean) => void) | undefined,
    onOpenChange: undefined as ((index: number | null) => void) | undefined,
    onAdd: undefined as ((item: ConveyorDish) => void) | undefined,
  });
  // O que o laço da animação e os eventos leem sem esperar um render. Vem antes dos outros efeitos, que leem daqui.
  React.useLayoutEffect(() => {
    live.current = {
      geo, active, paused, reduced, open: openIndex !== null, count, speed: Math.max(0, speed),
      activeControlled: activeProp !== undefined, pausedControlled: pausedProp !== undefined,
      onActiveChange, onPausedChange, onOpenChange, onAdd,
    };
  });

  const setSectionRef = React.useCallback((node: HTMLElement | null) => {
    sectionRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as { current: HTMLElement | null }).current = node;
  }, [ref]);

  const paintPlate = React.useCallback((i: number) => {
    const L = live.current;
    const g = L.geo;
    const s = sim.current;
    const button = plates.current[i];
    if (!g || !button) return;
    const q = pose(g, s.offset, i);
    const e = s.lift[i] ?? 0;
    button.style.transform = `translate3d(${(q.x - g.d / 2).toFixed(2)}px,${(q.y - (g.d * TILT) / 2).toFixed(2)}px,0) scale(${q.k.toFixed(4)})`;
    const z = i === L.active ? 2000 : 100 + Math.round(q.y);
    if (s.z[i] !== z) { s.z[i] = z; button.style.zIndex = String(z); }
    const lane = q.depth >= 0.5 ? "front" : "back";
    if (s.lane[i] !== lane) { s.lane[i] = lane; button.dataset.lane = lane; }
    const lift = lifts.current[i];
    if (lift) lift.style.transform = `translateY(${(LIFT_Y * e).toFixed(3)}%) scale(${(1 + LIFT_SCALE * e).toFixed(4)})`;
    const shade = shades.current[i];
    if (shade) shade.style.opacity = (BACK_SHADE * clamp(1 - q.depth, 0, 1) * (1 - 0.7 * clamp(e, 0, 1))).toFixed(3);
    const shadow = shadows.current[i];
    if (shadow) {
      shadow.style.transform = `translate3d(0,${(g.d * TILT * 0.05 * e).toFixed(2)}px,0) scale(${(1 + 0.14 * e).toFixed(3)})`;
      shadow.style.opacity = (1 - 0.5 * clamp(e, 0, 1)).toFixed(3);
    }
    const anchor = anchors.current[i];
    if (anchor) anchor.style.transform = `scale(${(1 / (q.k * (1 + LIFT_SCALE * e))).toFixed(4)})`;
  }, []);

  const paintBelt = React.useCallback(() => {
    const L = live.current;
    const g = L.geo;
    const s = sim.current;
    if (!g) return;
    seamRef.current?.setAttribute("d", slatPath(g, s.offset, 0));
    glintRef.current?.setAttribute("d", slatPath(g, s.offset, -Math.max(1.4, g.d * 0.024)));
    const v = (Math.abs(s.v) < 0.005 ? 0 : s.v).toFixed(2);
    if (v !== s.published) { s.published = v; beltRef.current?.style.setProperty("--scm-belt-v", v); }
    const c = centerOf(g, s.offset);
    if (c !== s.center) { s.center = c; setCenter(c); }
  }, []);

  const paintAll = React.useCallback(() => {
    for (let i = 0; i < live.current.count; i++) paintPlate(i);
    paintBelt();
  }, [paintPlate, paintBelt]);

  const hitTest = React.useCallback((px: number, py: number) => {
    const L = live.current;
    const g = L.geo;
    const s = sim.current;
    if (!g) return null;
    let best = null as number | null;
    let bestY = -Infinity;
    for (let i = 0; i < L.count; i++) {
      const q = pose(g, s.offset, i);
      const e = clamp(s.lift[i] ?? 0, 0, 1.2);
      const grow = (1 + LIFT_SCALE * e) * (i === L.active ? 1.1 : 1);
      const rx = (g.d * q.k * grow) / 2;
      const ry = (g.d * TILT * q.k * grow) / 2;
      const dx = (px - q.x) / rx;
      const dy = (py - (q.y + (LIFT_Y / 100) * g.d * TILT * q.k * e)) / ry;
      if (dx * dx + dy * dy > 1) continue;
      if (i === L.active) return i;
      if (q.y > bestY) { best = i; bestY = q.y; }
    }
    return best;
  }, []);

  const hoverRef = React.useRef((hit: number | null) => { void hit; });
  const tickRef = React.useRef((now: number) => { void now; });

  const tick = React.useCallback((now: number) => {
    const s = sim.current;
    const L = live.current;
    const g = L.geo;
    s.raf = 0;
    if (!g || !s.visible) { s.last = 0; return; }
    const dt = s.last ? clamp((now - s.last) / 1000, 0, 0.25) : 1 / 60;
    s.last = now;
    // Passos menores deixam as molas estáveis e a esteira no tempo real quando os quadros chegam atrasados.
    const steps = Math.max(1, Math.ceil(dt / 0.017));
    const h = dt / steps;
    const stopped = L.paused || L.active !== null || L.open;
    const cruise = L.reduced ? 0 : L.speed;
    for (let step = 0; step < steps; step++) {
      if (s.mode === SEEK) {
        const w = 5.6;
        s.v += (w * w * (s.target - s.offset) - 2 * w * s.v) * h;
        s.offset += s.v * h;
        if (Math.abs(s.target - s.offset) < 0.3 && Math.abs(s.v) < 4) { s.offset = s.target; s.v = 0; s.mode = RUN; }
      } else if (s.mode === RUN) {
        if (stopped) {
          s.v *= Math.exp(-7.2 * h);
          if (Math.abs(s.v) < 0.02) s.v = 0;
        } else {
          let e = s.v - cruise;
          if (Math.abs(e) > Math.max(6, cruise * 0.5)) e = Math.sign(e) * Math.max(0, Math.abs(e) * Math.exp(-2.4 * h) - 90 * h);
          else e *= Math.exp(-3.4 * h);
          s.v = cruise + (Math.abs(e) < 0.01 ? 0 : e);
        }
        s.offset += s.v * h;
      }
      for (let i = 0; i < L.count; i++) {
        const goal = i === L.active ? 1 : 0;
        if (L.reduced) { s.lift[i] = goal; s.vlift[i] = 0; continue; }
        const x = s.lift[i] ?? 0;
        const v = (s.vlift[i] ?? 0) + (330 * (goal - x) - 23 * (s.vlift[i] ?? 0)) * h;
        s.lift[i] = x + v * h;
        s.vlift[i] = v;
      }
    }
    let busy = s.mode !== RUN || s.v !== 0 || (!stopped && cruise > 0);
    for (let i = 0; i < L.count; i++) {
      const goal = i === L.active ? 1 : 0;
      if (Math.abs(goal - (s.lift[i] ?? 0)) < 0.002 && Math.abs(s.vlift[i] ?? 0) < 0.02) { s.lift[i] = goal; s.vlift[i] = 0; }
      else busy = true;
    }
    if (s.inside && !s.lock && s.mode === RUN && !L.open && pointer.current.id < 0 && Math.abs(s.v) > 0.3) {
      const hit = hitTest(s.px, s.py);
      if (hit !== null && hit !== L.active) hoverRef.current(hit);
    }
    paintAll();
    if (busy) s.raf = requestAnimationFrame(tickRef.current);
    else s.last = 0;
  }, [hitTest, paintAll]);
  React.useLayoutEffect(() => { tickRef.current = tick; }, [tick]);

  const kick = React.useCallback(() => {
    const s = sim.current;
    if (s.raf || !s.visible) return;
    s.last = 0;
    s.raf = requestAnimationFrame(tick);
  }, [tick]);

  const setActive = React.useCallback((next: number | null) => {
    const L = live.current;
    if (L.active === next) return;
    if (!L.activeControlled) { L.active = next; setInnerActive(next); }
    L.onActiveChange?.(next);
    kick();
  }, [kick]);

  const stop = React.useCallback(() => {
    setPlaying(false);
    const s = sim.current;
    s.touched = true;
    if (s.mode === SEEK) s.mode = RUN;
    const auto = autoActive.current;
    if (auto !== null) {
      autoActive.current = null;
      if (live.current.active === auto) setActive(null);
    }
  }, [setActive]);

  const seekTo = React.useCallback((index: number) => {
    const s = sim.current;
    const g = live.current.geo;
    if (!g) return;
    const base = g.s / 2 + index * g.pitch;
    s.target = base + Math.round((s.offset - base) / g.l) * g.l;
    if (live.current.reduced) { s.offset = s.target; s.v = 0; s.mode = RUN; paintAll(); return; }
    s.mode = SEEK;
    kick();
  }, [kick, paintAll]);

  const focusVisible = () => !!stageRef.current?.querySelector("[data-dish]:focus-visible");

  React.useLayoutEffect(() => {
    hoverRef.current = (hit: number | null) => {
      const current = live.current.active;
      if (hit === current) {
        // A pessoa assume o prato que o autoplay levantou: o autoplay para e o prato fica em cima.
        if (hit !== null && autoActive.current === hit) { autoActive.current = null; setPlaying(false); }
        return;
      }
      if (hit !== null) { stop(); setActive(hit); return; }
      if (current !== null && current !== autoActive.current && !focusVisible()) setActive(null);
    };
  });

  const open = React.useCallback((index: number) => {
    stop();
    setActive(index);
    const s = sim.current;
    s.v = 0;
    s.mode = RUN;
    live.current.open = true;
    paintBelt();
    setOpenIndex(index);
    live.current.onOpenChange?.(index);
  }, [stop, setActive, paintBelt]);

  const close = React.useCallback(() => {
    live.current.open = false;
    setOpenIndex(null);
    live.current.onOpenChange?.(null);
    kick();
  }, [kick]);

  const go = (index: number, focus: boolean) => {
    if (count === 0) return;
    const next = ((index % count) + count) % count;
    stop();
    if (focus) plates.current[next]?.focus({ preventScroll: true });
    setActive(next);
    seekTo(next);
  };

  const togglePause = () => {
    stop();
    const L = live.current;
    const next = !L.paused;
    if (!L.pausedControlled) { L.paused = next; setInnerPaused(next); }
    L.onPausedChange?.(next);
    if (!next && L.active !== null && !focusVisible() && !sim.current.inside) setActive(null);
    kick();
  };

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);


  const hasItems = count > 0;
  React.useLayoutEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const measure = () => {
      const next = { section: Math.round(section.clientWidth), stage: Math.round(stage.clientWidth) };
      setSize((old) => (old.section === next.section && old.stage === next.stage ? old : next));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [hasItems]);

  React.useLayoutEffect(() => {
    const s = sim.current;
    if (!geo) return;
    if (!s.init) {
      s.init = true;
      s.offset = geo.s / 2 - Math.min(live.current.speed * 1.62, geo.pitch * 0.45);
      s.v = live.current.reduced || live.current.paused ? 0 : live.current.speed;
    } else if (s.l > 0 && s.l !== geo.l) {
      const f = geo.l / s.l;
      s.offset *= f;
      s.target *= f;
    }
    if (live.current.reduced) {
      s.v = 0;
      if (s.mode !== DRAG) s.mode = RUN;
      if (!s.touched) s.offset = geo.s / 2;
    }
    s.l = geo.l;
    s.z = [];
    s.lane = [];
    paintAll();
    kick();
  }, [geo, items, reduced, paintAll, kick]);

  React.useEffect(() => { kick(); }, [active, paused, openIndex, reduced, speed, kick]);

  React.useEffect(() => {
    const node = sectionRef.current;
    const s = sim.current;
    let inView = true;
    const update = () => {
      const visible = inView && !document.hidden;
      if (visible === s.visible) return;
      s.visible = visible;
      if (visible) kick();
      else if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; s.last = 0; }
    };
    const observer = node && typeof IntersectionObserver === "function" ? new IntersectionObserver((entries) => { inView = entries.some((entry) => entry.isIntersecting); update(); }) : null;
    if (node && observer) observer.observe(node);
    document.addEventListener("visibilitychange", update);
    update();
    return () => { observer?.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [kick]);

  React.useEffect(() => () => { const s = sim.current; if (s.raf) cancelAnimationFrame(s.raf); s.raf = 0; s.last = 0; }, []);

  const geoReady = geo !== null;
  React.useEffect(() => {
    if (!playing || reduced || paused || openIndex !== null || count === 0 || !geoReady) return;
    let timer = 0;
    const show = () => {
      const g = live.current.geo;
      if (!g) return;
      const last = autoLast.current;
      const index = last === null ? centerOf(g, sim.current.offset + live.current.speed * 0.25) : (last + 1) % count;
      autoLast.current = index;
      autoActive.current = index;
      setActive(index);
      seekTo(index);
      timer = window.setTimeout(() => {
        if (autoActive.current === index) {
          autoActive.current = null;
          if (live.current.active === index) setActive(null);
        }
        timer = window.setTimeout(show, Math.max(300, interval - HOLD));
      }, HOLD);
    };
    timer = window.setTimeout(show, autoLast.current === null ? 1600 : Math.max(300, interval - HOLD));
    return () => window.clearTimeout(timer);
  }, [playing, reduced, paused, openIndex, count, interval, geoReady, setActive, seekTo]);

  React.useLayoutEffect(() => {
    if (openIndex !== null || lifted !== null || returnFocus.current === null) return;
    const index = returnFocus.current;
    returnFocus.current = null;
    plates.current[index]?.focus({ preventScroll: true });
  }, [openIndex, lifted]);

  // O ponteiro em px da esteira. Dentro de um transform (uma prévia encolhida) a tela e o layout não batem: a escala sai.
  const local = (event: React.PointerEvent) => {
    const stage = stageRef.current;
    const box = stage?.getBoundingClientRect();
    const k = screenScale(stage);
    return { x: (event.clientX - (box?.left ?? 0)) / k, y: (event.clientY - (box?.top ?? 0)) / k };
  };

  const onPointerDown = (event: React.PointerEvent) => {
    const g = live.current.geo;
    if (event.button !== 0 || !g) return;
    const at = local(event);
    const hit = hitTest(at.x, at.y);
    pendingOpen.current = -1;
    pointer.current = { id: event.pointerId, index: hit ?? -1, x: event.clientX, y: event.clientY, moved: false, start: sim.current.offset, lane: at.y >= g.ym ? 1 : -1, lastX: event.clientX, lastT: event.timeStamp, v: 0, k: screenScale(stageRef.current) };
  };

  const onPointerMove = (event: React.PointerEvent) => {
    const s = sim.current;
    const p = pointer.current;
    const stage = stageRef.current;
    const g = live.current.geo;
    if (!stage || !g) return;
    const at = local(event);
    if (event.pointerType === "mouse") { s.px = at.x; s.py = at.y; s.inside = true; }
    if (p.id === event.pointerId) {
      const dx = (event.clientX - p.x) / p.k;
      const now = event.timeStamp;
      if (!p.moved && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(event.clientY - p.y) / p.k) {
        p.moved = true;
        stop();
        setActive(null);
        s.mode = DRAG;
        try { stage.setPointerCapture(event.pointerId); } catch { /* um ponteiro que já saiu não captura: o arraste segue sem */ }
      }
      if (p.moved) {
        const v = (event.clientX - p.lastX) / p.k / Math.max(1, now - p.lastT);
        p.v = p.v * 0.6 + v * 0.4;
        p.lastX = event.clientX;
        p.lastT = now;
        const scale = p.lane > 0 ? 1 : 1 / g.kb;
        s.offset = p.start - p.lane * dx * scale;
        s.v = live.current.reduced ? 0 : -p.lane * p.v * 1000 * scale;
        kick();
      }
      return;
    }
    if (event.pointerType !== "mouse" || live.current.open) return;
    if (s.lock) {
      if (Math.hypot(at.x - s.lockX, at.y - s.lockY) < 4) return;
      s.lock = false;
    }
    hoverRef.current(hitTest(at.x, at.y));
  };

  const finishPointer = (event: React.PointerEvent, cancelled: boolean) => {
    const p = pointer.current;
    if (p.id !== event.pointerId) return;
    const s = sim.current;
    const stage = stageRef.current;
    if (stage?.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    pointer.current = { ...p, id: -1 };
    if (s.mode === DRAG) {
      s.mode = RUN;
      // Segurar parado antes de soltar gasta o impulso (uma constante de tempo de uns 70 ms).
      const carry = Math.exp(-Math.max(0, event.timeStamp - p.lastT) / 70);
      s.v = live.current.reduced ? 0 : clamp(s.v * carry, -1400, 1400);
      if (event.pointerType === "mouse") {
        const at = local(event);
        s.lock = true;
        s.lockX = at.x;
        s.lockY = at.y;
      }
      kick();
      return;
    }
    if (cancelled || p.moved) return;
    const touch = event.pointerType !== "mouse";
    if (p.index < 0) {
      if (touch && live.current.active !== null) { stop(); setActive(null); }
      return;
    }
    stop();
    if (touch && live.current.active !== p.index) setActive(p.index);
    else pendingOpen.current = p.index;
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key) || count === 0) return;
    event.preventDefault();
    const own = (event.target as HTMLElement).closest("[data-dish]")?.getAttribute("data-dish");
    const from = own != null ? Number(own) : (active ?? center);
    go(event.key === "Home" ? 0 : event.key === "End" ? count - 1 : from + (event.key === "ArrowRight" ? 1 : -1), true);
  };

  const openSource = React.useCallback(() => (openIndex === null ? null : lifts.current[openIndex]?.getBoundingClientRect() ?? null), [openIndex]);
  const onLift = React.useCallback((on: boolean) => setLifted(on ? openIndex : null), [openIndex]);
  const onDialogClose = React.useCallback(() => { returnFocus.current = openIndex; close(); }, [openIndex, close]);
  const onDialogAdd = React.useCallback(() => {
    const item = openIndex === null ? undefined : items[openIndex];
    if (item) live.current.onAdd?.(item);
  }, [openIndex, items]);
  const dialogHost = React.useCallback(() => stageRef.current?.closest("dialog") ?? document.body, []);

  const paths = React.useMemo(() => (geo ? { outer: edgePath(geo, geo.band / 2), inner: edgePath(geo, -geo.band / 2), island: edgePath(geo, -geo.band / 2 - geo.d * 0.035) } : null), [geo]);
  const current = active === null ? null : items[active] ?? null;
  const roving = active ?? center;
  const tiers = legendEntries(items, legend);
  const g = geo;

  const header = (eyebrow || heading || tiers.length > 0) && (
    <div className="scm-header">
      {eyebrow && <p className="scm-eyebrow">{eyebrow}</p>}
      {heading && <h2 className="scm-heading">{heading}</h2>}
      {tiers.length > 0 && (
        <ul aria-hidden="true" data-legend className="scm-legend">
          {tiers.map((entry) => (
            <li key={entry.tier}>
              <span className="scm-legend-ring" data-tier={entry.tier} />
              {entry.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const captionNode = (
    <div id={`${uid}-caption`} aria-live="polite" data-caption className="scm-caption">
      <p className="scm-caption-line" data-current={current ? "" : undefined}>
        {current ? <>{current.name} <span className="scm-caption-price">· {current.price}</span></> : caption}
      </p>
      {current?.description && <p className="scm-caption-text">{current.description}</p>}
    </div>
  );

  const controls = count > 1 && (
    <div className="scm-controls">
      <button type="button" data-control="previous" aria-label={labels.previous} onClick={() => go((live.current.active ?? sim.current.center) - 1, false)} className="scm-control">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5" /></svg>
      </button>
      <button type="button" data-control="pause" aria-label={labels.pause ?? DEFAULT_LABELS.pause} aria-pressed={paused} onClick={togglePause} className="scm-control">
        {paused
          ? <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="M5 3.4v9.2a.6.6 0 0 0 .9.5l7.4-4.6a.6.6 0 0 0 0-1L5.9 2.9a.6.6 0 0 0-.9.5Z" /></svg>
          : <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="3" width="2.6" height="10" rx="0.8" /><rect x="9.4" y="3" width="2.6" height="10" rx="0.8" /></svg>}
      </button>
      <button type="button" data-control="next" aria-label={labels.next} onClick={() => go((live.current.active ?? sim.current.center) + 1, false)} className="scm-control">
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3.5 10.5 8 6 12.5" /></svg>
      </button>
    </div>
  );

  const stage = count > 0 && (
    <div
      ref={stageRef}
      data-stage
      role="group"
      aria-label={heading ?? "Esteira de sushi"}
      aria-roledescription="esteira"
      className="scm-stage"
      style={{ height: g ? g.height : 260 }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={(event) => finishPointer(event, false)}
      onPointerCancel={(event) => finishPointer(event, true)}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        const s = sim.current;
        s.inside = false;
        s.lock = false;
        const current = live.current.active;
        if (pointer.current.id < 0 && !live.current.open && current !== null && current !== autoActive.current && !focusVisible()) setActive(null);
      }}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if ((next && stageRef.current?.contains(next)) || live.current.open || sim.current.inside) return;
        const current = live.current.active;
        if (current !== null && current !== autoActive.current) setActive(null);
      }}
      onKeyDown={onKeyDown}
    >
      {g && (
        <div aria-hidden="true" data-counter className="scm-counter" style={{ top: Math.max(0, g.edgeTop - g.d * 0.34), height: g.ym - Math.max(0, g.edgeTop - g.d * 0.34) }} />
      )}
      <div ref={beltRef} data-belt aria-hidden="true" className="scm-belt">
        {g && paths && (
          <svg width={g.width} height={g.height} viewBox={`0 0 ${g.width} ${g.height}`} focusable="false">
            <defs>
              <filter id={`${uid}-soft`} x="-10%" y="-30%" width="120%" height="160%">
                <feGaussianBlur stdDeviation={(g.d * 0.06).toFixed(1)} />
              </filter>
              <linearGradient id={`${uid}-island`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" style={{ stopColor: "var(--scm-island)" }} />
                <stop offset="1" style={{ stopColor: "var(--scm-island-low)" }} />
              </linearGradient>
            </defs>
            <path d={paths.outer} transform={`translate(0 ${(g.side + g.d * 0.07).toFixed(1)})`} fill="black" className="scm-belt-shadow" filter={`url(#${uid}-soft)`} />
            <path d={`${paths.outer}${paths.inner}`} fillRule="evenodd" transform={`translate(0 ${g.side.toFixed(1)})`} style={{ fill: "var(--scm-belt-side)" }} />
            <path d={`${paths.outer}${paths.inner}`} fillRule="evenodd" style={{ fill: "var(--scm-belt)" }} />
            <path ref={seamRef} fill="none" stroke="black" strokeOpacity={0.42} strokeWidth={Math.max(1, g.d * 0.013)} strokeLinecap="round" />
            <path ref={glintRef} fill="none" stroke="white" strokeOpacity={0.14} strokeWidth={Math.max(0.8, g.d * 0.009)} strokeLinecap="round" />
            <path d={paths.outer} fill="none" style={{ stroke: "var(--scm-rail)" }} strokeWidth={Math.max(2, g.d * 0.026)} />
            <path d={paths.outer} fill="none" stroke="white" strokeOpacity={0.55} strokeWidth={Math.max(0.8, g.d * 0.008)} transform="translate(0 -0.8)" />
            <path d={paths.inner} fill="none" style={{ stroke: "var(--scm-rail)" }} strokeWidth={Math.max(1.6, g.d * 0.02)} />
            <path d={paths.inner} fill="none" stroke="white" strokeOpacity={0.4} strokeWidth={Math.max(0.8, g.d * 0.008)} transform="translate(0 -0.7)" />
            <path d={paths.island} style={{ fill: "var(--scm-island-wall)" }} />
            <path d={paths.island} transform={`translate(0 ${(-g.side * 0.6).toFixed(1)})`} style={{ fill: `url(#${uid}-island)` }} />
            <path d={paths.island} transform={`translate(0 ${(-g.side * 0.6 - 0.6).toFixed(1)})`} fill="none" stroke="white" strokeOpacity={0.55} strokeWidth={Math.max(0.8, g.d * 0.008)} className="scm-island-edge" />
          </svg>
        )}
      </div>
      {g && centerPiece && (
        <div
          aria-hidden="true"
          className="scm-centerpiece"
          style={{
            left: g.cx,
            top: g.ym - g.side * 0.6,
            width: Math.round(g.d * 1.45),
            zIndex: 100 + Math.round(g.ym),
          }}
        >
          {centerPiece}
        </div>
      )}
      {g && items.map((item, i) => {
        const tier = tierOf(item.tier);
        const isActive = active === i;
        const broken = !!failed[item.id];
        const mask = `url("${item.image}") 0 0 / 100% 100% no-repeat`;
        return (
          <button
            key={item.id}
            ref={(node) => { plates.current[i] = node; }}
            type="button"
            data-dish={i}
            data-active={isActive || undefined}
            tabIndex={i === roving ? 0 : -1}
            aria-label={`${item.name}, ${item.price}`}
            aria-describedby={`${uid}-caption`}
            aria-haspopup="dialog"
            aria-current={isActive || undefined}
            className="scm-plate"
            style={{ width: g.d, height: g.d * TILT, visibility: lifted === i ? "hidden" : undefined }}
            onFocus={() => { if (pointer.current.id < 0) { stop(); setActive(i); } }}
            onClick={(event) => { const pending = pendingOpen.current; pendingOpen.current = -1; if (event.detail === 0 || pending === i) open(i); }}
          >
            <span aria-hidden="true" className="scm-plate-shadow">
              <span ref={(node) => { shadows.current[i] = node; }} style={{ filter: `blur(${Math.max(2, g.d * 0.045).toFixed(1)}px)` }} />
            </span>
            <span ref={(node) => { lifts.current[i] = node; }} data-lift className="scm-lift">
              <span aria-hidden="true" data-placeholder className="scm-placeholder" data-broken={broken || undefined}>
                <span />
              </span>
              {!broken && (
                <img
                  src={item.image}
                  alt=""
                  draggable={false}
                  onError={() => setFailed((old) => (old[item.id] ? old : { ...old, [item.id]: true }))}
                  className="scm-plate-img"
                />
              )}
              {!broken && <span ref={(node) => { shades.current[i] = node; }} aria-hidden="true" className="scm-shade" style={{ opacity: 0, WebkitMask: mask, mask }} />}
              <span aria-hidden="true" data-ring data-tier={tier} className="scm-ring" />
              <span ref={(node) => { anchors.current[i] = node; }} aria-hidden="true" className="scm-anchor">
                <span data-chip data-shown={(isActive && lifted !== i) || undefined} className="scm-chip">
                  <span className="scm-dot" data-tier={tier} />
                  {item.name}
                  <span className="scm-chip-price">{item.price}</span>
                </span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <section
      {...rest}
      ref={setSectionRef}
      data-slot="sushi-conveyor-menu"
      data-layout={wide ? "wide" : "stack"}
      data-narrow={narrow || undefined}
      data-active={active ?? ""}
      data-open={openIndex ?? ""}
      data-paused={paused || undefined}
      data-center={center}
      data-scm-theme={theme}
      className={`scm-root ${className ?? ""}`}
    >
      <SushiConveyorStyles />
      <div aria-hidden="true" className="scm-glow" />
      {wide ? (
        <div className="scm-wide">
          <div className="scm-side">
            {header}
            {captionNode}
            {action}
          </div>
          <div className="scm-main">
            {stage}
            {controls}
          </div>
        </div>
      ) : (
        <div className="scm-stack">
          {header}
          <div className="scm-main">{stage}</div>
          {controls}
          {captionNode}
          {action && <div className="scm-action">{action}</div>}
        </div>
      )}
      {openIndex !== null && items[openIndex] && (
        <DishDialog
          uid={uid}
          item={items[openIndex]}
          index={openIndex}
          total={count}
          labels={labels}
          reduced={reduced}
          theme={theme}
          broken={!!failed[items[openIndex].id]}
          host={dialogHost}
          source={openSource}
          onLift={onLift}
          onAdd={onDialogAdd}
          onClose={onDialogClose}
        />
      )}
    </section>
  );
}

function DishDialog({ uid, item, index, total, labels, reduced, theme, broken, host, source, onLift, onAdd, onClose }: {
  uid: string;
  item: ConveyorDish;
  index: number;
  total: number;
  labels: SushiConveyorMenuLabels;
  reduced: boolean;
  theme: "light" | "dark";
  broken: boolean;
  /** Onde o diálogo entra: o <dialog> em volta da esteira, se houver (fora dele, um diálogo modal deixa tudo inerte), senão o body. */
  host: () => HTMLElement;
  source: () => DOMRect | null;
  onLift: (lifted: boolean) => void;
  onAdd: () => void;
  onClose: () => void;
}) {
  const dialogRef = React.useRef(null as HTMLDivElement | null);
  const figureRef = React.useRef(null as HTMLDivElement | null);
  const closeRef = React.useRef(null as HTMLButtonElement | null);
  const timer = React.useRef(0);
  const closing = React.useRef(false);
  const [container] = React.useState(host);
  const [shown, setShown] = React.useState(false);
  const [added, setAdded] = React.useState(false);
  const titleId = `${uid}-dish-title`;
  const tier = tierOf(item.tier);

  React.useLayoutEffect(() => {
    const figure = figureRef.current;
    const from = source();
    closeRef.current?.focus({ preventScroll: true });
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    onLift(true);
    let animation = null as Animation | null;
    if (figure && from && !reduced && from.width > 0) {
      const to = figure.getBoundingClientRect();
      const sx = from.width / to.width;
      const sy = from.height / to.height;
      const dx = from.left + from.width / 2 - (to.left + to.width / 2);
      const dy = from.top + from.height / 2 - (to.top + to.height / 2);
      const rise = Math.min(120, Math.abs(dy) * 0.3 + 40);
      animation = figure.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
        { transform: `translate(${dx * 0.42}px, ${dy * 0.42 - rise}px) scale(${((sx + 1) / 2) * 1.05}, ${((sy + 1) / 2) * 1.05}) rotate(${dx > 0 ? -6 : 6}deg)`, offset: 0.5 },
        { transform: "none" },
      ], { duration: 680, easing: "cubic-bezier(.22,.85,.3,1)" });
    }
    const raf = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(raf);
      animation?.cancel();
      window.clearTimeout(timer.current);
      document.body.style.overflow = overflow;
      onLift(false);
    };
  }, [source, reduced, onLift]);

  const dismiss = React.useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setShown(false);
    const figure = figureRef.current;
    const to = source();
    if (!figure || !to || reduced || to.width === 0) { onClose(); return; }
    const from = figure.getBoundingClientRect();
    const sx = to.width / from.width;
    const sy = to.height / from.height;
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    const animation = figure.animate([
      { transform: "none" },
      { transform: `translate(${dx * 0.58}px, ${dy * 0.58 - 36}px) scale(${(sx + 1) / 2}, ${(sy + 1) / 2})`, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
    ], { duration: 540, easing: "cubic-bezier(.45,0,.55,1)", fill: "forwards" });
    animation.onfinish = () => onClose();
  }, [source, reduced, onClose]);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog || dialog.contains(event.target as Node)) return;
      if (event.key === "Escape") { event.preventDefault(); dismiss(); }
      else if (event.key === "Tab") {
        const first = dialog.querySelector("button");
        if (first) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [dismiss]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") { event.preventDefault(); dismiss(); return; }
    if (event.key !== "Tab") return;
    const controls = [...(dialogRef.current?.querySelectorAll("button") ?? [])].filter((node) => !node.disabled);
    const first = controls[0];
    const last = controls.at(-1);
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  };

  const add = () => {
    if (added || closing.current) return;
    onAdd();
    setAdded(true);
    timer.current = window.setTimeout(dismiss, reduced ? 0 : 450);
  };

  return createPortal(
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} data-dish-dialog data-scm-theme={theme} data-shown={shown || undefined} className="scm-dialog" onKeyDown={onKeyDown}>
      <div aria-hidden="true" className="scm-dialog-backdrop" onClick={dismiss} />
      <div className="scm-dialog-panel">
        <div aria-hidden="true" className="scm-dialog-card" />
        <button ref={closeRef} type="button" onClick={dismiss} className="scm-dialog-close">
          {labels.close}
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
        </button>
        <div ref={figureRef} data-dish-figure className="scm-figure">
          <span aria-hidden="true" className="scm-figure-shadow" />
          {broken ? (
            <span aria-hidden="true" className="scm-figure-broken"><span /></span>
          ) : (
            <img src={item.image} alt={item.name} draggable={false} className="scm-figure-img" />
          )}
          <span aria-hidden="true" className="scm-figure-ring" data-tier={tier} />
        </div>
        <div className="scm-info">
          <p className="scm-info-count">
            <span aria-hidden="true" className="scm-dot" data-tier={tier} />
            {pad(index + 1)} / {pad(total)}
          </p>
          <h3 id={titleId} className="scm-info-title">{item.name}</h3>
          {item.description && <p className="scm-info-text">{item.description}</p>}
          {item.details && item.details.length > 0 && (
            <ul className="scm-info-details">
              {item.details.map((detail) => <li key={detail}>{detail}</li>)}
            </ul>
          )}
          <div className="scm-info-buy">
            <p className="scm-info-price">{item.price}</p>
            <button type="button" data-add onClick={add} className="scm-cta">
              {added
                ? <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>
                : <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M8 3.5v9M3.5 8h9" /></svg>}
              {labels.add}
            </button>
          </div>
        </div>
      </div>
    </div>,
    container,
  );
}

// O React 19 sobe uma <style> com href e precedence para o <head>, uma vez só para todas as esteiras. O React 18 não
// conhece isso: lá ela vai dentro da esteira, escondida e com o CSS cru, porque como filho de texto o SSR do 18 escaparia
// as aspas e quebraria os seletores.
const HOISTS_STYLES = Number(React.version.split(".")[0]) >= 19;

function SushiConveyorStyles() {
  if (HOISTS_STYLES) {
    const hoist = { href: "sushi-conveyor-menu", precedence: "default" } as React.StyleHTMLAttributes<HTMLStyleElement>;
    return <style {...hoist}>{SCM_CSS}</style>;
  }
  return <style hidden dangerouslySetInnerHTML={{ __html: SCM_CSS }} />;
}

const SCM_CSS = `
/* o que o projeto pode trocar com uma classe (posição, margem, fundo): na camada base, que vem antes das classes de
   componente e dos utilitários (Tailwind v4, Panda, Chakra) e perde para o CSS fora de camada (Tailwind v3, CSS Modules,
   CSS comum) */
@layer base {
  .scm-root { position: relative; width: 100%; margin: 0; background: var(--scm-bg); }
}

/* as cores: claro de fábrica, escuro com theme="dark". O diálogo aberto sai da esteira (ele vai para o body ou para o
   <dialog> em volta), então leva as mesmas variáveis; um elemento seu com data-scm-theme também as recebe. As faixas de
   preço são as cores 1 a 5 dos gráficos do shadcn */
[data-scm-theme] {
  --scm-bg: #ffffff;
  --scm-fg: #0a0a0a;
  --scm-muted: #737373;
  --scm-muted-bg: #f5f5f5;
  --scm-card: #ffffff;
  --scm-card-fg: #0a0a0a;
  --scm-border: #e5e5e5;
  --scm-ring: #a1a1a1;
  --scm-tier-1: oklch(0.646 0.222 41.116);
  --scm-tier-2: oklch(0.6 0.118 184.704);
  --scm-tier-3: oklch(0.398 0.07 227.392);
  --scm-tier-4: oklch(0.828 0.189 84.429);
  --scm-tier-5: oklch(0.769 0.188 70.08);
  --scm-belt: color-mix(in oklab, var(--scm-fg) 78%, var(--scm-bg));
  --scm-belt-side: color-mix(in oklab, var(--scm-fg) 92%, var(--scm-bg));
  --scm-rail: color-mix(in oklab, var(--scm-muted) 45%, white);
  --scm-island: color-mix(in oklab, var(--scm-muted) 16%, var(--scm-bg));
  --scm-island-low: color-mix(in oklab, var(--scm-muted) 27%, var(--scm-bg));
  --scm-island-wall: color-mix(in oklab, var(--scm-muted) 42%, var(--scm-bg));
  --scm-belt-shadow: 0.18;
  --scm-plate-shadow: 0.5;
  --scm-figure-shadow: 0.25;
  --scm-island-edge: 1;
}
[data-scm-theme="dark"] {
  --scm-bg: #0a0a0a;
  --scm-fg: #fafafa;
  --scm-muted: #a1a1a1;
  --scm-muted-bg: #262626;
  --scm-card: #171717;
  --scm-card-fg: #fafafa;
  --scm-border: rgba(255, 255, 255, 0.1);
  --scm-ring: #737373;
  --scm-tier-1: oklch(0.488 0.243 264.376);
  --scm-tier-2: oklch(0.696 0.17 162.48);
  --scm-tier-3: oklch(0.769 0.188 70.08);
  --scm-tier-4: oklch(0.627 0.265 303.9);
  --scm-tier-5: oklch(0.645 0.246 16.439);
  --scm-belt: color-mix(in oklab, var(--scm-fg) 16%, var(--scm-bg));
  --scm-belt-side: color-mix(in oklab, var(--scm-fg) 7%, var(--scm-bg));
  --scm-rail: color-mix(in oklab, var(--scm-muted) 72%, var(--scm-bg));
  --scm-island: color-mix(in oklab, var(--scm-fg) 13%, var(--scm-bg));
  --scm-island-low: color-mix(in oklab, var(--scm-fg) 8%, var(--scm-bg));
  --scm-island-wall: color-mix(in oklab, var(--scm-fg) 5%, var(--scm-bg));
  --scm-belt-shadow: 0.6;
  --scm-plate-shadow: 0.9;
  --scm-figure-shadow: 0.7;
  --scm-island-edge: 0.4;
}
:is(.scm-root, .scm-dialog) [data-tier="1"] { --scm-tier: var(--scm-tier-1); }
:is(.scm-root, .scm-dialog) [data-tier="2"] { --scm-tier: var(--scm-tier-2); }
:is(.scm-root, .scm-dialog) [data-tier="3"] { --scm-tier: var(--scm-tier-3); }
:is(.scm-root, .scm-dialog) [data-tier="4"] { --scm-tier: var(--scm-tier-4); }
:is(.scm-root, .scm-dialog) [data-tier="5"] { --scm-tier: var(--scm-tier-5); }

/* nada de texto herdado da página: a esteira fica igual em qualquer projeto */
.scm-root, .scm-dialog {
  box-sizing: border-box;
  color: var(--scm-fg);
  font-family: ui-sans-serif, system-ui, -apple-system, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  font-size: 16px;
  font-style: normal;
  font-weight: 400;
  letter-spacing: normal;
  line-height: 1.5;
  text-align: left;
  text-transform: none;
  text-shadow: none;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.scm-root *, .scm-root *::before, .scm-root *::after,
.scm-dialog *, .scm-dialog *::before, .scm-dialog *::after { box-sizing: border-box; }
/* os resets valem zero de especificidade (:where), para as classes daqui e as do projeto vencerem */
:where(.scm-root, .scm-dialog) :where(p, h2, h3, ul) { margin: 0; }
:where(.scm-root, .scm-dialog) :where(ul) { padding: 0; list-style: none; }
:where(.scm-root, .scm-dialog) :where(button) {
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-transform: none;
  -webkit-tap-highlight-color: transparent;
}
:where(.scm-root, .scm-dialog) :where(svg) { display: block; flex: none; }

/* o arranjo sai da largura da própria esteira, não da tela */
.scm-root { isolation: isolate; overflow: hidden; container-type: inline-size; }
.scm-glow {
  position: absolute;
  inset: 0;
  z-index: -10;
  pointer-events: none;
  background: radial-gradient(64% 52% at 50% 56%, color-mix(in oklab, var(--scm-fg) 5%, transparent), transparent 72%);
}
.scm-wide {
  display: grid;
  grid-template-columns: minmax(0, 384px) minmax(0, 1fr);
  align-items: center;
  gap: 48px;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 56px 40px;
}
.scm-side { display: flex; flex-direction: column; align-items: flex-start; gap: 24px; }
.scm-stack { display: flex; flex-direction: column; align-items: center; width: 100%; padding: 24px 16px; }
.scm-main { width: 100%; min-width: 0; }
.scm-stack > .scm-main { margin-top: 8px; }
.scm-action { display: flex; justify-content: center; margin-top: 12px; }

.scm-header { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 0 8px; text-align: center; }
.scm-root[data-layout="wide"] .scm-header { align-items: flex-start; gap: 16px; padding: 0; text-align: left; }
.scm-eyebrow { font-size: 11px; line-height: 16px; font-weight: 500; letter-spacing: 0.28em; text-transform: uppercase; color: var(--scm-muted); }
.scm-heading { font-size: 24px; line-height: 32px; font-weight: 500; letter-spacing: -0.025em; text-wrap: balance; }
@container (min-width: 768px) { .scm-heading { font-size: 30px; line-height: 36px; } }
.scm-root[data-layout="wide"] .scm-heading { font-size: 36px; line-height: 1.1; }
@container (min-width: 1280px) { .scm-root[data-layout="wide"] .scm-heading { font-size: 44px; } }
.scm-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 6px 14px;
  margin-top: 4px;
  font-size: 11px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
  color: var(--scm-muted);
}
.scm-root[data-layout="wide"] .scm-legend { justify-content: flex-start; }
.scm-root[data-narrow] .scm-legend { max-width: 240px; }
.scm-legend li { display: inline-flex; align-items: center; gap: 6px; }
.scm-legend-ring { width: 10px; height: 10px; border: 2px solid var(--scm-tier); border-radius: 9999px; }

.scm-caption { width: 100%; max-width: 448px; min-height: 44px; margin: 8px auto 0; padding: 0 8px; text-align: center; }
.scm-root[data-narrow] .scm-caption { min-height: 60px; }
.scm-root[data-layout="wide"] .scm-caption { max-width: none; min-height: 52px; margin: 0; padding: 0; text-align: left; }
.scm-caption-line { font-size: 14px; line-height: 20px; color: var(--scm-muted); }
.scm-caption-line[data-current] { font-weight: 500; color: var(--scm-fg); }
.scm-caption-price { font-weight: 400; font-variant-numeric: tabular-nums; color: var(--scm-muted); }
.scm-caption-text { margin-top: 2px; font-size: 13px; line-height: 1.375; color: var(--scm-muted); }

.scm-controls { position: relative; z-index: 10; display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 4px; }
.scm-control {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--scm-border);
  border-radius: 9999px;
  background: var(--scm-card);
  color: var(--scm-muted);
  box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
  cursor: pointer;
  outline: none;
  transition: color 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}
.scm-control:hover { color: var(--scm-fg); }
.scm-control:focus-visible { box-shadow: 0 0 0 2px var(--scm-ring); }
.scm-control svg { width: 14px; height: 14px; }

/* a esteira: o arraste é de lado, a rolagem da página para cima e para baixo continua */
.scm-stage { position: relative; width: 100%; overflow-x: clip; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
.scm-counter {
  position: absolute;
  left: 0;
  right: 0;
  pointer-events: none;
  background: linear-gradient(to bottom, color-mix(in oklab, var(--scm-fg) 9%, transparent) 0 1px, transparent 1px, color-mix(in oklab, var(--scm-fg) 5%, transparent) 40%, transparent);
  -webkit-mask-image: linear-gradient(to right, transparent, black 18%, black 82%, transparent);
  mask-image: linear-gradient(to right, transparent, black 18%, black 82%, transparent);
}
.scm-belt { position: absolute; inset: 0; pointer-events: none; }
.scm-belt svg { position: absolute; left: 0; top: 0; overflow: visible; }
.scm-belt-shadow { opacity: var(--scm-belt-shadow); }
.scm-island-edge { opacity: var(--scm-island-edge); }

.scm-plate { position: absolute; left: 0; top: 0; border-radius: 50%; cursor: pointer; outline: none; }
.scm-plate:focus-visible { outline: 2px solid var(--scm-ring); outline-offset: 4px; }
.scm-plate > span, .scm-lift > span, .scm-plate-img { position: absolute; pointer-events: none; }
.scm-plate-shadow { inset: 0; opacity: var(--scm-plate-shadow); }
.scm-plate-shadow > span { position: absolute; left: 5%; right: 5%; top: 16%; bottom: -9%; border-radius: 50%; background: #000; }
.scm-lift { inset: 0; }
.scm-placeholder { inset: 6%; border: 1px solid var(--scm-border); border-radius: 50%; background: var(--scm-card); }
.scm-placeholder[data-broken] { inset: 3%; box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1); }
.scm-placeholder > span { position: absolute; inset: 30%; border-radius: 50%; background: color-mix(in oklab, var(--scm-muted) 20%, transparent); }
.scm-plate-img { inset: 0; display: block; width: 100%; height: 100%; max-width: none; object-fit: fill; user-select: none; -webkit-user-select: none; }
.scm-shade { inset: 0; background: #000; }
.scm-ring { inset: -2%; border: 2px solid var(--scm-tier); border-radius: 50%; }
.scm-anchor { left: 50%; top: 0; width: 0; height: 0; }
.scm-chip {
  position: absolute;
  bottom: 7px;
  left: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px 4px 8px;
  border: 1px solid var(--scm-border);
  border-radius: 9999px;
  background: var(--scm-card);
  color: var(--scm-card-fg);
  box-shadow: 0 6px 16px -6px color-mix(in oklab, var(--scm-fg) 40%, transparent);
  font-size: 11px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  opacity: 0;
  translate: -50% 4px;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), translate 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.scm-chip[data-shown] { opacity: 1; translate: -50% 0; }
.scm-dot { width: 6px; height: 6px; flex: none; border-radius: 9999px; background: var(--scm-tier); }
.scm-chip-price { font-variant-numeric: tabular-nums; color: var(--scm-muted); }

/* o diálogo do prato */
.scm-dialog {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
  padding: 16px;
}
.scm-dialog-backdrop {
  position: absolute;
  inset: 0;
  background: color-mix(in oklab, var(--scm-bg) 80%, transparent);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  opacity: 0;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.scm-dialog-panel { position: relative; display: grid; align-items: center; gap: 24px; width: 100%; max-width: 832px; padding: 20px; }
.scm-dialog-card {
  position: absolute;
  inset: 0;
  border: 1px solid var(--scm-border);
  border-radius: 32px;
  background: var(--scm-card);
  box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25);
  opacity: 0;
  scale: 0.97;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), scale 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.scm-dialog-close {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 10;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 9999px;
  color: var(--scm-muted);
  font-size: 12px;
  line-height: 16px;
  font-weight: 500;
  cursor: pointer;
  outline: none;
  opacity: 0;
  transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), color 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.scm-dialog-close:hover { color: var(--scm-fg); }
.scm-dialog-close:focus-visible { box-shadow: 0 0 0 2px var(--scm-ring); }
.scm-dialog-close svg { width: 14px; height: 14px; }
.scm-dialog[data-shown] :is(.scm-dialog-backdrop, .scm-dialog-card, .scm-dialog-close) { opacity: 1; scale: 1; }

.scm-figure { position: relative; width: 100%; max-width: min(42vh, 352px); aspect-ratio: 1; margin: 0 auto; }
.scm-figure > * { position: absolute; }
.scm-figure-shadow { left: 8%; right: 8%; top: 14%; bottom: -4%; border-radius: 9999px; background: #000; opacity: var(--scm-figure-shadow); filter: blur(40px); }
.scm-figure-broken { inset: 3%; border: 1px solid var(--scm-border); border-radius: 9999px; background: var(--scm-muted-bg); }
.scm-figure-broken > span { position: absolute; inset: 30%; border-radius: 9999px; background: color-mix(in oklab, var(--scm-muted) 25%, transparent); }
.scm-figure-img { position: relative; display: block; width: 100%; height: 100%; max-width: none; object-fit: contain; user-select: none; -webkit-user-select: none; }
.scm-figure-ring { inset: -1.5%; border: 3px solid var(--scm-tier); border-radius: 9999px; }

.scm-info {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  text-align: center;
  opacity: 0;
  translate: 0 8px;
  transition: opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.15s, translate 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.15s;
}
.scm-dialog[data-shown] .scm-info { opacity: 1; translate: 0 0; }
.scm-info-count {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: 11px;
  line-height: 16px;
  letter-spacing: 0.2em;
  color: var(--scm-muted);
}
.scm-info-count .scm-dot { width: 8px; height: 8px; }
.scm-info-title { font-size: 24px; line-height: 32px; font-weight: 500; letter-spacing: -0.025em; }
.scm-info-text { font-size: 14px; line-height: 1.625; color: var(--scm-muted); }
.scm-info-details { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.scm-info-details li { padding: 4px 12px; border: 1px solid var(--scm-border); border-radius: 9999px; font-size: 12px; line-height: 16px; color: var(--scm-muted); }
.scm-info-buy { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; margin-top: 8px; }
.scm-info-price { font-size: 24px; line-height: 32px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -0.025em; }

/* o botão cheio do diálogo; serve também para a chamada para ação da esteira (className="scm-cta") */
.scm-cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 9999px;
  background: var(--scm-fg);
  color: var(--scm-bg);
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
  cursor: pointer;
  outline: none;
  transition: translate 0.15s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1);
}
.scm-cta:hover { translate: 0 -1px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1); }
.scm-cta:focus-visible { box-shadow: 0 0 0 2px var(--scm-bg), 0 0 0 4px var(--scm-ring); }
.scm-cta svg { width: 16px; height: 16px; }

@media (min-width: 640px) {
  .scm-dialog { padding: 32px; }
  .scm-dialog-panel { grid-template-columns: minmax(0, 1fr) minmax(0, 304px); gap: 40px; padding: 32px; }
  .scm-info { text-align: left; }
  .scm-info-count, .scm-info-details, .scm-info-buy { justify-content: flex-start; }
  .scm-info-title { font-size: 30px; line-height: 36px; }
}

@media (prefers-reduced-motion: reduce) {
  .scm-control, .scm-chip, .scm-dialog-backdrop, .scm-dialog-card, .scm-dialog-close, .scm-info, .scm-cta { transition: none; }
}
`;

export default SushiConveyorMenu;
