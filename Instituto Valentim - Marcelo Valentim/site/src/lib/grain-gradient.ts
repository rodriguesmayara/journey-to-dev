import {
  ShaderMount,
  grainGradientFragmentShader,
  getShaderColorFromString,
  getShaderNoiseTexture,
  GrainGradientShapes,
  ShaderFitOptions,
} from "@paper-design/shaders";

export interface MountGrainOptions {
  colorBack?: string;
  colors?: [string, string, string, string];
  speed?: number;
  grainSpread?: number;
}

let cachedNoisePromise: Promise<HTMLImageElement | null> | null = null;

function getDecodedNoiseTexture(): Promise<HTMLImageElement | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!cachedNoisePromise) {
    cachedNoisePromise = (async () => {
      const img = getShaderNoiseTexture();
      if (!img) return null;
      try {
        if (!img.complete) {
          await img.decode();
        } else if (typeof img.decode === "function") {
          await img.decode().catch(() => {});
        }
      } catch {
        // fallback caso decode() falhe em algum navegador
      }
      return img;
    })();
  }
  return cachedNoisePromise;
}

function buildCleanDarkFragmentShader(): { fragment: string; patched: boolean } {
  const anchor1 = "uniform float u_noise;";
  const anchor2 = "float baseNoise = snoise(grain_uv * .5);";
  const anchor3 = "fragColor = vec4(color, opacity);";

  if (
    !grainGradientFragmentShader.includes(anchor1) ||
    !grainGradientFragmentShader.includes(anchor2) ||
    !grainGradientFragmentShader.includes(anchor3)
  ) {
    console.warn(
      "[grain-gradient] Âncoras do shader da Paper não encontradas; usando shader original."
    );
    return { fragment: grainGradientFragmentShader, patched: false };
  }

  const fragment = grainGradientFragmentShader
    .replace(anchor1, `${anchor1}\nuniform float u_grainSpread;`)
    .replace(anchor2, `float shape0 = shape;\n${anchor2}`)
    .replace(
      anchor3,
      `color = mix(bgColor, color, mix(smoothstep(0., 0.3, shape0), 1., u_grainSpread));\n${anchor3}`
    );

  return { fragment, patched: true };
}

/**
 * Monta o shader GrainGradient (Nebulosa) no elemento alvo, mantendo o fundo
 * escuro limpo e ajustando u_scale automaticamente para telas altas.
 */
export function mountGrain(
  el: HTMLElement,
  options: MountGrainOptions = {}
): () => void {
  const {
    colorBack = "#1a1f18",
    colors = ["#4e6a44", "#a98447", "#efe6ce", "#92231d"],
    speed = 1,
    grainSpread = 0,
  } = options;

  let disposed = false;
  let mount: ShaderMount | null = null;
  let ro: ResizeObserver | null = null;

  const reducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const effectiveSpeed = reducedMotion ? 0 : speed;

  getDecodedNoiseTexture().then((noiseImg) => {
    if (disposed || !noiseImg) return;

    const { fragment, patched } = buildCleanDarkFragmentShader();
    const uniforms: Record<string, unknown> = {
      u_colorBack: getShaderColorFromString(colorBack),
      u_colors: colors.map((c) => getShaderColorFromString(c)),
      u_colorsCount: 4,
      u_softness: 0.5,
      u_intensity: 0.5,
      u_noise: 0.25,
      u_shape: GrainGradientShapes.corners,
      u_noiseTexture: noiseImg,
      u_fit: ShaderFitOptions.contain,
      u_scale: el.clientHeight > el.clientWidth ? 1.4 : 1,
      u_rotation: 0,
      u_offsetX: 0,
      u_offsetY: 0,
      u_originX: 0.5,
      u_originY: 0.5,
      u_worldWidth: 0,
      u_worldHeight: 0,
    };

    if (patched) {
      uniforms.u_grainSpread = grainSpread;
    }

    try {
      mount = new ShaderMount(
        el,
        fragment,
        uniforms as never,
        undefined,
        effectiveSpeed,
        0
      );
      const canvas = mount.canvasElement;
      if (canvas) {
        canvas.style.position = "absolute";
        canvas.style.inset = "0";
        canvas.style.width = "100%";
        canvas.style.height = "100%";
        canvas.style.zIndex = "-1";
        canvas.style.pointerEvents = "none";
      }

      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(() => {
          if (!mount || disposed) return;
          const tall = el.clientHeight > el.clientWidth;
          mount.setUniforms({ u_scale: tall ? 1.4 : 1 } as never);
        });
        ro.observe(el);
      }
    } catch {
      el.style.background = colorBack;
      el.classList.add("no-gl");
    }
  });

  return () => {
    disposed = true;
    ro?.disconnect();
    mount?.dispose();
    mount = null;
  };
}
