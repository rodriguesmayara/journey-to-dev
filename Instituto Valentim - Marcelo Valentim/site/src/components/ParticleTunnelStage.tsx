"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { GammaCorrectionShader } from "three/examples/jsm/shaders/GammaCorrectionShader.js";
import { CopyShader } from "three/examples/jsm/shaders/CopyShader.js";

const Lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

function hexToVec3(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3(
    ((n >> 16) & 255) / 255,
    ((n >> 8) & 255) / 255,
    (n & 255) / 255
  );
}

const SNOISE = `
vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x, 289.0);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0); const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy)); vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz); vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy); vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + 1.0 * C.xxx; vec3 x2 = x0 - i2 + 2.0 * C.xxx; vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0; vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z *ns.z);
  vec4 x_ = floor(j * ns.z); vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ *ns.x + ns.yyyy; vec4 y = y_ *ns.x + ns.yyyy; vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy); vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0; vec4 s1 = floor(b1)*2.0 + 1.0; vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy; vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy,h.x); vec3 p1 = vec3(a0.zw,h.y); vec3 p2 = vec3(a1.xy,h.z); vec3 p3 = vec3(a1.zw,h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.5 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0); m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
`;

const TUNNEL_VERT = `
uniform float uTime; uniform float uSize; uniform float uSwirl; uniform float uScale;
uniform vec3 uColLow; uniform vec3 uColHigh;
uniform vec3 uCursor; uniform float uRepelRadius; uniform float uRepelStrength; uniform float uActivity;
varying float vFade; varying vec3 vColor;
${SNOISE}
void main() {
  vec3 wp = vec3(position.x * 7.0, 0.0, position.z * 25.0);
  wp.x += position.y * 6.0;
  float wn = snoise(vec3(wp.x * 0.08, wp.z * 0.08, uTime * 0.15)) * 2.0;
  wn += snoise(vec3(wp.x * 0.16, wp.z * 0.16, uTime * 0.3)) * 0.8;

  float tunnelR = 12.0;
  float currentSliceRadius = sqrt(max(0.0, 17.64 - position.z * position.z));
  float maxSliceWidth = 9.2195 * currentSliceRadius;
  float normalizedX = wp.x / (maxSliceWidth + 0.001);
  float tunnelAngle = normalizedX * 3.14159265;

  float jitterAngle = snoise(vec3(position.x * 15.0, position.y * 15.0, uTime * 0.1)) * 0.35;
  float jitterZ = snoise(vec3(position.y * 15.0, position.z * 15.0, uTime * 0.1)) * 4.0;
  float ambientSwirl = snoise(vec3(position.x * 5.0, position.y * 5.0, uTime * 0.2)) * 3.0;
  tunnelAngle += jitterAngle + ambientSwirl * uSwirl;

  float dynamicR = tunnelR - wn;
  vec3 tunnelPos = vec3(dynamicR * sin(tunnelAngle), -dynamicR * cos(tunnelAngle), wp.z + jitterZ);

  vec3 finalPos = tunnelPos * uScale;
  vec4 modelPosition = modelMatrix * vec4(finalPos, 1.0);
  vec3 toP = modelPosition.xyz - uCursor;
  float cd = length(toP);
  float fall = smoothstep(uRepelRadius, 0.0, cd);
  modelPosition.xyz += normalize(toP + vec3(0.0001)) * fall * uRepelStrength * uActivity;
  vec4 mvPosition = viewMatrix * modelPosition;

  float colMix = smoothstep(-3.0, 3.0, position.y + position.x * 0.5);
  vColor = mix(uColLow, uColHigh, clamp(colMix, 0.0, 1.0));
  vFade = 1.0;

  gl_PointSize = uSize * (10.0 / -mvPosition.z);
  gl_PointSize = max(gl_PointSize, 1.5);
  gl_Position = projectionMatrix * mvPosition;
}
`;

const TUNNEL_FRAG = `
uniform float uOpacity; uniform float uBrightness; uniform float uAppear;
varying float vFade; varying vec3 vColor;
void main() {
  vec2 xy = gl_PointCoord - 0.5;
  float ll = length(xy);
  if (ll > 0.5) discard;
  float a = smoothstep(0.5, 0.1, ll);
  gl_FragColor = vec4(vColor * uBrightness, vFade * a * uOpacity * uAppear);
}
`;

const ATMO_VERT = `
attribute float size; attribute float seed; uniform float uTime; uniform vec2 uRes;
varying float vA;
vec3 warp(vec3 p, float t){ float c=0.9,a=1.9,b=0.02,s=0.05; p*=2.;
  p.x+=c*sin(s*t+a*p.y)+t*b; p.y+=c*cos(s*t+a*p.x); p.y+=c*sin(s*t+a*p.z)+t*b;
  p.z+=c*cos(s*t+a*p.y); p.z+=c*sin(s*t+a*p.x)+t*b; p.x+=c*cos(s*t+a*p.z);
  return cos(p+vec3(1,2,4)); }
void main(){
  vec3 v = position*4.0 + warp(position, uTime)*1.2;
  vec4 mv = modelViewMatrix * vec4(v, 1.0);
  float r = length(v); float farF = 1.0 - smoothstep(5.0, 6.5, r); float nearF = smoothstep(0.0, 0.5, -mv.z);
  vA = farF * nearF;
  gl_PointSize = size * uRes.y / 900.0 / -mv.z; gl_PointSize = max(gl_PointSize, 1.0);
  gl_Position = projectionMatrix * mv;
}
`;

const ATMO_FRAG = `
uniform vec3 uColor; varying float vA;
void main(){ vec2 p = gl_PointCoord - 0.5; float l = length(p); if (l > 0.5) discard;
  float tex = smoothstep(0.5, 0.0, l); gl_FragColor = vec4(uColor * tex, tex * vA * 0.6); }
`;

const NOTES_VERT = `
attribute float size; attribute float seed; uniform float uTime; uniform vec2 uRes;
varying float vA;
vec3 warp(vec3 p, float t){ float c=0.9,a=1.9,b=0.02,s=0.05; p*=2.;
  p.x+=c*sin(s*t+a*p.y)+t*b; p.y+=c*cos(s*t+a*p.x); p.y+=c*sin(s*t+a*p.z)+t*b;
  p.z+=c*cos(s*t+a*p.y); p.z+=c*sin(s*t+a*p.x)+t*b; p.x+=c*cos(s*t+a*p.z);
  return cos(p+vec3(1,2,4)); }
void main(){
  vec3 v = position*4.0 + warp(position + seed, uTime)*1.2;
  vec4 mv = modelViewMatrix * vec4(v, 1.0);
  float r = length(v); float farF = 1.0 - smoothstep(5.0, 6.5, r); float nearF = smoothstep(0.0, 0.5, -mv.z);
  vA = farF * nearF;
  gl_PointSize = size * uRes.y / 900.0 / -mv.z; gl_PointSize = max(gl_PointSize, 8.0);
  gl_Position = projectionMatrix * mv;
}
`;

const NOTES_FRAG = `
uniform sampler2D uMap; uniform vec3 uColor; varying float vA;
void main(){
  vec4 tex = texture2D(uMap, vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y));
  if (tex.a < 0.05) discard;
  gl_FragColor = vec4(uColor * tex.rgb, tex.a * vA * 0.85);
}
`;

function createNoteTexture(): THREE.CanvasTexture | null {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  ctx.clearRect(0, 0, 128, 128);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(143, 230, 255, 0.9)";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 84px serif";
  ctx.fillText("♪", 64, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

interface ParticleTunnelStageProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
}

/**
 * Palco com o fundo Three.js "Túnel de Partículas":
 * túnel de pontos luminosos com bloom, partículas atmosféricas,
 * interação com o ponteiro e avanço na rolagem.
 */
export function ParticleTunnelStage({
  children,
  className = "",
  style,
  ...rest
}: ParticleTunnelStageProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const narrow = window.matchMedia("(max-width: 767px)").matches;

    let renderer: THREE.WebGL1Renderer;
    try {
      renderer = new THREE.WebGL1Renderer({ canvas, antialias: true });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const initW = Math.max(1, section.clientWidth);
    const initH = Math.max(1, section.clientHeight);

    renderer.setPixelRatio(dpr);
    renderer.setSize(initW, initH, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.Fog(0x000000, 0, 15);

    const LAYERS = { NONE: 0, TORUS_SCENE: 1, BLOOM_SCENE: 2, ENTIRE_SCENE: 3 };
    const camera = new THREE.PerspectiveCamera(45, initW / initH, 0.1, 400);
    camera.position.set(0, 0, 20);
    camera.layers.enable(LAYERS.TORUS_SCENE);
    camera.layers.enable(LAYERS.BLOOM_SCENE);
    camera.layers.enable(LAYERS.ENTIRE_SCENE);
    scene.add(camera);

    const FinalPass = {
      uniforms: {
        iTime: { value: 0 },
        tDiffuse: { value: null },
        torusTexture: { value: null },
        bloomTexture: { value: null },
        haloTexture: { value: null },
        uBg: { value: hexToVec3("#221d17") },
        uFlameA: { value: hexToVec3("#f2bc55") },
        uFlameB: { value: hexToVec3("#a98447") },
        uFlameAmt: { value: 0.1 },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position, 1.0); }`,
      fragmentShader: `
uniform float iTime; uniform sampler2D tDiffuse; uniform sampler2D bloomTexture; uniform sampler2D torusTexture; uniform sampler2D haloTexture;
uniform vec3 uBg; uniform vec3 uFlameA; uniform vec3 uFlameB; uniform float uFlameAmt;
varying vec2 vUv;
vec3 warp3d(vec3 pos, float t){ float curv=.8,a=1.9,b=0.7; pos*=2.;
  pos.x+=curv*sin(t+a*pos.y)+t*b; pos.y+=curv*cos(t+a*pos.x);
  pos.y+=curv*sin(t+a*pos.z)+t*b; pos.z+=curv*cos(t+a*pos.y);
  pos.z+=curv*sin(t+a*pos.x)+t*b; pos.x+=curv*cos(t+a*pos.z);
  return 0.5+0.5*cos(pos.xyz+vec3(1,2,4)); }
void main(){
  vec2 uv = 2.*vUv - 1.;
  vec3 w = pow(warp3d(vec3(uv.x, sin(uv.y), uv.y), iTime*1.5), vec3(1.5));
  vec3 flame = 1.5*uFlameA*w.x; flame*=w.y; flame += uFlameB*w.z;
  flame *= smoothstep(0.25, 1., abs(uv.y));
  float md = smoothstep(-0.7, 1., -uv.y*uv.x); flame *= md*md;
  vec3 bg = uBg * (1.0 - 0.4 * length(uv));
  vec3 halo = texture2D(haloTexture, vUv).xyz;
  gl_FragColor = vec4(bg + flame*uFlameAmt + texture2D(bloomTexture, vUv).xyz + texture2D(torusTexture, vUv).xyz + texture2D(tDiffuse, vUv).xyz + halo, 1.);
}`,
    };

    const renderScene = new RenderPass(scene, camera);

    const torusComposer = new EffectComposer(renderer);
    torusComposer.renderToScreen = false;
    torusComposer.addPass(renderScene);
    torusComposer.addPass(new ShaderPass(GammaCorrectionShader));
    torusComposer.addPass(
      new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.22, 0.2, 0)
    );
    torusComposer.addPass(new ShaderPass(CopyShader));

    const bloomComposer = new EffectComposer(renderer);
    bloomComposer.renderToScreen = false;
    bloomComposer.addPass(renderScene);
    bloomComposer.addPass(
      new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.7, 0.6, 0)
    );
    bloomComposer.addPass(new ShaderPass(GammaCorrectionShader));

    const finalPass = new ShaderPass(FinalPass);
    finalPass.uniforms.bloomTexture.value = bloomComposer.renderTarget1.texture;
    finalPass.uniforms.torusTexture.value = torusComposer.renderTarget1.texture;
    const finalComposer = new EffectComposer(renderer);
    finalComposer.addPass(renderScene);
    finalComposer.addPass(finalPass);

    torusComposer.setPixelRatio(dpr);
    torusComposer.setSize(initW, initH);
    bloomComposer.setPixelRatio(dpr);
    bloomComposer.setSize(initW, initH);
    finalComposer.setPixelRatio(dpr);
    finalComposer.setSize(initW, initH);

    // Túnel de pontos (segmentos levemente ajustados no celular para fluidez)
    const tunnelGeom = new THREE.SphereGeometry(
      4.2,
      narrow ? 120 : 200,
      narrow ? 320 : 600
    );
    const tunnelUniforms = {
      uTime: { value: 0 },
      uAppear: { value: 0 },
      uColLow: { value: hexToVec3("#180a3a") },
      uColHigh: { value: hexToVec3("#2bf0ff") },
      uOpacity: { value: 0.92 },
      uSize: { value: 4.5 },
      uBrightness: { value: 0.24 },
      uSwirl: { value: 0.39 },
      uScale: { value: 0.17 },
      uCursor: { value: new THREE.Vector3() },
      uRepelRadius: { value: 2.4 },
      uRepelStrength: { value: 0.8 },
      uActivity: { value: 0 },
    };
    const tunnelMat = new THREE.ShaderMaterial({
      uniforms: tunnelUniforms,
      vertexShader: TUNNEL_VERT,
      fragmentShader: TUNNEL_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const tunnelPoints = new THREE.Points(tunnelGeom, tunnelMat);
    tunnelPoints.frustumCulled = false;
    tunnelPoints.layers.enable(LAYERS.ENTIRE_SCENE);
    const group = new THREE.Group();
    group.add(tunnelPoints);
    scene.add(group);

    // Atmosfera: 220 bolinhas + 80 notas musicais flutuantes
    const N = 220;
    const positions = new Float32Array(N * 3);
    const sizes = new Float32Array(N);
    const seeds = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      positions[i * 3] = 2 * Math.random() - 1;
      positions[i * 3 + 1] = 2 * Math.random() - 1;
      positions[i * 3 + 2] = 2 * Math.random() - 1;
      sizes[i] = 20 * (0.4 + Math.random());
      seeds[i] = Math.random();
    }
    const atmoGeom = new THREE.BufferGeometry();
    atmoGeom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    atmoGeom.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
    atmoGeom.setAttribute("seed", new THREE.BufferAttribute(seeds, 1));
    const atmoUniforms = {
      uTime: { value: 0 },
      uColor: { value: hexToVec3("#8fe6ff") },
      uRes: { value: new THREE.Vector2(initW * dpr, initH * dpr) },
    };
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: atmoUniforms,
      vertexShader: ATMO_VERT,
      fragmentShader: ATMO_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });
    const atmoPoints = new THREE.Points(atmoGeom, atmoMat);
    atmoPoints.frustumCulled = false;
    atmoPoints.layers.enable(LAYERS.ENTIRE_SCENE);
    atmoPoints.onBeforeRender = () => {
      const t = performance.now() / 1000;
      atmoUniforms.uTime.value = t * 8.0;
      atmoPoints.position.copy(camera.position);
      finalPass.uniforms.iTime.value = t;
    };
    scene.add(atmoPoints);

    // Notas musicais flutuantes no lugar de parte das bolinhas
    const NN = 80;
    const notePositions = new Float32Array(NN * 3);
    const noteSizes = new Float32Array(NN);
    const noteSeeds = new Float32Array(NN);
    for (let i = 0; i < NN; i++) {
      notePositions[i * 3] = 2 * Math.random() - 1;
      notePositions[i * 3 + 1] = 2 * Math.random() - 1;
      notePositions[i * 3 + 2] = 2 * Math.random() - 1;
      noteSizes[i] = 44 * (0.55 + Math.random() * 0.7);
      noteSeeds[i] = Math.random() * 6.28;
    }
    const notesGeom = new THREE.BufferGeometry();
    notesGeom.setAttribute("position", new THREE.BufferAttribute(notePositions, 3));
    notesGeom.setAttribute("size", new THREE.BufferAttribute(noteSizes, 1));
    notesGeom.setAttribute("seed", new THREE.BufferAttribute(noteSeeds, 1));
    const noteTexture = createNoteTexture();
    const notesUniforms = {
      uTime: { value: 0 },
      uColor: { value: hexToVec3("#f5c26b") },
      uRes: { value: new THREE.Vector2(initW * dpr, initH * dpr) },
      uMap: { value: noteTexture },
    };
    const notesMat = new THREE.ShaderMaterial({
      uniforms: notesUniforms,
      vertexShader: NOTES_VERT,
      fragmentShader: NOTES_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });
    const notesPoints = new THREE.Points(notesGeom, notesMat);
    notesPoints.frustumCulled = false;
    notesPoints.layers.enable(LAYERS.ENTIRE_SCENE);
    notesPoints.onBeforeRender = () => {
      const t = performance.now() / 1000;
      notesUniforms.uTime.value = t * 6.5;
      notesPoints.position.copy(camera.position);
    };
    scene.add(notesPoints);

    const POINTER = {
      active: false,
      lastMove: 0,
      world: new THREE.Vector3(),
      activity: 0,
    };
    const mouseTarget = { x: 0, y: 0 };
    const mouse = { x: 0, y: 0 };
    let scrollTarget = 0;
    let scrollSmooth = 0;
    let scrollCurrent = 0;

    const updateScroll = () => {
      const rect = section.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const progressed = window.innerHeight - rect.top;
      scrollTarget = total > 0 ? clamp(progressed / total, 0, 1) : 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      mouseTarget.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseTarget.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      POINTER.active = true;
      POINTER.lastMove = performance.now();
    };

    const onPointerLeave = () => {
      POINTER.active = false;
    };

    window.addEventListener("scroll", updateScroll, { passive: true });
    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave);
    updateScroll();

    const _ndc = new THREE.Vector3();
    const _dir = new THREE.Vector3();
    const _tgt = new THREE.Vector3();

    const updatePointerWorld = () => {
      _tgt.set(0, 0, 0);
      if (POINTER.active) {
        _ndc.set(mouse.x, mouse.y, 0.5).unproject(camera);
        _dir.copy(_ndc).sub(camera.position).normalize();
        const dn = _dir.z;
        if (Math.abs(dn) > 1e-4) {
          const tt = -camera.position.z / dn;
          if (tt > 0 && Number.isFinite(tt)) {
            _tgt.copy(camera.position).addScaledVector(_dir, tt);
          }
        }
      }
      POINTER.world.lerp(_tgt, 0.12);
      const idle = (performance.now() - POINTER.lastMove) / 1000;
      POINTER.activity +=
        ((POINTER.active && idle < 3 ? 1 : 0) - POINTER.activity) * 0.06;
    };

    const appearStart = performance.now();
    let t0 = appearStart / 1000;
    let rollPhase = 0;

    const renderFrame = () => {
      scrollSmooth = Lerp(scrollSmooth, scrollTarget, 0.1);
      scrollCurrent = Lerp(scrollCurrent, scrollSmooth, 0.06);
      mouse.x = Lerp(mouse.x, mouseTarget.x, 0.06);
      mouse.y = Lerp(mouse.y, mouseTarget.y, 0.06);

      const t = performance.now() / 1000;
      const dt = Math.min(0.05, t - t0);
      t0 = t;
      tunnelUniforms.uTime.value = t;

      camera.position.set(
        mouse.x * 0.12,
        mouse.y * 0.12,
        20 - scrollCurrent * 34
      );
      camera.lookAt(mouse.x * 0.6, mouse.y * 0.6, camera.position.z - 12);
      updatePointerWorld();

      tunnelUniforms.uSwirl.value = 0.39 * (1 + scrollCurrent * 1.5);
      rollPhase += dt * (0.065 + scrollCurrent * 0.05);
      group.rotation.z = rollPhase;

      tunnelUniforms.uCursor.value.copy(POINTER.world);
      tunnelUniforms.uActivity.value = POINTER.activity;
      const elapsed = (performance.now() - appearStart) / 1000;
      tunnelUniforms.uAppear.value = Math.max(
        0,
        Math.min(1, (elapsed - 0.2) / 1.4)
      );

      camera.layers.set(LAYERS.TORUS_SCENE);
      torusComposer.render();
      camera.layers.set(LAYERS.BLOOM_SCENE);
      bloomComposer.render();
      camera.layers.set(LAYERS.ENTIRE_SCENE);
      finalComposer.render();
    };

    let raf = 0;
    let visible = false;

    const loop = () => {
      raf = 0;
      if (!visible || reduced) return;
      renderFrame();
      raf = requestAnimationFrame(loop);
    };

    const kick = () => {
      if (!reduced && visible && !raf) {
        t0 = performance.now() / 1000;
        raf = requestAnimationFrame(loop);
      }
    };

    const ro = new ResizeObserver(() => {
      const w = Math.max(1, section.clientWidth);
      const h = Math.max(1, section.clientHeight);
      const curDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(curDpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      torusComposer.setPixelRatio(curDpr);
      torusComposer.setSize(w, h);
      bloomComposer.setPixelRatio(curDpr);
      bloomComposer.setSize(w, h);
      finalComposer.setPixelRatio(curDpr);
      finalComposer.setSize(w, h);
      atmoUniforms.uRes.value.set(w * curDpr, h * curDpr);
      notesUniforms.uRes.value.set(w * curDpr, h * curDpr);
      updateScroll();
      if (reduced) {
        tunnelUniforms.uAppear.value = 1;
        renderFrame();
      }
    });
    ro.observe(section);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          if (reduced) {
            tunnelUniforms.uAppear.value = 1;
            renderFrame();
          } else {
            kick();
          }
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: "150px" }
    );
    io.observe(section);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", updateScroll);
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      tunnelGeom.dispose();
      tunnelMat.dispose();
      atmoGeom.dispose();
      atmoMat.dispose();
      notesGeom.dispose();
      notesMat.dispose();
      noteTexture?.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`relative isolate overflow-hidden bg-[#221d17] ${className}`}
      style={style}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 block h-full w-full"
      />
      {/* Véu quente suave para ofuscar o túnel e destacar os textos e depoimentos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[#1d1915]/35 backdrop-blur-[1.5px]"
      />
      {/* Transições suaves nas bordas superior e inferior para integrar ao papel da página */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-28 bg-gradient-to-b from-[var(--papel)] via-[var(--papel)]/45 to-transparent sm:h-36"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-28 bg-gradient-to-t from-[var(--papel-suave)] via-[var(--papel-suave)]/45 to-transparent sm:h-36"
      />
      {children}
    </section>
  );
}
