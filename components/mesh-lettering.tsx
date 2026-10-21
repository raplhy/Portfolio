// @ts-nocheck
"use client";

import * as React from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

export interface MeshLetteringRef {
  gust: (x?: number, y?: number, strength?: number) => void;
  replay: () => void;
}

export interface MeshLetteringProps {
  text?: string;
  fontFamily?: string;
  fontWeight?: number;
  fontSize?: number;
  letterSpacing?: number;
  lineHeight?: number;
  colors?: [string, string];
  sheen?: number;
  gloss?: number;
  iridescence?: number;
  wind?: number;
  windAngle?: number;
  turbulence?: number;
  flow?: number;
  softness?: number;
  drag?: number;
  hold?: number;
  lightAngle?: number;
  lightDrift?: number;
  interactive?: boolean;
  gustStrength?: number;
  gustRadius?: number;
  clickGust?: boolean;
  intro?: boolean;
  introDuration?: number;
  paused?: boolean;
  quality?: number;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const FIXED_DELTA = 1 / 60;
const subscribeReducedMotion = (cb: () => void) => {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

let scratchCtx: CanvasRenderingContext2D | null = null;
const parseCssColor = (colorStr: string, fallback: [number, number, number]): [number, number, number] => {
  if (typeof document === "undefined") return fallback;
  if (!scratchCtx) scratchCtx = document.createElement("canvas").getContext("2d");
  if (!scratchCtx) return fallback;
  scratchCtx.fillStyle = "#010203";
  scratchCtx.fillStyle = colorStr;
  const computed = String(scratchCtx.fillStyle);
  if (computed === "#010203" && colorStr.trim().toLowerCase() !== "#010203") return fallback;
  if (computed.startsWith("#")) {
    const hex = computed.slice(1);
    return [
      parseInt(hex.slice(0, 2), 16) / 255,
      parseInt(hex.slice(2, 4), 16) / 255,
      parseInt(hex.slice(4, 6), 16) / 255,
    ];
  }
  const match = computed.match(/[\d.]+/g);
  return !match || match.length < 3
    ? fallback
    : [Number(match[0]) / 255, Number(match[1]) / 255, Number(match[2]) / 255];
};

const srgbToLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const toLinearRgb = (rgb: [number, number, number]): [number, number, number] => [
  srgbToLinear(rgb[0]),
  srgbToLinear(rgb[1]),
  srgbToLinear(rgb[2]),
];

const vertexShader = `
precision highp float;

uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;

in vec3 position;
in vec3 normal;
in vec2 uv;
in vec3 aTangent;

out vec3 vNormal;
out vec3 vTangent;
out vec3 vWorld;
out vec2 vUv;

void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vNormal = normalize(mat3(modelMatrix) * normal);
  vTangent = normalize(mat3(modelMatrix) * aTangent);
  vWorld = world.xyz;
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const fragmentShader = `
precision highp float;
precision highp int;

uniform sampler2D uMask;
uniform vec3 uSilk;
uniform vec3 uSheenColor;
uniform vec3 uKey;
uniform vec3 uFill;
uniform vec3 uEye;
uniform float uSheen;
uniform float uGloss;
uniform float uIridescence;
uniform float uFront;
uniform float uFrontWidth;
uniform vec2 uWindDir;
uniform vec4 uRestRect;
uniform vec3 uFrontShape;
in vec3 vNormal;
in vec3 vTangent;
in vec3 vWorld;
in vec2 vUv;
out vec4 fragColor;

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

vec3 tonemap(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 rest = vec2(uRestRect.x + vUv.x * uRestRect.z, uRestRect.y - vUv.y * uRestRect.w);
  float across = dot(rest, vec2(-uWindDir.y, uWindDir.x));
  float along = dot(rest, uWindDir) - across * uFrontShape.x + uFrontShape.y * sin(across * uFrontShape.z + 0.7);
  float reveal = clamp((uFront - along) / uFrontWidth, 0.0, 1.0);
  float alpha = smoothstep(0.25, 0.75, texture(uMask, vUv).a) * reveal * reveal * (3.0 - 2.0 * reveal);
  if (alpha < 0.003) discard;
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 v = normalize(uEye - vWorld);
  vec3 t = normalize(vTangent - n * dot(n, vTangent));
  vec3 b = cross(n, t);
  vec3 h = normalize(uKey + v);
  float lit = clamp((dot(n, uKey) + 0.25) / 1.25, 0.0, 1.0);
  float fill = clamp(dot(n, uFill), 0.0, 1.0);
  float facing = clamp(dot(n, v), 0.0, 1.0);
  float th = dot(t, h);
  float bh = dot(b, h);
  float warp = pow(sqrt(max(1.0 - th * th, 0.0)), mix(30.0, 260.0, uGloss));
  float weft = pow(sqrt(max(1.0 - bh * bh, 0.0)), mix(12.0, 80.0, uGloss));
  float broad = pow(sqrt(max(1.0 - th * th, 0.0)), 8.0);
  float exposure = smoothstep(-0.25, 0.35, dot(n, uKey));
  float grazing = pow(1.0 - facing, 2.5);
  vec3 body = mix(uSilk, uSheenColor, clamp(uIridescence * (grazing * 1.6 + weft * 0.5), 0.0, 1.0));
  vec3 color = body * (0.06 + 1.05 * lit * lit + 0.12 * fill);
  color += body * broad * exposure * uSheen * 0.2;
  color = mix(color, uSheenColor, clamp(grazing * 0.3 * uSheen, 0.0, 1.0));
  color = mix(color, uSheenColor, clamp(weft * exposure * uSheen * 0.3, 0.0, 1.0));
  color = mix(color, mix(uSheenColor, vec3(1.0), 0.2) * 1.15, clamp(warp * exposure * uSheen * 0.9, 0.0, 1.0));
  if (!gl_FrontFacing) color *= 0.72;
  fragColor = vec4(encode(tonemap(color)) * alpha, alpha);
}
`;

export const MeshLettering = React.forwardRef<MeshLetteringRef, MeshLetteringProps>(function MeshLettering(
  {
    text = "Feels like air",
    fontFamily = "",
    fontWeight = 800,
    fontSize = 124,
    letterSpacing = -0.01,
    lineHeight = 1,
    colors = ["#7B61FF", "#FFC4F5"],
    sheen = 1,
    gloss = 0.6,
    iridescence = 0.5,
    wind = 1,
    windAngle = 0,
    turbulence = 0.5,
    flow = 1,
    softness = 0.6,
    drag = 0.5,
    hold = 0.5,
    lightAngle = -35,
    lightDrift = 1,
    interactive = true,
    gustStrength = 1,
    gustRadius = 1.2,
    clickGust = true,
    intro = true,
    introDuration = 1.8,
    paused = false,
    quality = 1,
    className,
    style,
    children,
  },
  ref
) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const instanceRef = React.useRef<any>(null);
  const isReduced = React.useSyncExternalStore(subscribeReducedMotion, getReducedMotion, () => false);

  const propsRef = React.useRef({
    text,
    fontFamily,
    fontWeight,
    fontSize,
    letterSpacing,
    lineHeight,
    colors,
    sheen,
    gloss,
    iridescence,
    wind,
    windAngle,
    turbulence,
    flow,
    softness,
    drag,
    hold,
    lightAngle,
    lightDrift,
    interactive,
    gustStrength,
    gustRadius,
    clickGust,
    intro,
    introDuration,
    paused,
    quality,
    reduced: isReduced,
  });

  React.useEffect(() => {
    propsRef.current = {
      text,
      fontFamily,
      fontWeight,
      fontSize,
      letterSpacing,
      lineHeight,
      colors,
      sheen,
      gloss,
      iridescence,
      wind,
      windAngle,
      turbulence,
      flow,
      softness,
      drag,
      hold,
      lightAngle,
      lightDrift,
      interactive,
      gustStrength,
      gustRadius,
      clickGust,
      intro,
      introDuration,
      paused,
      quality,
      reduced: isReduced,
    };
    instanceRef.current?.sync();
  });

  React.useEffect(() => {
    const root = containerRef.current;
    if (typeof window !== "undefined") {
      (window as any).__ML_DEBUG = { rootFound: !!root, step: "useEffect start" };
    }
    if (!root) {
      if (typeof window !== "undefined") (window as any).__ML_DEBUG.step = "no root";
      return;
    }

    const instance = ((container: HTMLElement, currentPropsRef: React.MutableRefObject<any>) => {
      let renderer: THREE.WebGLRenderer;
      const canvas = document.createElement("canvas");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.position = "absolute";
      canvas.style.inset = "0";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      canvas.style.pointerEvents = "none";
      container.prepend(canvas);

      if (typeof window !== "undefined") (window as any).__ML_DEBUG.step = "canvas prepended";

      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          premultipliedAlpha: true,
          antialias: true,
          preserveDrawingBuffer: true,
        });
      } catch (err: any) {
        if (typeof window !== "undefined") (window as any).__ML_DEBUG = { step: "renderer failed", error: err?.message };
        console.error("WebGLRenderer creation failed:", err);
        canvas.remove();
        return null;
      }

      if (typeof window !== "undefined") (window as any).__ML_DEBUG.step = "renderer created, checking webgl2: " + renderer.capabilities.isWebGL2;

      if (!renderer.capabilities.isWebGL2) {
        if (typeof window !== "undefined") (window as any).__ML_DEBUG.step = "not webgl2";
        console.warn("WebGL2 is NOT supported on this renderer!");
        renderer.dispose();
        canvas.remove();
        return null;
      }

      if (typeof window !== "undefined") (window as any).__ML_DEBUG.step = "webgl2 verified";
      console.log("MeshLettering WebGL2 initialized successfully!");
      renderer.setClearColor(0, 0);

      const camera = new THREE.PerspectiveCamera(30, 1, 1, 20000);
      const scene = new THREE.Scene();
      const textCanvas = document.createElement("canvas");
      const maskTexture = new THREE.CanvasTexture(textCanvas);
      maskTexture.flipY = false;
      maskTexture.minFilter = THREE.LinearMipmapLinearFilter;
      maskTexture.magFilter = THREE.LinearFilter;
      maskTexture.generateMipmaps = true;
      maskTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      maskTexture.colorSpace = THREE.SRGBColorSpace;

      const uniforms = {
        uMask: { value: maskTexture },
        uSilk: { value: new THREE.Vector3(0.5, 0.4, 1) },
        uSheenColor: { value: new THREE.Vector3(1, 0.4, 1) },
        uKey: { value: new THREE.Vector3(-0.4, 0.6, 0.7).normalize() },
        uFill: { value: new THREE.Vector3(0.6, -0.3, 0.7).normalize() },
        uEye: { value: new THREE.Vector3(0, 0, 1000) },
        uSheen: { value: 1 },
        uGloss: { value: 0.6 },
        uIridescence: { value: 0.5 },
        uFront: { value: 1e9 },
        uFrontWidth: { value: 100 },
        uWindDir: { value: new THREE.Vector2(1, 0) },
        uRestRect: { value: new THREE.Vector4(0, 0, 1, 1) },
        uFrontShape: { value: new THREE.Vector3(0.3, 0, 1) },
      };

      const material = new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3,
        vertexShader,
        fragmentShader,
        uniforms,
        side: THREE.DoubleSide,
        transparent: true,
        depthTest: true,
        depthWrite: true,
        premultipliedAlpha: true,
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
      });

      let geometry = new THREE.BufferGeometry();
      const mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      scene.add(mesh);

      const bounds = { x0: 0, y0: 0, x1: 0, y1: 0, size: 100 };
      const sim = {
        cols: 0,
        rows: 0,
        count: 0,
        position: new Float32Array(0),
        previous: new Float32Array(0),
        rest: new Float32Array(0),
        normal: new Float32Array(0),
        tangent: new Float32Array(0),
        first: new Uint32Array(0),
        second: new Uint32Array(0),
        length: new Float32Array(0),
        weight: new Float32Array(0),
        spacing: 8,
      };

      let posAttr: THREE.BufferAttribute | null = null;
      let normAttr: THREE.BufferAttribute | null = null;
      let tanAttr: THREE.BufferAttribute | null = null;

      const cursor = { x: 0, y: 0, t: 0, placed: false };
      const ndc = new THREE.Vector2();
      const raycaster = new THREE.Raycaster();
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
      const hit = new THREE.Vector3();

      let layoutKey = "";
      let clientWidth = 1;
      let clientHeight = 1;
      let dpr = 1;
      let simElapsed = 0;
      let accumTime = 0;
      let lightTime = 0;
      let rafId = 0;
      let lastFrameTime = 0;
      let isIntersecting = true;
      let isDestroyed = false;
      let isSizeReady = false;
      let frameCount = 0;
      let isWarmedUp = false;
      let textKey = "";
      const introState = { active: false, time: 0, lo: 0, hi: 1 };
      const loadedFonts = new Set<string>();

      const getFontSpec = (sz: number) => {
        const p = currentPropsRef.current;
        const fam = p.fontFamily || getComputedStyle(container).fontFamily;
        return `${clamp(Math.round(p.fontWeight), 100, 900)} ${sz}px ${fam}`;
      };

      const relayoutText = () => {
        const p = currentPropsRef.current;
        const key = [
          p.text,
          p.fontFamily,
          p.fontWeight,
          p.fontSize,
          p.letterSpacing,
          p.lineHeight,
          Math.round(clientWidth),
          Math.round(clientHeight),
          dpr.toFixed(2),
          p.fontFamily ? "" : getComputedStyle(container).fontFamily,
        ].join("|");

        if (key === layoutKey) return;
        if (!isSizeReady || clientWidth < 10 || clientHeight < 10) return;
        layoutKey = key;

        const ctx = textCanvas.getContext("2d");
        if (!ctx) return;

        const testSpec = getFontSpec(16);
        if (typeof document !== "undefined" && document.fonts?.load && !loadedFonts.has(testSpec)) {
          loadedFonts.add(testSpec);
          document.fonts.load(testSpec).then((res) => {
            if (!isDestroyed && res.length) {
              layoutKey = "";
              if (isSizeReady) render();
            }
          }).catch(() => {});
        }

        const lHeight = clamp(p.lineHeight, 0.7, 2);
        const lSpacing = clamp(p.letterSpacing, -0.2, 1);
        let fSize = clamp(p.fontSize, 12, 600);

        let lines: string[] = [];
        const measure = (str: string) => {
          ctx.font = getFontSpec(fSize);
          ctx.letterSpacing = `${lSpacing * fSize}px`;
          return ctx.measureText(str).width;
        };

        const hasNewlines = p.text.includes("\n");

        if (hasNewlines) {
          lines = p.text.split("\n").map((s: string) => s.trim()).filter(Boolean);
          // Scale font size down if any line exceeds width
          for (let iter = 0; iter < 40; iter++) {
            let maxW = 0;
            lines.forEach((l) => {
              maxW = Math.max(maxW, measure(l));
            });
            if (maxW <= 0.85 * clientWidth && lines.length * fSize * lHeight <= 0.75 * clientHeight) {
              break;
            }
            fSize *= 0.94;
          }
        } else {
          const words = p.text.split(/\s+/).filter(Boolean);
          for (let iter = 0; iter < 40; iter++) {
            lines = [];
            let cur = "";
            let fits = true;
            for (const w of words) {
              if (measure(w) > 0.8 * clientWidth) {
                fits = false;
                break;
              }
              const candidate = cur ? `${cur} ${w}` : w;
              if (cur && measure(candidate) > 0.8 * clientWidth) {
                lines.push(cur);
                cur = w;
              } else {
                cur = candidate;
              }
            }
            if (cur) lines.push(cur);
            if (fits && lines.length * fSize * lHeight <= 0.66 * clientHeight) break;
            fSize *= 0.94;
          }
        }

        let maxLineWidth = 0;
        lines.forEach((l) => {
          maxLineWidth = Math.max(maxLineWidth, measure(l));
        });

        const totalTextHeight = Math.max(1, lines.length) * fSize * lHeight;
        const pad = 0.25 * fSize;

        bounds.size = fSize;
        bounds.x0 = -maxLineWidth / 2 - pad;
        bounds.x1 = maxLineWidth / 2 + pad;
        bounds.y0 = -totalTextHeight / 2 - pad;
        bounds.y1 = totalTextHeight / 2 + pad;

        const w = bounds.x1 - bounds.x0;
        const h = bounds.y1 - bounds.y0;
        const scaleK = Math.min(1.5 * dpr, 3);

        textCanvas.width = Math.max(1, Math.ceil(w * scaleK));
        textCanvas.height = Math.max(1, Math.ceil(h * scaleK));

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, textCanvas.width, textCanvas.height);
        ctx.setTransform(scaleK, 0, 0, scaleK, 0, 0);
        ctx.font = getFontSpec(fSize);
        ctx.letterSpacing = `${lSpacing * fSize}px`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffffff";

        lines.forEach((line, idx) => {
          const yOffset = ((lines.length - 1) / 2 - idx) * fSize * lHeight;
          ctx.fillText(line, -bounds.x0 + (lSpacing * fSize) / 2, bounds.y1 - yOffset);
        });

        maskTexture.dispose();
        maskTexture.needsUpdate = true;

        // Build Cloth Grid Geometry
        const margin = 0.35 * bounds.size;
        const xMin = bounds.x0 - margin;
        const xMax = bounds.x1 + margin;
        const yMin = bounds.y0 - margin;
        const yMax = bounds.y1 + margin;
        const widthSpan = xMax - xMin;
        const heightSpan = yMax - yMin;

        let stepSize = clamp(0.075 * bounds.size, 6, 16);
        while ((widthSpan / stepSize + 1) * (heightSpan / stepSize + 1) > 4200) {
          stepSize *= 1.08;
        }

        const cols = Math.max(4, Math.round(widthSpan / stepSize) + 1);
        const rows = Math.max(4, Math.round(heightSpan / stepSize) + 1);
        const count = cols * rows;
        const stepX = widthSpan / (cols - 1);
        const stepY = heightSpan / (rows - 1);

        const posArr = new Float32Array(3 * count);
        const restArr = new Float32Array(2 * count);
        const uvArr = new Float32Array(2 * count);

        const spanW = bounds.x1 - bounds.x0;
        const spanH = bounds.y1 - bounds.y0;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            const x = xMin + c * stepX;
            const y = yMax - r * stepY;
            posArr[3 * idx] = x;
            posArr[3 * idx + 1] = y;
            restArr[2 * idx] = x;
            restArr[2 * idx + 1] = y;
            uvArr[2 * idx] = (x - bounds.x0) / spanW;
            uvArr[2 * idx + 1] = (bounds.y1 - y) / spanH;
          }
        }

        const firstList: number[] = [];
        const secondList: number[] = [];
        const lengthList: number[] = [];
        const weightList: number[] = [];

        const addConstraint = (i1: number, i2: number, w: number) => {
          firstList.push(i1);
          secondList.push(i2);
          lengthList.push(
            Math.hypot(restArr[2 * i1] - restArr[2 * i2], restArr[2 * i1 + 1] - restArr[2 * i2 + 1])
          );
          weightList.push(w);
        };

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            if (c + 1 < cols) addConstraint(idx, idx + 1, 1);
            if (r + 1 < rows) addConstraint(idx, idx + cols, 1);
            if (c + 1 < cols && r + 1 < rows) {
              addConstraint(idx, idx + cols + 1, 0.7);
              addConstraint(idx + 1, idx + cols, 0.7);
            }
            if (c + 2 < cols) addConstraint(idx, idx + 2, -1);
            if (r + 2 < rows) addConstraint(idx, idx + 2 * cols, -1);
          }
        }

        const indices: number[] = [];
        for (let r = 0; r < rows - 1; r++) {
          for (let c = 0; c < cols - 1; c++) {
            const idx = r * cols + c;
            indices.push(idx, idx + cols, idx + 1, idx + 1, idx + cols, idx + cols + 1);
          }
        }

        sim.cols = cols;
        sim.rows = rows;
        sim.count = count;
        sim.position = posArr;
        sim.previous = posArr.slice();
        sim.rest = restArr;
        sim.normal = new Float32Array(3 * count);
        sim.tangent = new Float32Array(3 * count);
        sim.first = Uint32Array.from(firstList);
        sim.second = Uint32Array.from(secondList);
        sim.length = Float32Array.from(lengthList);
        sim.weight = Float32Array.from(weightList);
        sim.spacing = Math.min(stepX, stepY);

        const newGeo = new THREE.BufferGeometry();
        posAttr = new THREE.BufferAttribute(posArr, 3);
        posAttr.setUsage(THREE.DynamicDrawUsage);
        normAttr = new THREE.BufferAttribute(sim.normal, 3);
        normAttr.setUsage(THREE.DynamicDrawUsage);
        tanAttr = new THREE.BufferAttribute(sim.tangent, 3);
        tanAttr.setUsage(THREE.DynamicDrawUsage);

        newGeo.setAttribute("position", posAttr);
        newGeo.setAttribute("normal", normAttr);
        newGeo.setAttribute("aTangent", tanAttr);
        newGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
        newGeo.setIndex(
          count > 65535 ? new THREE.Uint32BufferAttribute(indices, 1) : new THREE.Uint16BufferAttribute(indices, 1)
        );

        geometry.dispose();
        geometry = newGeo;
        mesh.geometry = newGeo;

        simElapsed = 0;
        accumTime = 0;
        isWarmedUp = false;

        const curText = [
          p.text,
          p.fontFamily,
          p.fontWeight,
          p.fontSize,
          p.letterSpacing,
          p.lineHeight,
        ].join("|");
        if (curText !== textKey) {
          textKey = curText;
          if (p.intro && !p.reduced && !p.paused) {
            triggerIntro();
          }
        }

        recomputeNormals();
      };

      const getWindDirection = (): [number, number] => {
        const rad = (clamp(currentPropsRef.current.windAngle, -180, 180) * Math.PI) / 180;
        return [Math.cos(rad), Math.sin(rad)];
      };

      const waveFrontDist = (x: number, y: number, nx: number, ny: number) => {
        const across = -x * ny + y * nx;
        return (
          x * nx +
          y * ny -
          0.3 * across +
          0.22 * bounds.size * Math.sin((across * Math.PI * 2) / (2.4 * bounds.size) + 0.7)
        );
      };

      const triggerIntro = () => {
        const [nx, ny] = getWindDirection();
        const corners = [
          waveFrontDist(bounds.x0, bounds.y0, nx, ny),
          waveFrontDist(bounds.x1, bounds.y0, nx, ny),
          waveFrontDist(bounds.x0, bounds.y1, nx, ny),
          waveFrontDist(bounds.x1, bounds.y1, nx, ny),
        ];
        introState.lo = Math.min(...corners) - 0.22 * bounds.size;
        introState.hi = Math.max(...corners) + 0.22 * bounds.size;
        introState.time = 0;
        introState.active = true;
      };

      const getIntroFront = () => {
        if (!introState.active) return Infinity;
        const dur = clamp(currentPropsRef.current.introDuration, 0.2, 8);
        const norm = (1 - Math.cos(Math.PI * clamp(introState.time / dur, 0, 1))) / 2;
        const w = 0.8 * bounds.size;
        return introState.lo - 0.4 * w + norm * (introState.hi - introState.lo + 1.4 * w);
      };

      const stepVerletPhysics = () => {
        const p = currentPropsRef.current;
        const { cols, rows, count, position: pos, previous: prev, rest, first, second, length: len, weight } = sim;
        if (!count) return;

        simElapsed += FIXED_DELTA;
        const sz = bounds.size;
        const rad = (clamp(p.windAngle, -180, 180) * Math.PI) / 180;
        const cosW = Math.cos(rad);
        const sinW = Math.sin(rad);
        const windScale = clamp(p.wind, 0, 3) * sz * 0.0034;
        const turb = clamp(p.turbulence, 0, 1);
        const flowSpd = clamp(p.flow, 0, 4);
        const timeScale = simElapsed * flowSpd;

        const kFreq1 = (2 * Math.PI) / (4.2 * sz);
        const kFreq2 = (2 * Math.PI) / (2.3 * sz);
        const kFreq3 = (2 * Math.PI) / (6.5 * sz);

        const damping = 1 - (0.012 + 0.05 * clamp(p.drag, 0, 1));
        const holdX = 0.001 + 0.006 * clamp(p.hold, 0, 1);
        const holdZ = 0.0018 + 0.009 * clamp(p.hold, 0, 1);

        const frontPos = getIntroFront();
        const frontWidth = 0.8 * sz;
        const frontDisplace = 0.32 * sz;

        for (let i = 0; i < count; i++) {
          const idx3 = 3 * i;
          const idx2 = 2 * i;
          const px = pos[idx3];
          const py = pos[idx3 + 1];
          const pz = pos[idx3 + 2];

          const along = rest[idx2] * cosW + rest[idx2 + 1] * sinW;
          const across = -rest[idx2] * sinW + rest[idx2 + 1] * cosW;

          const wave =
            (0.62 * Math.sin(along * kFreq1 - 1.1 * timeScale) +
              0.38 * Math.sin(along * kFreq2 + across * kFreq2 * 0.45 - 1.7 * timeScale + 1.3) * (0.4 + turb) +
              0.3 * Math.sin(across * kFreq3 - 0.6 * timeScale + 2.1) * turb) *
            windScale;

          const windPushX = cosW * windScale * 0.08;
          const windPushY = sinW * windScale * 0.08;

          const vx = (px - prev[idx3]) * damping;
          const vy = (py - prev[idx3 + 1]) * damping;
          const vz = (pz - prev[idx3 + 2]) * damping;

          prev[idx3] = px;
          prev[idx3 + 1] = py;
          prev[idx3 + 2] = pz;

          pos[idx3] = px + vx + windPushX + (rest[idx2] - px) * holdX;
          pos[idx3 + 1] = py + vy + windPushY + (rest[idx2 + 1] - py) * holdX;
          pos[idx3 + 2] = pz + vz + wave - pz * holdZ;

          if (frontPos !== Infinity) {
            const dist = (frontPos - waveFrontDist(rest[idx2], rest[idx2 + 1], cosW, sinW) - 0.55 * frontWidth) / (0.5 * frontWidth);
            const bell = Math.exp(-dist * dist);
            if (bell > 0.01) {
              pos[idx3 + 2] += (frontDisplace * bell - pos[idx3 + 2]) * 0.1 * bell;
            }
          }
        }

        const relaxBending = 0.32 + 0.6 * (1 - clamp(p.softness, 0, 1));
        for (let iter = 0; iter < 4; iter++) {
          for (let e = 0; e < first.length; e++) {
            const i1 = 3 * first[e];
            const i2 = 3 * second[e];
            const dx = pos[i2] - pos[i1];
            const dy = pos[i2 + 1] - pos[i1 + 1];
            const dz = pos[i2 + 2] - pos[i1 + 2];
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
            const w = weight[e] < 0 ? relaxBending : weight[e];
            const factor = ((dist - len[e]) / dist) * 0.5 * w;
            pos[i1] += dx * factor;
            pos[i1 + 1] += dy * factor;
            pos[i1 + 2] += dz * factor;
            pos[i2] -= dx * factor;
            pos[i2 + 1] -= dy * factor;
            pos[i2 + 2] -= dz * factor;
          }
        }
      };

      const recomputeNormals = () => {
        const { cols, rows, position: pos, normal, tangent } = sim;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            const leftIdx = (r * cols + Math.max(0, c - 1)) * 3;
            const rightIdx = (r * cols + Math.min(cols - 1, c + 1)) * 3;
            const topIdx = (Math.max(0, r - 1) * cols + c) * 3;
            const bottomIdx = (Math.min(rows - 1, r + 1) * cols + c) * 3;

            const dxX = pos[rightIdx] - pos[leftIdx];
            const dxY = pos[rightIdx + 1] - pos[leftIdx + 1];
            const dxZ = pos[rightIdx + 2] - pos[leftIdx + 2];

            const dyX = pos[topIdx] - pos[bottomIdx];
            const dyY = pos[topIdx + 1] - pos[bottomIdx + 1];
            const dyZ = pos[topIdx + 2] - pos[bottomIdx + 2];

            let nx = dxY * dyZ - dxZ * dyY;
            let ny = dxZ * dyX - dxX * dyZ;
            let nz = dxX * dyY - dxY * dyX;
            const nLen = Math.hypot(nx, ny, nz) || 1;
            nx /= nLen;
            ny /= nLen;
            nz /= nLen;

            const tLen = Math.hypot(dxX, dxY, dxZ) || 1;
            normal[3 * idx] = nx;
            normal[3 * idx + 1] = ny;
            normal[3 * idx + 2] = nz;
            tangent[3 * idx] = dxX / tLen;
            tangent[3 * idx + 1] = dxY / tLen;
            tangent[3 * idx + 2] = dxZ / tLen;
          }
        }
        if (posAttr) posAttr.needsUpdate = true;
        if (normAttr) normAttr.needsUpdate = true;
        if (tanAttr) tanAttr.needsUpdate = true;
      };

      const applyGust = (cx: number, cy: number, vx: number, vy: number, strength: number) => {
        const p = currentPropsRef.current;
        const { cols, rows, position: pos, previous: prev, rest } = sim;
        if (!sim.count) return;

        const radius = clamp(p.gustRadius, 0.1, 3) * bounds.size;
        const vLen = Math.hypot(vx, vy);
        const dirX = vLen > 0 ? vx / vLen : 0;
        const dirY = vLen > 0 ? vy / vLen : 0;

        const colMin = Math.max(0, Math.floor((cx - radius - rest[0]) / sim.spacing));
        const colMax = Math.min(cols - 1, Math.ceil((cx + radius - rest[0]) / sim.spacing));
        const rowMin = Math.max(0, Math.floor((rest[1] - (cy + radius)) / sim.spacing));
        const rowMax = Math.min(rows - 1, Math.ceil((rest[1] - (cy - radius)) / sim.spacing));

        for (let r = rowMin; r <= rowMax; r++) {
          for (let c = colMin; c <= colMax; c++) {
            const idx = r * cols + c;
            const d = Math.hypot(pos[3 * idx] - cx, pos[3 * idx + 1] - cy);
            if (d > radius) continue;
            const norm = 1 - d / radius;
            const impulse = norm * norm * (3 - 2 * norm) * strength;
            prev[3 * idx + 2] += impulse * bounds.size * 0.022;
            prev[3 * idx] -= dirX * impulse * bounds.size * 0.004;
            prev[3 * idx + 1] -= dirY * impulse * bounds.size * 0.004;
          }
        }
      };

      const render = () => {
        if (!isSizeReady) return;
        relayoutText();

        const p = currentPropsRef.current;
        const colSilk = toLinearRgb(parseCssColor(p.colors[0], [0.72, 0.65, 1]));
        const colSheen = toLinearRgb(parseCssColor(p.colors[1], [1, 0.62, 0.99]));

        uniforms.uSilk.value.set(colSilk[0], colSilk[1], colSilk[2]);
        uniforms.uSheenColor.value.set(colSheen[0], colSheen[1], colSheen[2]);
        uniforms.uSheen.value = clamp(p.sheen, 0, 2);
        uniforms.uGloss.value = clamp(p.gloss, 0, 1);
        uniforms.uIridescence.value = clamp(p.iridescence, 0, 1);

        const lAngle =
          (clamp(p.lightAngle, -180, 180) * Math.PI) / 180 +
          0.4 * Math.sin(0.27 * lightTime) +
          0.2 * Math.sin(0.13 * lightTime + 0.7);

        uniforms.uKey.value.set(0.62 * Math.sin(lAngle), 0.62 * Math.cos(lAngle), 0.72).normalize();
        uniforms.uFill.value.set(-(0.5 * Math.sin(lAngle)), -(0.4 * Math.cos(lAngle)), 0.76).normalize();

        const [wx, wy] = getWindDirection();
        uniforms.uWindDir.value.set(wx, wy);
        uniforms.uFront.value = Math.min(getIntroFront(), 1e9);
        uniforms.uFrontWidth.value = 0.8 * bounds.size;
        uniforms.uFrontShape.value.set(0.3, 0.22 * bounds.size, (2 * Math.PI) / (2.4 * bounds.size));
        uniforms.uRestRect.value.set(bounds.x0, bounds.y1, bounds.x1 - bounds.x0, bounds.y1 - bounds.y0);
        uniforms.uEye.value.copy(camera.position);

        renderer.setRenderTarget(null);
        renderer.clear();
        renderer.render(scene, camera);
      };

      const isSimActive = () => {
        const p = currentPropsRef.current;
        return !p.reduced && !p.paused;
      };

      const warmupSim = () => {
        if (!isWarmedUp && sim.count) {
          isWarmedUp = true;
          for (let i = 0; i < 150; i++) stepVerletPhysics();
          recomputeNormals();
        }
      };

      const loop = (now: number) => {
        rafId = 0;
        if (isDestroyed) return;

        const dt = Math.min(0.1, Math.max(0, (now - lastFrameTime) / 1000));
        lastFrameTime = now;

        if (++frameCount % 30 === 0 && (Math.abs(container.clientWidth - clientWidth) > 1 || Math.abs(container.clientHeight - clientHeight) > 1)) {
          resize();
        }

        if (isSizeReady) relayoutText();

        if (isSimActive()) {
          lightTime += dt * clamp(currentPropsRef.current.lightDrift, 0, 4);
          if (introState.active) {
            introState.time += dt;
            if (introState.time > clamp(currentPropsRef.current.introDuration, 0.2, 8) + 0.3) {
              introState.active = false;
            }
          }
          accumTime += dt;
          let steps = 0;
          while (accumTime >= FIXED_DELTA && steps < 4) {
            stepVerletPhysics();
            accumTime -= FIXED_DELTA;
            steps++;
          }
          if (steps === 4) accumTime = 0;
          if (steps > 0) recomputeNormals();
        } else {
          warmupSim();
        }

        render();

        if (isIntersecting && !document.hidden && isSimActive()) {
          rafId = requestAnimationFrame(loop);
        }
      };

      const requestFrame = () => {
        if (!isDestroyed && !rafId && isIntersecting) {
          lastFrameTime = performance.now();
          rafId = requestAnimationFrame(loop);
        }
      };

      const resize = () => {
        const rect = container.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) {
          isSizeReady = false;
          return;
        }
        isSizeReady = true;
        clientWidth = rect.width;
        clientHeight = rect.height;
        dpr = Math.min(window.devicePixelRatio || 1, 2) * clamp(currentPropsRef.current.quality, 0.25, 1);

        renderer.setPixelRatio(dpr);
        renderer.setSize(clientWidth, clientHeight, false);

        camera.fov = 30;
        camera.aspect = clientWidth / clientHeight;
        camera.position.set(0, 0, clientHeight / 2 / Math.tan((camera.fov * Math.PI) / 360));
        camera.near = 0.05 * camera.position.z;
        camera.far = 4 * camera.position.z;
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();

        render();
        requestFrame();
      };

      const clientToWorld = (cx: number, cy: number): [number, number] | null => {
        const rect = container.getBoundingClientRect();
        ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -(((cy - rect.top) / rect.height) * 2 - 1));
        raycaster.setFromCamera(ndc, camera);
        return raycaster.ray.intersectPlane(plane, hit) ? [hit.x, hit.y] : null;
      };

      const onPointerMove = (e: PointerEvent) => {
        const p = currentPropsRef.current;
        const wPos = clientToWorld(e.clientX, e.clientY);
        if (!wPos) return;

        const now = performance.now();
        if (p.interactive && isSimActive() && cursor.placed && now - cursor.t < 120) {
          const dt = Math.max((now - cursor.t) / 1000, 1 / 240);
          const vx = (wPos[0] - cursor.x) / dt;
          const vy = (wPos[1] - cursor.y) / dt;
          const speed = Math.hypot(vx, vy);
          const gust = clamp(p.gustStrength, 0, 3) * Math.min(1, speed / 2200) * Math.min(1, 60 * dt) * 0.7;
          if (gust > 0.002) {
            applyGust(wPos[0], wPos[1], vx, vy, gust);
          }
          requestFrame();
        }
        cursor.x = wPos[0];
        cursor.y = wPos[1];
        cursor.t = now;
        cursor.placed = true;
      };

      const onPointerDown = (e: PointerEvent) => {
        const p = currentPropsRef.current;
        if (!p.interactive || !p.clickGust || !isSimActive() || (e.pointerType === "mouse" && e.button !== 0)) return;
        const wPos = clientToWorld(e.clientX, e.clientY);
        if (wPos) {
          applyGust(wPos[0], wPos[1], 0, 0, 0.8 * clamp(p.gustStrength, 0, 3));
          requestFrame();
        }
      };

      const onPointerLeave = () => {
        cursor.placed = false;
      };

      container.addEventListener("pointermove", onPointerMove);
      container.addEventListener("pointerdown", onPointerDown);
      container.addEventListener("pointerleave", onPointerLeave);

      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);

      const intersectionObserver = new IntersectionObserver(
        (entries) => {
          isIntersecting = entries.some((e) => e.isIntersecting);
          if (isIntersecting) requestFrame();
        },
        { rootMargin: "80px" }
      );
      intersectionObserver.observe(container);

      const onVisibilityChange = () => {
        if (!document.hidden) requestFrame();
      };
      document.addEventListener("visibilitychange", onVisibilityChange);

      if (typeof document !== "undefined" && document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (!isDestroyed) {
            layoutKey = "";
            if (isSizeReady) render();
          }
        }).catch(() => {});
      }

      const onContextLost = (e: Event) => e.preventDefault();
      canvas.addEventListener("webglcontextlost", onContextLost);

      resize();

      return {
        sync: () => {
          const targetDpr = Math.min(window.devicePixelRatio || 1, 2) * clamp(currentPropsRef.current.quality, 0.25, 1);
          if (!isSizeReady || Math.abs(targetDpr - dpr) > 0.001) {
            resize();
          } else {
            if (!isSimActive()) {
              introState.active = false;
              relayoutText();
              warmupSim();
            }
            render();
          }
          requestFrame();
        },
        destroy: () => {
          console.log("MeshLettering destroyed!");
          isDestroyed = true;
          cancelAnimationFrame(rafId);
          container.removeEventListener("pointermove", onPointerMove);
          container.removeEventListener("pointerdown", onPointerDown);
          container.removeEventListener("pointerleave", onPointerLeave);
          document.removeEventListener("visibilitychange", onVisibilityChange);
          canvas.removeEventListener("webglcontextlost", onContextLost);
          resizeObserver.disconnect();
          intersectionObserver.disconnect();
          maskTexture.dispose();
          geometry.dispose();
          material.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
          canvas.remove();
        },
        replay: () => {
          if (isSimActive() && isSizeReady) {
            relayoutText();
            triggerIntro();
            requestFrame();
          }
        },
        gust: (x = 0.5, y = 0.5, strength = 1) => {
          if (isSimActive() && isSizeReady) {
            relayoutText();
            applyGust(
              bounds.x0 + clamp(x, 0, 1) * (bounds.x1 - bounds.x0),
              bounds.y1 - clamp(y, 0, 1) * (bounds.y1 - bounds.y0),
              0,
              0,
              1.6 * clamp(strength, 0, 3)
            );
            requestFrame();
          }
        },
      };
    })(root, propsRef);

    instanceRef.current = instance;
    if (typeof window !== "undefined") (window as any).__ML_DEBUG.step = "instance created";
    return () => {
      if (typeof window !== "undefined") (window as any).__ML_DEBUG_UNMOUNT = ((window as any).__ML_DEBUG_UNMOUNT || 0) + 1;
      instance?.destroy();
      instanceRef.current = null;
    };
  }, []);

  React.useImperativeHandle(
    ref,
    () => ({
      gust: (x = 0.5, y = 0.5, strength = 1) => instanceRef.current?.gust(x, y, strength),
      replay: () => instanceRef.current?.replay(),
    }),
    []
  );

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={text}
      className={cn("relative isolate h-full w-full overflow-hidden", className)}
      style={{ touchAction: "pan-y", ...style }}
    >
      {children ? <div className="relative z-10 h-full w-full">{children}</div> : null}
    </div>
  );
});

MeshLettering.displayName = "MeshLettering";

export const meshLetteringPresets = {
  crimson: {
    dark: ["#C8102E", "#FF4D6D"] as [string, string],
    light: ["#E21B3C", "#FFD0D8"] as [string, string],
    sheen: 1.1,
    gloss: 0.65,
    iridescence: 0.55,
    wind: 1.1,
    turbulence: 0.5,
    softness: 0.6,
  },
  violet: {
    dark: ["#7B61FF", "#FFC4F5"] as [string, string],
    light: ["#5B3DF5", "#B69CFF"] as [string, string],
    sheen: 1,
    gloss: 0.6,
    iridescence: 0.5,
    wind: 1,
    turbulence: 0.5,
    softness: 0.6,
  },
  rose: {
    dark: ["#FF5FB8", "#FFE1F3"] as [string, string],
    light: ["#D63A93", "#F59AD0"] as [string, string],
    sheen: 1,
    gloss: 0.6,
    iridescence: 0.4,
    wind: 1,
    turbulence: 0.5,
    softness: 0.6,
  },
  midnight: {
    dark: ["#4A5299", "#D7DDFF"] as [string, string],
    light: ["#1E2147", "#8F9BE8"] as [string, string],
    sheen: 1,
    gloss: 0.75,
    iridescence: 0.7,
    wind: 1,
    turbulence: 0.5,
    softness: 0.6,
  },
  champagne: {
    dark: ["#C9A46A", "#FFF1D6"] as [string, string],
    light: ["#8C6A31", "#D9B97A"] as [string, string],
    sheen: 1,
    gloss: 0.5,
    iridescence: 0.3,
    wind: 1,
    turbulence: 0.5,
    softness: 0.6,
  },
  banner: {
    dark: ["#7B61FF", "#FFC4F5"] as [string, string],
    light: ["#5B3DF5", "#B69CFF"] as [string, string],
    sheen: 1,
    gloss: 0.6,
    iridescence: 0.5,
    wind: 1.9,
    turbulence: 0.8,
    softness: 0.8,
  },
};

export default MeshLettering;
