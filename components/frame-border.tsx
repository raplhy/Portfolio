// @ts-nocheck
"use client";

import * as React from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

export interface FrameBorderRef {
  pulse: (x?: number, y?: number) => void;
  replay: () => void;
}

export interface FrameBorderProps {
  colors?: [string, string];
  color?: string;
  backgroundColor?: string;
  radius?: number;
  lineWidth?: number;
  inset?: number;
  glow?: number;
  glowWidth?: number;
  borderWidth?: number;
  falloff?: number;
  noise?: number;
  noiseStrength?: number;
  noiseScale?: number;
  noiseOctaves?: number;
  flowSpeed?: number;
  speed?: number;
  pulseSpeed?: number;
  idlePulses?: number;
  idleSpeed?: number;
  idleStrength?: number;
  intensity?: number;
  opacity?: number;
  gamma?: number;
  grain?: number;
  interactive?: boolean;
  intro?: boolean;
  paused?: boolean;
  dpr?: number;
  width?: string | number;
  height?: string | number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));
const numOr = (val: any, fallback: number) => (typeof val === "number" && Number.isFinite(val) ? val : fallback);
const smoothstep = (min: number, max: number, val: number) => {
  const t = clamp((val - min) / (max - min), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const wrap01 = (x: number) => ((x % 1) + 1) % 1;

const tmpColor = new THREE.Color();
const isTransparentOrEmpty = (c: any) => {
  const str = typeof c === "string" ? c.trim().toLowerCase() : "";
  return !str || str === "transparent" || str === "none" || str === "auto";
};

const srgbToLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const linearToSrgb = (c: number) => {
  const clamped = clamp(c, 0, 1);
  return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
};

const oklabToSrgb = ([L, a, b]: [number, number, number]): [number, number, number] => {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [
    linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
};

const parseColor = (str: any): [number, number, number] | null => {
  if (typeof str !== "string" || isTransparentOrEmpty(str)) return null;
  const s = str.trim().toLowerCase();
  const match = /^([a-z]+)\(([^)]*)\)$/.exec(s);
  if (match) {
    const parts = match[2].split(/[\s,/]+/).filter(Boolean);
    const getVal = (idx: number, scale: number) => {
      const v = parts[idx] ?? "0";
      const parsed = Number.parseFloat(v);
      return Number.isFinite(parsed) ? (v.endsWith("%") ? (parsed / 100) * scale : parsed) : 0;
    };
    const alphaIdx = match[1] === "color" ? 4 : 3;
    if (parts.length > alphaIdx && getVal(alphaIdx, 1) < 0.05) return null;
    if (match[1] === "rgb" || match[1] === "rgba") {
      return [clamp(getVal(0, 255) / 255, 0, 1), clamp(getVal(1, 255) / 255, 0, 1), clamp(getVal(2, 255) / 255, 0, 1)];
    }
    if (match[1] === "oklch") {
      const hRad = (getVal(2, 360) * Math.PI) / 180;
      const c = getVal(1, 0.4);
      return oklabToSrgb([getVal(0, 1), c * Math.cos(hRad), c * Math.sin(hRad)]);
    }
    if (match[1] === "oklab") {
      return oklabToSrgb([getVal(0, 1), getVal(1, 0.4), getVal(2, 0.4)]);
    }
    if (match[1] === "color" && parts[0] === "srgb") {
      return [clamp(getVal(1, 1), 0, 1), clamp(getVal(2, 1), 0, 1), clamp(getVal(3, 1), 0, 1)];
    }
  }
  try {
    tmpColor.setRGB(-1, -1, -1, THREE.NoColorSpace);
    tmpColor.setStyle(s, THREE.NoColorSpace);
  } catch {
    return null;
  }
  return tmpColor.r < 0 ? null : [tmpColor.r, tmpColor.g, tmpColor.b];
};

const srgbToOklab = ([r, g, b]: [number, number, number]): [number, number, number] => {
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

const oklabToLch = ([L, a, b]: [number, number, number]): [number, number, number] => [L, Math.hypot(a, b), Math.atan2(b, a)];
const getLuminance = ([r, g, b]: [number, number, number]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

const subscribeReducedMotion = (cb: () => void) => {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
};
const getReducedMotionSnapshot = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const vertexShader = `
in vec3 position;
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragmentShader = `
precision highp float;
precision highp int;

uniform vec2 uSize;
uniform float uDpr;
uniform vec2 uHalf;
uniform float uRadius;
uniform vec4 uPath;
uniform float uLine;
uniform float uOuter;
uniform float uGlow;
uniform float uReach;
uniform float uNoise;
uniform float uCells;
uniform float uGrains;
uniform float uOctaves;
uniform vec4 uDrift;
uniform float uPhase;
uniform vec3 uLchA;
uniform vec3 uLchB;
uniform vec3 uBack;
uniform float uInk;
uniform float uExposure;
uniform float uIntensity;
uniform float uOpacity;
uniform float uGrain;
uniform float uSeed;
uniform float uLift;
uniform vec4 uIntro;
uniform vec4 uPulses[8];
uniform vec2 uIdle[6];

out vec4 fragColor;

const float TAU = 6.283185307179586;
const float QUARTER = 1.5707963267948966;

float lattice(ivec2 p) {
  uvec2 q = uvec2(p);
  q = q * uvec2(1597334673u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334673u;
  return float(n) * (TAU / 4294967296.0);
}

float ribbon(vec2 p, int period) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  ivec2 c = ivec2(i);
  int x0 = (c.x + period * 64) % period;
  int x1 = (x0 + 1) % period;
  float a = lattice(ivec2(x0, c.y));
  float b = lattice(ivec2(x1, c.y));
  float e = lattice(ivec2(x0, c.y + 1));
  float g = lattice(ivec2(x1, c.y + 1));
  float va = dot(vec2(cos(a), sin(a)), f);
  float vb = dot(vec2(cos(b), sin(b)), f - vec2(1.0, 0.0));
  float ve = dot(vec2(cos(e), sin(e)), f - vec2(0.0, 1.0));
  float vg = dot(vec2(cos(g), sin(g)), f - vec2(1.0, 1.0));
  return mix(mix(va, vb, w.x), mix(ve, vg, w.x), w.y) * 1.414;
}

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float along(vec2 p) {
  vec2 h = uPath.xy;
  float r = uPath.z;
  float arc = QUARTER * r;
  vec2 q = abs(p) - h;
  if (q.x > 0.0 && q.y > 0.0) {
    float a = atan(q.y, q.x);
    if (p.x >= 0.0 && p.y >= 0.0) return 2.0 * h.x + (QUARTER - a) * r;
    if (p.x >= 0.0) return 2.0 * h.x + arc + 2.0 * h.y + a * r;
    if (p.y < 0.0) return 4.0 * h.x + 2.0 * arc + 2.0 * h.y + (QUARTER - a) * r;
    return 4.0 * h.x + 3.0 * arc + 4.0 * h.y + a * r;
  }
  if (q.y >= q.x) return p.y >= 0.0 ? p.x + h.x : 3.0 * h.x + 2.0 * arc + 2.0 * h.y - p.x;
  return p.x >= 0.0 ? 2.0 * h.x + arc + h.y - p.y : 4.0 * h.x + 3.0 * arc + 3.0 * h.y + p.y;
}

float profile(float x, float reach) {
  float t = max(x, 0.0);
  float shape = 0.4 * exp(-t / (0.07 * reach)) + 0.6 * exp(-t / (0.28 * reach));
  return shape * (1.0 - smoothstep(0.35 * reach, reach, t));
}

vec3 fromLch(vec3 lch) {
  vec3 lab = vec3(lch.x, lch.y * cos(lch.z), lch.y * sin(lch.z));
  vec3 lms = mat3(1.0, 1.0, 1.0, 0.3963377774, -0.1055613458, -0.0894841775, 0.2158037573, -0.0638541728, -1.291485548) * lab;
  lms = lms * lms * lms;
  return max(mat3(4.0767416621, -1.2684380046, -0.0041960863, -3.3077115913, 2.6097574011, -0.7034186147, 0.2309699292, -0.3413193965, 1.707614701) * lms, 0.0);
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 p = gl_FragCoord.xy / uDpr - 0.5 * uSize;
  float fw = 1.0 / uDpr;
  float d = roundBox(p, uHalf, uRadius);
  float hw = 0.5 * uLine;
  if (-d - hw > uReach * 1.75 + 2.0) {
    fragColor = vec4(0.0);
    return;
  }

  float perimeter = uPath.w;
  float halfP = 0.5 * perimeter;
  float s = along(p);
  int cells = int(uCells + 0.5);
  float n = ribbon(vec2((s - uDrift.x) / perimeter * uCells, uDrift.z), cells);
  float weight = 1.0;
  if (uOctaves > 1.5) {
    float u2 = (s - uDrift.y) / perimeter * uCells * 2.0 + 3.0;
    n += 0.45 * ribbon(vec2(u2, uDrift.z * 1.7 + 11.0), cells * 2);
    weight += 0.45;
  }
  if (uOctaves > 2.5) {
    float u3 = (s - uDrift.y) / perimeter * uCells * 4.0 + 7.0;
    n += 0.2 * ribbon(vec2(u3, uDrift.z * 2.3 + 23.0), cells * 4);
    weight += 0.2;
  }
  n /= weight;
  float v = smoothstep(-0.55, 0.55, n) * 2.0 - 1.0;

  int grains = int(uGrains + 0.5);
  float depth = max(-roundBox(p, uHalf, uPath.z), 0.0);
  vec2 tp = vec2(s - uDrift.w, depth * 2.4) / perimeter * uGrains + vec2(0.0, uDrift.z * 0.8);
  float warp = ribbon(tp + vec2(0.0, 17.0), grains);
  float tex = ribbon(tp + vec2(0.6 * warp, 0.35 * warp), grains);

  float startDist = abs(mod(s - uIntro.x * perimeter + halfP, perimeter) - halfP);
  float drawn = 1.0 - smoothstep(uIntro.y - 4.0, uIntro.y + 4.0, startDist);
  float reveal = 1.0 - smoothstep(uIntro.z - 0.6 * halfP, uIntro.z, startDist);

  float swell = 0.0;
  float idleW = 0.022 * perimeter;
  for (int i = 0; i < 6; i++) {
    vec2 bump = uIdle[i];
    if (bump.y <= 0.0) continue;
    float dist = abs(mod(s - bump.x * perimeter + halfP, perimeter) - halfP);
    swell += bump.y * exp(-dist * dist / (2.0 * idleW * idleW)) * (1.0 - smoothstep(2.0 * idleW, 3.0 * idleW, dist));
  }
  swell = min(swell, 1.5) * reveal;

  float inner = max(-d - hw, 0.0);
  float lineAmp = 1.0 + uNoise * 0.4 * v;
  float glowAmp = max(1.0 + uNoise * v, 0.0);
  float texture = max(1.0 + uNoise * tex * (0.45 + 0.55 * smoothstep(0.0, 0.4 * uReach, inner)), 0.0);
  float reach = uReach * (1.0 + uNoise * 0.25 * v) * (1.0 + uNoise * 0.15 * tex) * (1.0 + 0.2 * min(swell, 1.0));

  float width = max(uLine, fw);
  float line = clamp((0.5 * width - abs(d)) / fw + 0.5, 0.0, 1.0) * (uLine / width);
  float off = max(abs(d) - hw, 0.0);
  float spread = 1.5 + 1.2 * uLine;
  float halo = exp(-off / spread) * (1.0 - smoothstep(4.0 * spread, 10.0 * spread, off)) * min(uLine, 1.0);
  if (d > 0.0) halo *= 1.0 - smoothstep(0.0, max(uOuter, 0.001), off);

  vec2 edge = uHalf - hw - abs(p);
  float fx = profile(edge.x, reach);
  float fy = profile(edge.y, reach);
  float body = fx + fy - fx * fy;
  float tx = profile(edge.x, reach * 0.32);
  float ty = profile(edge.y, reach * 0.32);
  float tight = tx + ty - tx * ty;
  float inside = clamp(-d / fw + 0.5, 0.0, 1.0);

  float headW = 14.0 + 2.0 * uLine;
  float tailL = 0.16 * halfP;
  float meetW = 0.06 * perimeter;
  float pulseLine = 0.0;
  float pulseGlow = 0.0;
  for (int i = 0; i < 8; i++) {
    vec4 pulse = uPulses[i];
    if (pulse.z <= 0.0 && pulse.w <= 0.0) continue;
    float dist = abs(mod(s - pulse.x * perimeter + halfP, perimeter) - halfP);
    float delta = dist - pulse.y * halfP;
    float head = exp(-delta * delta / (headW * headW));
    float wide = exp(-delta * delta / (25.0 * headW * headW));
    float tail = exp(min(delta, 0.0) / tailL) * (1.0 - smoothstep(-headW, headW, delta));
    pulseLine += pulse.z * (head + 0.55 * tail);
    pulseGlow += pulse.z * (0.9 * wide + 0.35 * tail);
    float meet = halfP - dist;
    pulseGlow += pulse.w * exp(-meet * meet / (meetW * meetW));
  }
  float introDelta = startDist - uIntro.y;
  pulseLine += uIntro.w * exp(-introDelta * introDelta / (headW * headW));
  pulseGlow += uIntro.w * 0.7 * exp(-introDelta * introDelta / (25.0 * headW * headW));

  float hue = 0.5 + 0.5 * cos(TAU * s / perimeter - uPhase + 0.9 * uNoise * v);
  vec3 lch = mix(uLchA, uLchB, hue);
  float lift = 1.0 + 0.12 * uLift;

  float lineLight = line * ((1.25 * lineAmp + 0.9 * swell) * drawn + 2.2 * pulseLine);
  float haloLight = halo * ((0.25 * lineAmp + 0.3 * swell) * drawn + 0.7 * pulseLine);
  float glowLight = inside * (body * uGlow * (glowAmp + 0.8 * swell) * texture * reveal + tight * pulseGlow);

  vec3 color;
  float alpha;
  if (uInk > 0.5) {
    vec3 ink = encode(fromLch(vec3(clamp(lch.x * 0.8, 0.36, 0.6), lch.y * 1.12 + 0.02, lch.z)));
    vec3 tint = encode(fromLch(vec3(clamp(lch.x * 0.92 + 0.06, 0.55, 0.78), lch.y * 1.05 + 0.01, lch.z)));
    float aLine = clamp(line * ((0.55 + 0.35 * lineAmp + 0.35 * swell) * drawn + 0.9 * pulseLine) * min(uIntensity, 1.5), 0.0, 1.0);
    float soft = (glowLight + haloLight * 0.6) * uIntensity * lift;
    float aGlow = clamp(pow(soft, 1.3) * 0.6, 0.0, 0.7);
    alpha = aLine + aGlow * (1.0 - aLine);
    color = alpha > 0.0001 ? (ink * aLine + tint * aGlow * (1.0 - aLine)) / alpha : tint;
  } else {
    vec3 tone = encode(fromLch(lch));
    tone /= max(max(tone.r, max(tone.g, tone.b)), 0.45);
    vec3 deep = encode(fromLch(vec3(lch.x * 0.86, lch.y * 1.3 + 0.02, lch.z)));
    deep /= max(max(deep.r, max(deep.g, deep.b)), 0.45);
    vec3 emission = (tone * (lineLight + haloLight) + deep * glowLight) * uIntensity * lift;
    vec3 shown = 1.0 - exp(-emission * uExposure);
    alpha = max(shown.r, max(shown.g, shown.b));
    color = alpha > 0.0001 ? shown * (1.0 - uBack) / alpha + uBack : uBack;
  }

  if (alpha > 0.002) {
    float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    color += (ign - 0.5) / 255.0;
    alpha += (fract(ign + 0.618034) - 0.5) / 255.0;
    if (uGrain > 0.0) {
      float g = lattice(ivec2(gl_FragCoord.xy) + ivec2(int(uSeed), 17)) / TAU;
      color += (g - 0.5) * uGrain * 0.12;
    }
  } else {
    alpha = 0.0;
  }
  fragColor = vec4(clamp(color, 0.0, 1.0), clamp(alpha, 0.0, 1.0) * uOpacity);
}
`;

export const FrameBorder = React.forwardRef<FrameBorderRef, FrameBorderProps>(function FrameBorder(
  {
    colors,
    backgroundColor = "transparent",
    radius = 16,
    lineWidth = 1,
    inset = 0,
    glow = 0.5,
    glowWidth,
    noise,
    noiseScale = 3,
    flowSpeed = 1,
    pulseSpeed = 1,
    idlePulses = 3,
    idleSpeed = 1,
    idleStrength = 1,
    intensity = 1,
    opacity = 1,
    grain = 0,
    interactive = true,
    intro = true,
    paused = false,
    dpr = 2,
    width = "100%",
    height = "100%",
    className,
    style,
    children,
    color,
    speed,
    borderWidth,
    falloff,
    noiseStrength,
    noiseOctaves,
    gamma,
  },
  forwardedRef
) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasMountRef = React.useRef<HTMLDivElement>(null);
  const instanceRef = React.useRef<any>(null);

  const reducedMotion = React.useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);

  const currentProps = {
    colors,
    color,
    backgroundColor,
    radius,
    lineWidth,
    inset,
    glow,
    glowWidth,
    borderWidth,
    falloff,
    noise,
    noiseStrength,
    noiseScale,
    noiseOctaves,
    flowSpeed,
    speed,
    pulseSpeed,
    idlePulses,
    idleSpeed,
    idleStrength,
    intensity,
    opacity,
    gamma,
    grain,
    interactive,
    intro,
    paused,
    dpr,
    reduced: reducedMotion,
  };

  const propsRef = React.useRef(currentProps);
  React.useEffect(() => {
    propsRef.current = currentProps;
    instanceRef.current?.sync();
  });

  React.useEffect(() => {
    const rootEl = rootRef.current;
    const mountEl = canvasMountRef.current;
    if (!rootEl || !mountEl) return;

    const instance = (function (root: HTMLElement, mount: HTMLElement, propsRef: React.MutableRefObject<any>) {
      let renderer: THREE.WebGLRenderer;
      const doc = root.ownerDocument;
      const win = doc.defaultView ?? window;
      const canvas = doc.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";

      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          premultipliedAlpha: false,
          antialias: false,
          powerPreference: "high-performance",
        });
      } catch {
        return null;
      }

      renderer.setClearColor(0, 0);
      mount.appendChild(canvas);

      const pulseUniforms = Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0));
      const idleUniforms = Array.from({ length: 6 }, () => new THREE.Vector2(0, 0));

      const uniforms = {
        uSize: { value: new THREE.Vector2(1, 1) },
        uDpr: { value: 1 },
        uHalf: { value: new THREE.Vector2(1, 1) },
        uRadius: { value: 0 },
        uPath: { value: new THREE.Vector4(0, 0, 0, 1) },
        uLine: { value: 1 },
        uOuter: { value: 0 },
        uGlow: { value: 0.3 },
        uReach: { value: 110 },
        uNoise: { value: 0.6 },
        uCells: { value: 6 },
        uGrains: { value: 24 },
        uOctaves: { value: 2 },
        uDrift: { value: new THREE.Vector4() },
        uPhase: { value: 0 },
        uLchA: { value: new THREE.Vector3() },
        uLchB: { value: new THREE.Vector3() },
        uBack: { value: new THREE.Vector3(0.04, 0.04, 0.04) },
        uInk: { value: 0 },
        uExposure: { value: 1.5 },
        uIntensity: { value: 1 },
        uOpacity: { value: 1 },
        uGrain: { value: 0 },
        uSeed: { value: 0 },
        uLift: { value: 0 },
        uIntro: { value: new THREE.Vector4(0, 1e6, 1e6, 0) },
        uPulses: { value: pulseUniforms },
        uIdle: { value: idleUniforms },
      };

      const material = new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader,
        fragmentShader,
        uniforms,
        blending: THREE.NoBlending,
        transparent: false,
        depthTest: false,
        depthWrite: false,
      });

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;

      const scene = new THREE.Scene();
      scene.add(mesh);
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      let widthPx = 0;
      let heightPx = 0;
      let hasSize = false;
      let colorKey = "";
      let lastTimeCheck = -10;
      let animProgress = 0;
      let timeSec = 0;
      let idleTimeSec = 0;
      let nextIdleSpawn = 0;
      let introElapsed = 2.6;
      let liftVel = 0;
      let liftSpringVel = 0;
      let hoverTarget = 0;
      let animFrameId = 0;
      let lastFrameTime = 0;
      let isVisible = false;
      let isDestroyed = false;
      let isContextLost = false;
      let touchState: { id: number; x: number; y: number; time: number } | null = null;

      let geomInfo = {
        line: 1,
        outer: 0,
        halfX: 1,
        halfY: 1,
        radius: 0,
        reach: 1,
        bend: 0,
        hx: 1,
        hy: 1,
        perimeter: 4,
      };
      const pulsesList: Array<{ at: number; born: number }> = [];
      const idlesList: Array<{ at: number; rate: number; born: number; life: number; gain: number; fade: number }> = [];

      const syncColors = () => {
        let lchA: [number, number, number];
        let lchB: [number, number, number];
        const p = propsRef.current;
        const bg =
          parseColor(p.backgroundColor) ??
          (() => {
            let parent = root.parentElement;
            while (parent) {
              const bgCol = parseColor(win.getComputedStyle(parent).backgroundColor);
              if (bgCol) return bgCol;
              parent = parent.parentElement;
            }
            const txtCol = parseColor(win.getComputedStyle(root).color);
            return txtCol
              ? getLuminance(txtCol) > 0.5
                ? [0.04, 0.04, 0.04]
                : [1, 1, 1]
              : win.matchMedia("(prefers-color-scheme: dark)").matches
              ? [0.04, 0.04, 0.04]
              : [1, 1, 1];
          })();

        const colorsArr = Array.isArray(p.colors) && p.colors.length >= 2 ? p.colors : null;
        const key = [bg.join(","), colorsArr ? colorsArr.join(",") : "", p.color ?? ""].join("|");
        if (key === colorKey) return;
        colorKey = key;

        uniforms.uBack.value.set(bg[0], bg[1], bg[2]);
        uniforms.uInk.value = +(getLuminance(bg as [number, number, number]) > 0.55);

        if (colorsArr) {
          lchA = oklabToLch(srgbToOklab(parseColor(colorsArr[0]) ?? parseColor("#5227FF")!));
          lchB = oklabToLch(srgbToOklab(parseColor(colorsArr[1]) ?? parseColor("#FF9FFC")!));
        } else if (parseColor(p.color)) {
          lchA = oklabToLch(srgbToOklab(parseColor(p.color)!));
          lchB = [Math.min(lchA[0] + 0.05, 0.95), lchA[1], lchA[2] + 0.5];
        } else {
          lchA = oklabToLch(srgbToOklab(parseColor("#5227FF")!));
          lchB = oklabToLch(srgbToOklab(parseColor("#FF9FFC")!));
        }

        if (lchA[1] < 0.02) lchA[2] = lchB[2];
        if (lchB[1] < 0.02) lchB[2] = lchA[2];
        let diffH = lchB[2] - lchA[2];
        diffH = (((diffH + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI;

        uniforms.uLchA.value.set(lchA[0], lchA[1], lchA[2]);
        uniforms.uLchB.value.set(lchB[0], lchB[1], lchA[2] + diffH);
      };

      const calcGeom = () => {
        const p = propsRef.current;
        const line = clamp(numOr(p.lineWidth, 1), 0, 12);
        const minDim = Math.min(widthPx, heightPx);
        const outer = clamp(numOr(p.inset, 0), 0, Math.max(minDim / 2 - line - 4, 0));
        const halfX = Math.max(widthPx / 2 - outer - line / 2, 1);
        const halfY = Math.max(heightPx / 2 - outer - line / 2, 1);
        const minHalf = Math.min(halfX, halfY);
        const radius = clamp(numOr(p.radius, 16) - line / 2, 0, minHalf);

        let reach =
          p.glowWidth !== undefined
            ? numOr(p.glowWidth, 110)
            : p.borderWidth !== undefined
            ? numOr(p.borderWidth, 0.22) * widthPx * 0.7
            : 110;
        if (p.falloff !== undefined) {
          reach *= Math.sqrt(6 / clamp(numOr(p.falloff, 6), 1, 20));
        }
        reach = clamp(reach, 4, 0.5 * minHalf);
        const bend = Math.min(Math.max(radius, 1.75 * reach), minHalf);
        const hx = Math.max(halfX - bend, 0);
        const hy = Math.max(halfY - bend, 0);
        const perimeter = Math.max(4 * (hx + hy) + 2 * Math.PI * bend, 1);

        return { line, outer, halfX, halfY, radius, reach, bend, hx, hy, perimeter };
      };

      const resize = () => {
        const p = propsRef.current;
        const w = Math.round(root.clientWidth);
        const h = Math.round(root.clientHeight);
        if (w < 2 || h < 2) {
          hasSize = false;
          return false;
        }
        const dpr = Math.min(win.devicePixelRatio || 1, clamp(numOr(p.dpr, 2), 0.5, 3));
        if (!hasSize || w !== widthPx || h !== heightPx || renderer.getPixelRatio() !== dpr) {
          hasSize = true;
          widthPx = w;
          heightPx = h;
          renderer.setPixelRatio(dpr);
          renderer.setSize(widthPx, heightPx, false);
          return true;
        }
        return false;
      };

      const getPulseDuration = () => 1.5 / clamp(numOr(propsRef.current.pulseSpeed, 1), 0.2, 4);

      const renderFrame = () => {
        if (!hasSize) return;
        if (performance.now() - lastTimeCheck > 1000) {
          lastTimeCheck = performance.now();
          syncColors();
        }

        const p = propsRef.current;
        geomInfo = calcGeom();
        const perim = geomInfo.perimeter;
        const noiseScaleVal = clamp(numOr(p.noiseScale, 3), 0.2, 12);

        uniforms.uSize.value.set(widthPx, heightPx);
        uniforms.uDpr.value = canvas.width / Math.max(widthPx, 1);
        uniforms.uHalf.value.set(geomInfo.halfX, geomInfo.halfY);
        uniforms.uRadius.value = geomInfo.radius;
        uniforms.uPath.value.set(geomInfo.hx, geomInfo.hy, geomInfo.bend, perim);
        uniforms.uLine.value = geomInfo.line;
        uniforms.uOuter.value = geomInfo.outer;
        uniforms.uGlow.value = 0.6 * clamp(numOr(p.glow, 0.5), 0, 3);
        uniforms.uReach.value = geomInfo.reach;
        uniforms.uNoise.value = clamp(numOr(p.noise ?? p.noiseStrength, 0.6), 0, 1);
        uniforms.uCells.value = Math.max(2, Math.round((perim * noiseScaleVal) / 1800));
        uniforms.uGrains.value = Math.max(3, Math.round((perim * noiseScaleVal) / (3 * 1.3 * geomInfo.reach)));
        uniforms.uOctaves.value = p.noiseOctaves !== undefined ? clamp(Math.round(numOr(p.noiseOctaves, 2)), 1, 3) : 2;

        const driftDist = 34 * animProgress;
        uniforms.uDrift.value.set(driftDist % perim, (1.6 * driftDist) % perim, 0.09 * animProgress, (1.3 * driftDist) % perim);
        uniforms.uPhase.value = ((animProgress * Math.PI * 2) / 70) % (2 * Math.PI);
        uniforms.uExposure.value = 1.5 * (p.gamma !== undefined ? Math.sqrt(clamp(numOr(p.gamma, 2), 0.5, 5) / 2) : 1);
        uniforms.uIntensity.value = clamp(numOr(p.intensity, 1), 0, 4);
        uniforms.uOpacity.value = clamp(numOr(p.opacity, 1), 0, 1);
        uniforms.uGrain.value = clamp(numOr(p.grain, 0), 0, 1);
        uniforms.uSeed.value = Math.floor(60 * timeSec) % 997;
        uniforms.uLift.value = clamp(liftVel, 0, 1.2);

        const halfP = perim / 2;
        if (introElapsed < 2.6) {
          const e = easeInOutCubic(clamp(introElapsed / 1.8, 0, 1));
          const a = easeInOutCubic(clamp((introElapsed - 0.35) / 2.1, 0, 1));
          uniforms.uIntro.value.set(
            geomInfo.hx / perim,
            e * (halfP + 60),
            1.6 * halfP * a,
            smoothstep(0, 0.12, introElapsed) * (1 - smoothstep(1.3, 2.1, introElapsed)) * 0.9
          );
        } else {
          uniforms.uIntro.value.set(0, 1e6, 1e6, 0);
        }

        const pulseDur = getPulseDuration();
        for (let i = 0; i < 8; i++) {
          const pulse = pulsesList[i];
          if (!pulse) {
            pulseUniforms[i].set(0, 0, 0, 0);
            continue;
          }
          const age = timeSec - pulse.born;
          const prog = Math.min(age / pulseDur, 1);
          const travel = 1 - Math.pow(1 - prog, 1.7);
          const headBright = smoothstep(0, 0.05, age) * (1 - 0.3 * prog) * (1 - smoothstep(pulseDur, pulseDur + 0.8, age));
          const glowBright = 0.9 * smoothstep(0.7 * pulseDur, pulseDur, age) * (1 - smoothstep(pulseDur, pulseDur + 1.2, age));
          pulseUniforms[i].set(pulse.at, travel, headBright, glowBright);
        }

        const idleStrengthVal = clamp(numOr(p.idleStrength, 1), 0, 3);
        for (let i = 0; i < 6; i++) {
          const idle = idlesList[i];
          if (!idle) {
            idleUniforms[i].set(0, 0);
            continue;
          }
          const env = Math.pow(Math.sin(Math.PI * clamp((idleTimeSec - idle.born) / idle.life, 0, 1)), 2);
          idleUniforms[i].set(idle.at, env * idle.gain * idle.fade * idleStrengthVal);
        }

        renderer.render(scene, camera);
      };

      const requestFrame = () => {
        if (isDestroyed || isContextLost || !isVisible || animFrameId) return;
        animFrameId = requestAnimationFrame(onFrame);
      };

      const onFrame = (now: number) => {
        animFrameId = 0;
        if (isDestroyed || isContextLost) return;
        const p = propsRef.current;
        const dt = lastFrameTime && now - lastFrameTime < 100 ? clamp((now - lastFrameTime) / 1000, 0, 0.05) : 1 / 60;
        lastFrameTime = now;

        const isAnimated = !p.reduced && !p.paused;
        if (p.reduced || !p.interactive) hoverTarget = 0;

        liftSpringVel += (-10.24 * (liftVel - hoverTarget) - 6.4 * liftSpringVel) * dt;
        liftVel += liftSpringVel * dt;

        if (isAnimated) {
          const spd = clamp(numOr(p.speed, 0.1) / 0.1, 0, 20);
          animProgress += dt * clamp(numOr(p.flowSpeed, 1), 0, 6) * spd * (1 + 1.1 * liftVel);
        }

        timeSec += dt;
        if (introElapsed < 2.6) {
          introElapsed = p.reduced ? 2.6 : introElapsed + dt;
        }

        const idlePulsesCount = p.reduced ? 0 : clamp(Math.round(numOr(p.idlePulses, 3)), 0, 6);
        if (isAnimated) {
          const dtSwell = dt * (1 + 0.6 * liftVel);
          const advance = dtSwell * clamp(numOr(p.idleSpeed, 1), 0, 5) * 0.012;
          idleTimeSec += dtSwell;

          for (let i = 0; i < idlesList.length; i++) {
            const idle = idlesList[i];
            idle.at = wrap01(idle.at + advance * idle.rate);
            idle.fade = i < idlesList.length - idlePulsesCount ? idle.fade * Math.exp(-dtSwell / 0.5) : Math.min(1, idle.fade + 2 * dtSwell);
          }
          for (let i = idlesList.length - 1; i >= 0; i--) {
            if (idleTimeSec - idlesList[i].born > idlesList[i].life || idlesList[i].fade < 0.002) {
              idlesList.splice(i, 1);
            }
          }
          if (introElapsed >= 2.6 && idlesList.length < idlePulsesCount && idleTimeSec >= nextIdleSpawn) {
            const basePos = Math.random();
            let bestPos = basePos;
            let maxMinDist = -1;
            for (let step = 0; step < 16; step++) {
              const cand = wrap01(basePos + step / 16);
              let minDist = 1;
              for (const idle of idlesList) {
                const diff = Math.abs(cand - idle.at);
                minDist = Math.min(minDist, diff, 1 - diff);
              }
              if (minDist > maxMinDist) {
                maxMinDist = minDist;
                bestPos = cand;
              }
            }
            idlesList.push({
              at: bestPos,
              rate: 0.7 + 0.6 * Math.random(),
              born: idleTimeSec,
              life: 8 + 4 * Math.random(),
              gain: 0.75 + 0.25 * Math.random(),
              fade: 1,
            });
            nextIdleSpawn = idleTimeSec + (10 / Math.max(idlePulsesCount, 1)) * (0.6 + 0.4 * Math.random());
          }
        }

        const pulseDur = getPulseDuration();
        for (let i = pulsesList.length - 1; i >= 0; i--) {
          if (timeSec - pulsesList[i].born > pulseDur + 1.25) {
            pulsesList.splice(i, 1);
          }
        }

        renderFrame();

        const springActive = Math.abs(liftVel - hoverTarget) > 0.001 || Math.abs(liftSpringVel) > 0.001;
        if ((isAnimated || springActive || pulsesList.length > 0 || introElapsed < 2.6) && !doc.hidden) {
          animFrameId = requestAnimationFrame(onFrame);
        } else {
          lastFrameTime = 0;
        }
      };

      const addPulse = (pos01: number) => {
        if (pulsesList.length >= 8) pulsesList.shift();
        pulsesList.push({ at: wrap01(pos01), born: timeSec });
      };

      const pointToPerimeter = (px: number, py: number, geom: typeof geomInfo) => {
        const { hx, hy, bend } = geom;
        const quarter = Math.PI / 2;
        const arc = quarter * bend;
        const dx = Math.abs(px) - hx;
        const dy = Math.abs(py) - hy;
        if (dx > 0 && dy > 0) {
          const a = Math.atan2(dy, dx);
          if (px >= 0 && py >= 0) return 2 * hx + (quarter - a) * bend;
          if (px >= 0) return 2 * hx + arc + 2 * hy + a * bend;
          if (py < 0) return 4 * hx + 2 * arc + 2 * hy + (quarter - a) * bend;
          return 4 * hx + 3 * arc + 4 * hy + a * bend;
        }
        if (dy >= dx) return py >= 0 ? px + hx : 3 * hx + 2 * arc + 2 * hy - px;
        return px >= 0 ? 2 * hx + arc + hy - py : 4 * hx + 3 * arc + 3 * hy + py;
      };

      const triggerPulseAtClient = (cx: number, cy: number) => {
        if (!hasSize) return;
        geomInfo = calcGeom();
        const distAlong = pointToPerimeter(cx - widthPx / 2, heightPx / 2 - cy, geomInfo);
        addPulse(distAlong / geomInfo.perimeter);
      };

      const handlePointerClick = (e: PointerEvent) => {
        const p = propsRef.current;
        if (!p.interactive || p.reduced || p.paused) return;
        const rect = root.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0 || !hasSize) return;
        triggerPulseAtClient(((e.clientX - rect.left) / rect.width) * widthPx, ((e.clientY - rect.top) / rect.height) * heightPx);
        requestFrame();
      };

      const onPointerDown = (e: PointerEvent) => {
        const target = e.target as HTMLElement | null;
        if (
          !e.isPrimary ||
          target?.closest?.("a,button,input,textarea,select,label,summary,[role=button],[contenteditable=true]")
        ) {
          return;
        }
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.pointerType === "touch") {
          touchState = { id: e.pointerId, x: e.clientX, y: e.clientY, time: performance.now() };
          return;
        }
        handlePointerClick(e);
      };

      const onPointerUp = (e: PointerEvent) => {
        const prev = touchState;
        touchState = null;
        if (!prev || prev.id !== e.pointerId) return;
        if (Math.hypot(e.clientX - prev.x, e.clientY - prev.y) > 10) return;
        if (performance.now() - prev.time > 600) return;
        handlePointerClick(e);
      };

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const p = propsRef.current;
        hoverTarget = p.interactive && !p.reduced ? 1 : 0;
        requestFrame();
      };

      const onPointerLeave = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        hoverTarget = 0;
        requestFrame();
      };

      const onPointerCancel = () => {
        touchState = null;
      };

      const onVisibilityChange = () => {
        lastFrameTime = 0;
        requestFrame();
      };

      const onContextLost = (e: Event) => {
        e.preventDefault();
        isContextLost = true;
        cancelAnimationFrame(animFrameId);
        animFrameId = 0;
      };

      const onContextRestored = () => {
        isContextLost = false;
        colorKey = "";
        requestFrame();
      };

      const resizeObserver = new ResizeObserver(() => {
        if (resize()) {
          renderFrame();
          requestFrame();
        }
      });

      const intersectionObserver = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          lastFrameTime = 0;
          requestFrame();
        },
        { rootMargin: "120px" }
      );

      root.addEventListener("pointerdown", onPointerDown);
      root.addEventListener("pointerup", onPointerUp);
      root.addEventListener("pointermove", onPointerMove);
      root.addEventListener("pointerleave", onPointerLeave);
      root.addEventListener("pointercancel", onPointerCancel);
      doc.addEventListener("visibilitychange", onVisibilityChange);
      canvas.addEventListener("webglcontextlost", onContextLost);
      canvas.addEventListener("webglcontextrestored", onContextRestored);

      resizeObserver.observe(root);
      intersectionObserver.observe(root);

      if (propsRef.current.intro && !propsRef.current.reduced) {
        introElapsed = 0;
      }
      animProgress = 14 * Number(!!propsRef.current.reduced);

      resize();
      syncColors();

      return {
        sync: () => {
          lastTimeCheck = -10;
          resize();
          lastFrameTime = 0;
          if (!animFrameId && isVisible) {
            renderFrame();
            requestFrame();
          }
        },
        pulse: (x?: number, y?: number) => {
          if (!propsRef.current.reduced && hasSize) {
            if (x !== undefined && y !== undefined && Number.isFinite(x) && Number.isFinite(y)) {
              triggerPulseAtClient(x, y);
            } else {
              addPulse(Math.random());
            }
            requestFrame();
          }
        },
        replay: () => {
          if (!propsRef.current.reduced) {
            introElapsed = 0;
            idlesList.length = 0;
            nextIdleSpawn = idleTimeSec;
            lastFrameTime = 0;
            requestFrame();
          }
        },
        destroy: () => {
          isDestroyed = true;
          cancelAnimationFrame(animFrameId);
          resizeObserver.disconnect();
          intersectionObserver.disconnect();
          root.removeEventListener("pointerdown", onPointerDown);
          root.removeEventListener("pointerup", onPointerUp);
          root.removeEventListener("pointermove", onPointerMove);
          root.removeEventListener("pointerleave", onPointerLeave);
          root.removeEventListener("pointercancel", onPointerCancel);
          doc.removeEventListener("visibilitychange", onVisibilityChange);
          canvas.removeEventListener("webglcontextlost", onContextLost);
          canvas.removeEventListener("webglcontextrestored", onContextRestored);
          scene.remove(mesh);
          geometry.dispose();
          material.dispose();
          renderer.dispose();
          canvas.remove();
        },
      };
    })(rootEl, mountEl, propsRef);

    instanceRef.current = instance;
    return () => {
      instance?.destroy();
      instanceRef.current = null;
    };
  }, []);

  React.useImperativeHandle(
    forwardedRef,
    () => ({
      pulse: (x?: number, y?: number) => instanceRef.current?.pulse(x, y),
      replay: () => instanceRef.current?.replay(),
    }),
    []
  );

  const bgStyle = isTransparentOrEmpty(backgroundColor) ? undefined : backgroundColor;
  const outerRadius =
    Math.max(Number.isFinite(radius) ? radius : 16, 0) + Math.max(Number.isFinite(inset) ? inset : 0, 0);

  return (
    <div
      ref={rootRef}
      className={cn("relative isolate overflow-hidden", className)}
      style={{
        width,
        height,
        borderRadius: outerRadius,
        backgroundColor: bgStyle,
        ...style,
      }}
    >
      <div
        ref={canvasMountRef}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      />
      {children ? <div className="relative z-1 h-full w-full">{children}</div> : null}
    </div>
  );
});

FrameBorder.displayName = "FrameBorder";

export const frameBorderPresets = {
  aurora: {
    colors: ["#5227FF", "#FF9FFC"] as [string, string],
    radius: 16,
    lineWidth: 1,
    inset: 0,
    glow: 0.5,
    glowWidth: 110,
    noise: 0.6,
    noiseScale: 3,
    flowSpeed: 1,
    pulseSpeed: 1,
    idlePulses: 3,
    intensity: 1,
  },
  crimson: {
    colors: ["#C8102E", "#FF4D6D"] as [string, string],
    radius: 24,
    lineWidth: 1.5,
    glow: 0.8,
    glowWidth: 140,
    noise: 0.6,
    noiseScale: 2.8,
    flowSpeed: 1.1,
    pulseSpeed: 1.2,
    idlePulses: 3,
    intensity: 1.2,
  },
  ember: {
    colors: ["#FF7A27", "#FF2D55"] as [string, string],
    radius: 16,
    lineWidth: 1,
    glow: 0.6,
    glowWidth: 120,
    noise: 0.9,
    noiseScale: 3.5,
    flowSpeed: 1.2,
  },
  neon: {
    colors: ["#FF2DCB", "#22D3EE"] as [string, string],
    radius: 12,
    lineWidth: 1.5,
    glow: 0.35,
    glowWidth: 70,
    noise: 0.8,
    noiseScale: 4,
    flowSpeed: 1.6,
    pulseSpeed: 1.4,
    idlePulses: 4,
    intensity: 1.3,
  },
};

export default FrameBorder;
