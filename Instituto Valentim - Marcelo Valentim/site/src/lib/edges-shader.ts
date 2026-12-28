export type EdgesColors = {
  anil?: [number, number, number];
  coral?: [number, number, number];
  gelo?: [number, number, number];
};

const VERTEX_SHADER = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_hover;
uniform vec3 u_anil;
uniform vec3 u_coral;
uniform vec3 u_gelo;
out vec4 o;

const float THICK = 0.36;  // até onde a luz avança no trecho mais forte, em frações do lado menor
const float BAND = 0.4;    // largura da rampa: luz rasa fica na cor de fora, funda chega à mais clara
const float SOFT = 0.5;    // transição entre as cores (0 = degrau, 1 = gradiente)
const float GRAIN = 0.32;  // quanto o grão espalha os pixels entre as faixas

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float noise3(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v / 0.875;
}
float grain(vec2 p) {
  uvec2 q = uvec2(ivec2(p) + 4096);
  uint h = (q.x * 1597334677u) ^ (q.y * 3812015801u);
  h = (h ^ (h >> 16u)) * 0x45d9f3bu;
  h ^= h >> 16u;
  return float(h) / 4294967295.0;
}

void main() {
  float m = min(u_res.x, u_res.y);
  vec2 size = u_res / m;
  vec2 p = gl_FragCoord.xy / m;
  float t = u_time * 0.06;

  // distância até a borda mais próxima, cantos arredondados por um mínimo suave; a luz avança menos
  // nas bordas que encostam no texto: em cima e embaixo no desktop, nas laterais no celular
  float asp = size.x / size.y;
  vec2 d2 = min(p, size - p) * vec2(mix(1.0, 1.7, smoothstep(0.95, 0.6, asp)), mix(1.0, 1.6, smoothstep(1.1, 1.9, asp)));
  float k = 0.08;
  float h = clamp(0.5 + 0.5 * (d2.y - d2.x) / k, 0.0, 1.0);
  float edge = mix(d2.y, d2.x, h) - k * h * (1.0 - h);

  // espessura fluida: trechos da borda apagam de vez, em outros a luz avança
  vec2 q = p * 1.3;
  vec2 w = vec2(noise3(q + vec2(0.0, t)), noise3(q + vec2(5.2, -t * 0.8)));
  float n = noise3(q + 1.8 * w + vec2(t * 0.7, -t * 0.4));
  float thick = THICK * smoothstep(0.3, 0.85, n);

  // ponteiro perto da borda: a luz estica até ele
  vec2 md = p - u_mouse * size;
  thick += 0.3 * u_hover * exp(-dot(md, md) * 6.0);

  float shape0 = clamp((thick - edge) / BAND, 0.0, 1.0);
  float shape = shape0 + GRAIN * (grain(gl_FragCoord.xy) - 0.5);

  // rampa de 4 cores sobre o fundo
  float s = clamp(shape - 0.125, 0.0, 1.0);
  float alpha = smoothstep(0.0, SOFT, clamp(s * 4.0, 0.0, 1.0));
  float x = s * 3.0;
  float lo = 0.5 - 0.5 * SOFT, hi = 0.5 + 0.5 * SOFT;
  vec3 col = u_anil;
  col = mix(col, u_coral, smoothstep(lo, hi, clamp(x, 0.0, 1.0)));
  col = mix(col, u_gelo, smoothstep(lo, hi, clamp(x - 1.0, 0.0, 1.0)));
  col = mix(col, u_anil, smoothstep(lo, hi, clamp(x - 2.0, 0.0, 1.0)));
  // o escuro fica escuro: o grão não leva pontos claros para longe da luz
  col *= alpha * smoothstep(0.0, 0.3, shape0);
  o = vec4(col, 1.0);
}`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function mountEdges(
  el: HTMLElement,
  colors: EdgesColors = {}
): () => void {
  const canvas = document.createElement("canvas");
  canvas.style.position = "absolute";
  canvas.style.inset = "0";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.zIndex = "-1";
  canvas.style.pointerEvents = "none";
  el.prepend(canvas);

  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) {
    el.classList.add("no-gl");
    el.style.background = "#000";
    canvas.remove();
    return () => {};
  }

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    el.classList.add("no-gl");
    canvas.remove();
    return () => {};
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    canvas.remove();
    return () => {};
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    canvas.remove();
    return () => {};
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.useProgram(program);

  const uRes = gl.getUniformLocation(program, "u_res");
  const uTime = gl.getUniformLocation(program, "u_time");
  const uMouse = gl.getUniformLocation(program, "u_mouse");
  const uHover = gl.getUniformLocation(program, "u_hover");
  const uAnil = gl.getUniformLocation(program, "u_anil");
  const uCoral = gl.getUniformLocation(program, "u_coral");
  const uGelo = gl.getUniformLocation(program, "u_gelo");

  const anil = colors.anil ?? [1.0, 0.353, 0.122]; // #ff5a1f brasa
  const coral = colors.coral ?? [1.0, 0.702, 0.278]; // #ffb347 âmbar
  const gelo = colors.gelo ?? [1.0, 0.945, 0.839]; // #fff1d6 creme

  gl.uniform3fv(uAnil, anil);
  gl.uniform3fv(uCoral, coral);
  gl.uniform3fv(uGelo, gelo);

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let targetMouseX = 0.5;
  let targetMouseY = 0.5;
  let mouseX = 0.5;
  let mouseY = 0.5;
  let targetHover = 0;
  let hover = 0;

  let width = 1;
  let height = 1;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.round(el.clientWidth * dpr));
    height = Math.max(1, Math.round(el.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  };

  const draw = (timeSec: number) => {
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.uniform2f(uRes, width, height);
    gl.uniform1f(uTime, timeSec);
    gl.uniform2f(uMouse, mouseX, mouseY);
    gl.uniform1f(uHover, hover);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    targetMouseX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    targetMouseY = Math.min(
      1,
      Math.max(0, 1 - (e.clientY - rect.top) / rect.height)
    );
    targetHover = 1;
    if (reduced) {
      mouseX = targetMouseX;
      mouseY = targetMouseY;
      hover = 1;
      draw(18);
    }
  };

  const onPointerLeave = () => {
    targetHover = 0;
    if (reduced) {
      hover = 0;
      draw(18);
    }
  };

  el.addEventListener("pointermove", onPointerMove, { passive: true });
  el.addEventListener("pointerleave", onPointerLeave);

  let raf = 0;
  let visible = false;
  const start = performance.now();
  let lastFrame = start;
  let lastStep = start;

  const loop = (now: number) => {
    raf = 0;
    if (!visible || reduced) return;
    if (now - lastFrame >= 31) {
      const dt = Math.max(1, now - lastStep);
      const fps = 1000 / dt;
      const mouseFactor = 1 - Math.pow(0.94, 60 / fps);
      const hoverFactor = 1 - Math.pow(0.96, 60 / fps);
      mouseX += (targetMouseX - mouseX) * mouseFactor;
      mouseY += (targetMouseY - mouseY) * mouseFactor;
      hover += (targetHover - hover) * hoverFactor;
      lastFrame = now;
      lastStep = now;
      draw((now - start) / 1000);
    }
    raf = requestAnimationFrame(loop);
  };

  const startLoop = () => {
    if (!reduced && visible && !raf) {
      lastStep = performance.now();
      raf = requestAnimationFrame(loop);
    }
  };

  resize();
  draw(reduced ? 18 : 0);

  const ro = new ResizeObserver(() => {
    resize();
    if (reduced) draw(18);
  });
  ro.observe(el);

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        startLoop();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    { rootMargin: "100px" }
  );
  io.observe(el);

  return () => {
    if (raf) cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    el.removeEventListener("pointermove", onPointerMove);
    el.removeEventListener("pointerleave", onPointerLeave);
    if (vao) gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  };
}
