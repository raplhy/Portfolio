"use client";

import NextImage from "next/image";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  PlaneGeometry,
  InstancedBufferGeometry,
  InstancedBufferAttribute,
  DynamicDrawUsage,
  Color,
  DataArrayTexture,
  ShaderMaterial,
  Mesh,
  Vector2,
  RGBAFormat,
  UnsignedByteType,
  SRGBColorSpace,
  LinearMipmapLinearFilter,
  LinearFilter,
  ClampToEdgeWrapping,
} from "three";
import { cn } from "@/lib/utils";

export interface SpinShutterItem {
  src: string;
  alt?: string;
  title?: string;
  subtitle?: string;
  href?: string;
}

export interface SpinShutterHandle {
  next: () => void;
  previous: () => void;
  show: (index: number) => void;
  release: () => void;
  replay: () => void;
}

export interface SpinShutterProps {
  items?: SpinShutterItem[];
  count?: number;
  startIndex?: number;
  aspect?: number;
  size?: number;
  radius?: number;
  tilt?: number;
  roll?: number;
  distance?: number;
  scale?: number;
  cluster?: number;
  spread?: number;
  speed?: number;
  aperture?: number;
  haze?: number;
  shadow?: number;
  intro?: boolean;
  pauseOnHover?: boolean;
  draggable?: boolean;
  wheel?: boolean;
  captions?: boolean;
  backgroundColor?: string;
  paused?: boolean;
  dpr?: number;
  ariaLabel?: string;
  onFocusChange?: (item: SpinShutterItem, index: number) => void;
  onSelect?: (item: SpinShutterItem, index: number) => void;
  className?: string;
  style?: CSSProperties;
}

const TAU = 2 * Math.PI;

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

const smoothstep = (min: number, max: number, val: number) => {
  const t = clamp((val - min) / (max - min), 0, 1);
  return t * t * (3 - 2 * t);
};

const normalizeAngle = (a: number) =>
  ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;

const subscribeReducedMotion = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

const getReducedMotionSnapshot = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const parseHex = (hexStr: string): [number, number, number] | null => {
  const clean = hexStr.trim().replace("#", "");
  if (!/^[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(clean)) return null;
  const full = clean.length === 3 ? clean.replace(/./g, (c) => c + c) : clean;
  return [0, 2, 4].map(
    (offset) => parseInt(full.slice(offset, offset + 2), 16) / 255
  ) as [number, number, number];
};

const spring = (
  pos: number,
  vel: number,
  target: number,
  dt: number,
  damping: number,
  freq: number
): [number, number] => {
  const w = TAU / Math.max(damping, 0.02);
  const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
  const subDt = dt / steps;
  let v = vel;
  let p = pos;
  for (let i = 0; i < steps; i++) {
    v += (w * w * (target - p) - 2 * freq * w * v) * subDt;
    p += v * subDt;
  }
  return [p, v];
};

const VERT_SHADER = `
attribute vec4 iRect;
attribute vec4 iLook;
attribute vec4 iShape;
uniform vec2 uView;
varying vec2 vLocal;
varying vec4 vRect;
varying vec4 vLook;
varying vec4 vShape;

void main() {
  float shadowReach = iShape.y > 0.001 ? iRect.w * 0.42 : 0.0;
  vec2 halfSize = iRect.zw + iLook.x * 1.4 + 2.0 + shadowReach;
  vec2 local = position.xy * halfSize;
  vec2 px = iRect.xy + local;
  gl_Position = vec4(px / uView * 2.0 - 1.0, 0.0, 1.0);
  vLocal = local;
  vRect = iRect;
  vLook = iLook;
  vShape = iShape;
}
`;

const FRAG_SHADER = `
precision highp float;
precision highp sampler2DArray;

uniform sampler2DArray uImages;
uniform float uLayerSize;
uniform float uFade[32];
uniform vec3 uBackground;
uniform vec3 uPlaceholder;
uniform float uDpr;
varying vec2 vLocal;
varying vec4 vRect;
varying vec4 vLook;
varying vec4 vShape;

const vec2 DISC[8] = vec2[8](
  vec2(0.2500, 0.0000), vec2(-0.3193, 0.2925), vec2(0.0489, -0.5569), vec2(0.4024, 0.5249),
  vec2(-0.7385, -0.1306), vec2(0.6996, -0.4450), vec2(-0.2340, 0.8705), vec2(-0.4463, -0.8593)
);

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 halfSize = vRect.zw;
  float radius = min(vShape.x, min(halfSize.x, halfSize.y));
  float blur = vLook.x;
  float alpha = vLook.y;
  int layer = int(vLook.z + 0.5);
  float soft = max(0.7 / uDpr, blur * 0.85);
  float sd = roundBox(vLocal, halfSize, radius);
  float coverage = 1.0 - smoothstep(-soft, soft, sd);

  vec2 uv = vLocal / (2.0 * halfSize);
  vec2 tuv = vec2(uv.x + 0.5, 0.5 - uv.y);
  vec2 gx = dFdx(tuv);
  vec2 gy = dFdy(tuv);
  vec4 tex;
  if (blur < 0.45) {
    tex = textureGrad(uImages, vec3(tuv, float(layer)), gx, gy);
  } else {
    vec2 reach = blur / (2.0 * halfSize);
    float texels = blur / (2.0 * halfSize.y) * uLayerSize;
    float lod = log2(max(texels * 0.55, 1.0));
    vec4 c = textureLod(uImages, vec3(tuv, float(layer)), lod);
    vec4 sum = c * c * 0.2;
    for (int k = 0; k < 8; k++) {
      vec4 s = textureLod(uImages, vec3(tuv + DISC[k] * reach * vec2(1.0, -1.0), float(layer)), lod);
      sum += s * s * 0.1;
    }
    tex = sqrt(sum);
  }
  vec3 color = tex.rgb;
  color = mix(uPlaceholder, color, uFade[layer]);
  color = mix(color, uBackground, vLook.w);

  vec4 result = vec4(color * tex.a, tex.a) * coverage * alpha;
  if (vShape.y > 0.001) {
    float drop = halfSize.y * 0.1 + 2.0;
    float spread = halfSize.y * 0.22 + blur;
    float shadowDistance = roundBox(vLocal + vec2(0.0, drop), halfSize * vec2(0.9, 0.86), radius);
    float shade = vShape.y * (1.0 - smoothstep(-spread, spread, shadowDistance)) * alpha * 0.5;
    result += vec4(0.0, 0.0, 0.0, shade) * (1.0 - result.a);
  }
  if (result.a < 0.002) discard;
  gl_FragColor = result;
}
`;

const hiddenStyle: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};

const touchStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  touchAction: "pan-y",
  userSelect: "none",
  WebkitUserSelect: "none",
};

const captionContainerStyle: CSSProperties = {
  position: "absolute",
  left: "50%",
  bottom: 22,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 4,
  whiteSpace: "nowrap",
  textAlign: "center",
  pointerEvents: "none",
  opacity: 0,
  transform: "translateX(-50%)",
  willChange: "opacity",
};

const SpinShutter = forwardRef<SpinShutterHandle, SpinShutterProps>(
  function SpinShutter(
    {
      items = [],
      count = 0,
      startIndex = 0,
      aspect = 1,
      size = 0.38,
      radius = 14,
      tilt = 14,
      roll = -24,
      distance = 3.2,
      scale = 1,
      cluster = 1,
      spread = 0.6,
      speed = 1.2,
      aperture = 0.45,
      haze = 0.3,
      shadow = 0.35,
      intro = true,
      pauseOnHover = true,
      draggable = true,
      wheel = true,
      captions = true,
      backgroundColor = "transparent",
      paused = false,
      dpr = 2,
      ariaLabel = "Photo orbit. Point at a photo to focus on it, click to bring it forward, drag or scroll to turn the orbit.",
      onFocusChange,
      onSelect,
      className,
      style,
    },
    ref
  ) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasWrapRef = useRef<HTMLDivElement | null>(null);
    const captionRef = useRef<HTMLDivElement | null>(null);
    const titleRef = useRef<HTMLSpanElement | null>(null);
    const subtitleRef = useRef<HTMLSpanElement | null>(null);
    const engineRef = useRef<{
      step: (dir: number) => void;
      show: (index: number) => void;
      release: () => void;
      replay: () => void;
      sync: () => void;
      destroy: () => void;
    } | null>(null);

    const reducedMotion = useSyncExternalStore(
      subscribeReducedMotion,
      getReducedMotionSnapshot,
      () => false
    );

    const safeItems = items.length ? items : [];
    const itemsRef = useRef(safeItems);
    const [startIdx] = useState(() => Math.max(Math.round(startIndex), 0));
    const [activeIdx, setActiveIdx] = useState(
      safeItems.length ? startIdx % safeItems.length : 0
    );
    const [featuredIdx, setFeaturedIdx] = useState<number | null>(null);
    const [isHeld, setIsHeld] = useState(false);
    const [isFallback, setIsFallback] = useState(false);

    const propsSnapshot = {
      count,
      aspect,
      size,
      radius,
      tilt,
      roll,
      distance,
      scale,
      cluster,
      spread,
      speed,
      aperture,
      haze,
      shadow,
      intro,
      pauseOnHover,
      draggable,
      wheel,
      captions,
      backgroundColor,
      paused,
      dpr,
      reduced: reducedMotion,
      held: isHeld,
    };

    const propsRef = useRef(propsSnapshot);
    const callbacksRef = useRef({ onFocusChange, onSelect });

    useEffect(() => {
      propsRef.current = propsSnapshot;
      itemsRef.current = safeItems;
      callbacksRef.current = { onFocusChange, onSelect };
      engineRef.current?.sync();
    });

    useEffect(() => {
      const container = containerRef.current;
      const canvasWrap = canvasWrapRef.current;
      const caption = captionRef.current;
      const titleEl = titleRef.current;
      const subtitleEl = subtitleRef.current;

      if (!container || !canvasWrap || !caption || !titleEl || !subtitleEl)
        return;

      const doc = container.ownerDocument;
      const win = doc.defaultView ?? window;
      const canvas = doc.createElement("canvas");
      canvas.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;display:block";

      let renderer: WebGLRenderer;
      try {
        renderer = new WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          premultipliedAlpha: true,
          powerPreference: "high-performance",
        });
        if (!renderer.getContext()) {
          setIsFallback(true);
          return;
        }
      } catch {
        setIsFallback(true);
        return;
      }

      canvasWrap.appendChild(canvas);
      renderer.setClearColor(0, 0);

      const scene = new Scene();
      const camera = new OrthographicCamera(-1, 1, 1, -1, -1, 1);
      const quad = new PlaneGeometry(2, 2);
      const instGeom = new InstancedBufferGeometry();
      instGeom.index = quad.index;
      instGeom.setAttribute("position", quad.getAttribute("position"));

      const iRectArr = new Float32Array(192);
      const iLookArr = new Float32Array(192);
      const iShapeArr = new Float32Array(192);

      const iRect = new InstancedBufferAttribute(iRectArr, 4);
      const iLook = new InstancedBufferAttribute(iLookArr, 4);
      const iShape = new InstancedBufferAttribute(iShapeArr, 4);

      iRect.setUsage(DynamicDrawUsage);
      iLook.setUsage(DynamicDrawUsage);
      iShape.setUsage(DynamicDrawUsage);

      instGeom.setAttribute("iRect", iRect);
      instGeom.setAttribute("iLook", iLook);
      instGeom.setAttribute("iShape", iShape);
      instGeom.instanceCount = 0;

      const bgColor = new Color(0, 0, 0);
      const placeholderColor = new Color(0.5, 0.5, 0.5);
      const fadeArray = Array(32).fill(0);
      let layerSize = 512;
      let layerCount = 0;
      let lastAspect = 1;

      let pixelBuffer = new Uint8Array(layerSize * layerSize * 4 * 1);
      let dataTexture = new DataArrayTexture(
        pixelBuffer,
        layerSize,
        layerSize,
        1
      );

      const offCanvas = doc.createElement("canvas");
      const offCtx = offCanvas.getContext("2d", { willReadFrequently: true });

      const material = new ShaderMaterial({
        uniforms: {
          uImages: { value: dataTexture },
          uLayerSize: { value: layerSize },
          uFade: { value: fadeArray },
          uBackground: { value: bgColor },
          uPlaceholder: { value: placeholderColor },
          uDpr: { value: 1 },
          uView: { value: new Vector2(1, 1) },
        },
        vertexShader: VERT_SHADER,
        fragmentShader: FRAG_SHADER,
        transparent: true,
        premultipliedAlpha: true,
        depthTest: false,
        depthWrite: false,
      });

      const mesh = new Mesh(instGeom, material);
      mesh.frustumCulled = false;
      scene.add(mesh);

      const cardSlots = Array.from({ length: 48 }, () => ({
        alpha: 1,
        phi: 0,
        x: 0,
        y: 0,
        z: 1,
        hw: 0,
        hh: 0,
        lift: 0,
        order: 0,
      }));

      const baseAngles = new Float64Array(48);
      const renderQueue: number[] = [];
      const projResult = { x: 0, y: 0, z: 1, hw: 0, hh: 0 };
      let imageLoaders: Array<{
        image: HTMLImageElement;
        ready: boolean;
        drawn: boolean;
        shown: boolean;
        fade: number;
      }> = [];

      let lastSourcesKey = "";
      let lastCaptionsKey = "";
      let width = 0;
      let height = 0;
      let dprVal = 1;
      let isCanvasReady = false;

      let theta = 0;
      let thetaVelocity = 0;
      let targetTheta: number | null = null;
      let thetaSpeed = 0;
      let dampingFactor = 0.9;
      let spinProgress = 0;
      let tiltAngle = 0;
      let tiltVelocity = 0;
      let dragPitch = 0;
      let targetZFront = 0;
      let zFrontVelocity = 0;
      let hasTargetZ = false;

      let selectedSlot: number | null = null;
      let hoveredSlot: number | null = null;
      let currentActiveCard = -1;
      let lastFeaturedCard = -1;
      let lastRenderedSlot = -1;
      let captionOpacity = 0;
      let lastAppliedOpacity = -1;
      let isHovered = false;
      let isHoverResumeDelayed = false;
      let hoverResumeTimer: number | null = null;
      let pointerDownHitSlot: number | null = null;
      let wakeUntil = 0;
      let dragReleaseTime = 0;
      let wasDragged = false;
      let introState: "waiting" | "running" | "done" = "waiting";
      let introStartTime = 0;
      let waitStartTime = 0;
      let startAngleOffset = 0;
      let wasClickSuppressed = false;
      let rafId = 0;
      let lastFrameTime = 0;
      let isIntersecting = false;
      let isDestroyed = false;
      let isContextLost = false;
      let lastColorCheck = -10;

      let dragInfo: {
        id: number;
        x: number;
        y: number;
        theta: number;
        moved: boolean;
        samples: Array<{ t: number; v: number }>;
      } | null = null;

      const cameraRig = {
        F: 300,
        cx: 0,
        cy: 0,
        D: 3.4,
        tilt: 0.4,
        roll: 0,
        s: 0.34,
        aspect: 1,
        zFront: 2.4,
        zMin: 2.4,
        zMax: 4.4,
        frontHalf: 40,
        key: "",
      };

      const getCardCount = () => {
        const c = Math.round(propsRef.current.count);
        return clamp(c > 0 ? c : itemsRef.current.length, 1, 48);
      };

      const wrapIndex = (idx: number) =>
        ((idx % Math.max(Math.min(itemsRef.current.length, 32), 1)) +
          Math.max(Math.min(itemsRef.current.length, 32), 1)) %
        Math.max(Math.min(itemsRef.current.length, 32), 1);

      const computeLayout = () => {
        const p = propsRef.current;
        const total = getCardCount();
        const clusterCount = clamp(Math.round(p.cluster ?? 1), 1, total);
        const ringClusters = Math.ceil(total / clusterCount);
        const cardAngleStep = TAU / total;
        const spreadClamped = clamp(p.spread ?? 0.6, 0.05, 1);

        for (let i = 0; i < total; i++) {
          const clusterIdx = Math.floor(i / clusterCount);
          const withinCluster = i % clusterCount;
          const clusterSize = Math.min(
            clusterCount,
            total - clusterIdx * clusterCount
          );
          baseAngles[i] = -(
            (clusterIdx / ringClusters) * TAU +
            (withinCluster - (clusterSize - 1) / 2) *
              cardAngleStep *
              spreadClamped
          );
        }
        return total;
      };

      const drawImageToLayer = (layerIdx: number) => {
        const entry = imageLoaders[layerIdx];
        if (!entry || !entry.ready || entry.drawn || !offCtx) return false;
        const img = entry.image;
        const nw = img.naturalWidth;
        const nh = img.naturalHeight;
        if (!nw || !nh) return false;

        const targetAspect = lastAspect;
        let dw = nw;
        let dh = nh;
        if (nw / nh > targetAspect) {
          dw = nh * targetAspect;
        } else {
          dh = nw / targetAspect;
        }

        offCanvas.width = layerSize;
        offCanvas.height = layerSize;
        try {
          offCtx.clearRect(0, 0, layerSize, layerSize);
          offCtx.drawImage(
            img,
            (nw - dw) / 2,
            (nh - dh) / 2,
            dw,
            dh,
            0,
            0,
            layerSize,
            layerSize
          );
          const data = offCtx.getImageData(
            0,
            0,
            layerSize,
            layerSize
          ).data;
          pixelBuffer.set(data, layerIdx * layerSize * layerSize * 4);
        } catch {
          entry.drawn = true;
          return false;
        }

        entry.drawn = true;
        entry.shown = true;
        dataTexture.addLayerUpdate(layerIdx);
        dataTexture.needsUpdate = true;
        return true;
      };

      const syncImages = () => {
        const slice = itemsRef.current.slice(0, 32);
        const sourcesKey = slice.map((it) => it.src).join("\0");
        const captionsKey = itemsRef.current
          .map((it) => `${it.title ?? it.alt ?? ""}\u0001${it.subtitle ?? ""}`)
          .join("\0");

        if (captionsKey !== lastCaptionsKey) {
          lastCaptionsKey = captionsKey;
          lastRenderedSlot = -1;
        }

        if (sourcesKey !== lastSourcesKey) {
          lastSourcesKey = sourcesKey;
          imageLoaders.forEach((entry) => {
            entry.image.onload = null;
          });
          imageLoaders = slice.map((item) => {
            const img = new Image();
            if (!item.src.startsWith("data:")) {
              img.crossOrigin = "anonymous";
            }
            img.decoding = "async";
            const entry = {
              image: img,
              ready: false,
              drawn: false,
              shown: false,
              fade: 0,
            };
            const markReady = () => {
              if (isDestroyed || entry.ready) return;
              entry.ready = true;
              requestRender();
            };
            img.onload = () => {
              if (typeof img.decode === "function") {
                img.decode().then(markReady, markReady);
              } else {
                markReady();
              }
            };
            img.onerror = () => {
              markReady();
            };
            img.src = item.src;
            if (img.complete) {
              markReady();
            }
            return entry;
          });
          layerCount = 0;
          fadeArray.fill(0);
        }
      };

      const resizeRenderer = () => {
        const p = propsRef.current;
        const w = Math.round(container.clientWidth);
        const h = Math.round(container.clientHeight);
        if (w < 2 || h < 2) {
          isCanvasReady = false;
          return false;
        }
        const effectiveDpr = Math.min(
          win.devicePixelRatio || 1,
          Math.max(p.dpr ?? 2, 0.5)
        );
        if (
          !isCanvasReady ||
          w !== width ||
          h !== height ||
          effectiveDpr !== dprVal
        ) {
          isCanvasReady = true;
          width = w;
          height = h;
          dprVal = effectiveDpr;
          renderer.setPixelRatio(dprVal);
          renderer.setSize(width, height, false);
          return true;
        }
        return false;
      };

      const syncBackground = () => {
        const bg = propsRef.current.backgroundColor ?? "transparent";
        if (parseHex(bg)) {
          bgColor.setStyle(bg, SRGBColorSpace);
        } else {
          let curr: HTMLElement | null = container;
          let found = false;
          while (curr && !found) {
            const compBg = win.getComputedStyle(curr).backgroundColor;
            if (
              compBg &&
              compBg !== "transparent" &&
              !/rgba\([^)]*,\s*0\)$/.test(compBg)
            ) {
              bgColor.setStyle(compBg, SRGBColorSpace);
              found = true;
            }
            curr = curr.parentElement;
          }
          if (!found) {
            const fallback = new Color();
            fallback.setStyle(
              win.getComputedStyle(container).color || "#fff",
              SRGBColorSpace
            );
            bgColor.setHex(
              fallback.r + fallback.g + fallback.b > 1.5 ? 0x0a0a0a : 0xffffff,
              SRGBColorSpace
            );
          }
        }
        const isBright =
          0.2126 * bgColor.r + 0.7152 * bgColor.g + 0.0722 * bgColor.b > 0.6;
        placeholderColor
          .copy(bgColor)
          .lerp(new Color(isBright ? 0x000000 : 0xffffff), 0.08);
      };

      const projectCard = (
        angle: number,
        liftDistance: number,
        orbitTilt: number
      ) => {
        const sinTilt = Math.sin(orbitTilt);
        const cosTilt = Math.cos(orbitTilt);
        const sinAngle = Math.sin(angle);
        let camY = -cameraRig.D * sinTilt;
        let camZ = Math.cos(angle) - cameraRig.D * cosTilt;
        let camX = sinAngle;

        if (liftDistance) {
          const len = Math.hypot(camX, camY, camZ);
          camX -= (camX / len) * liftDistance;
          camY -= (camY / len) * liftDistance;
          camZ -= (camZ / len) * liftDistance;
        }

        const depth = -(camY * sinTilt + camZ * cosTilt);
        const heightOffset = camY * cosTilt - camZ * sinTilt;
        const perspective = cameraRig.F / Math.max(depth, 0.05);
        const projX = camX * perspective;
        const projY = heightOffset * perspective;
        const cosRoll = Math.cos(cameraRig.roll);
        const sinRoll = Math.sin(cameraRig.roll);

        projResult.x = cameraRig.cx + projX * cosRoll - projY * sinRoll;
        projResult.y = cameraRig.cy + projX * sinRoll + projY * cosRoll;
        projResult.z = depth;
        projResult.hh = 0.5 * cameraRig.s * perspective;
        projResult.hw = projResult.hh * cameraRig.aspect;
        return projResult;
      };

      const requestRender = () => {
        if (isDestroyed || isContextLost || !isIntersecting || rafId) return;
        rafId = requestAnimationFrame(renderLoop);
      };

      const wakeAnimation = (duration = 2.4) => {
        wakeUntil = Math.max(wakeUntil, performance.now() / 1000 + duration);
      };

      const clearHoverResumeTimer = () => {
        if (hoverResumeTimer !== null) {
          win.clearTimeout(hoverResumeTimer);
          hoverResumeTimer = null;
        }
        isHoverResumeDelayed = false;
      };

      const scheduleHoverResume = () => {
        clearHoverResumeTimer();
        isHoverResumeDelayed = true;
        hoverResumeTimer = win.setTimeout(() => {
          hoverResumeTimer = null;
          isHoverResumeDelayed = false;
          if (!isDestroyed) {
            lastFrameTime = 0;
            requestRender();
          }
        }, 500);
      };

      const openItemLink = (item: SpinShutterItem, itemIdx: number) => {
        if (callbacksRef.current.onSelect) {
          callbacksRef.current.onSelect(item, itemIdx);
          return;
        }
        if (item.href) {
          if (/^https?:\/\//i.test(item.href)) {
            win.open(item.href, "_blank", "noopener,noreferrer");
          } else {
            win.location.assign(item.href);
          }
        }
      };

      const animateThetaTo = (target: number, damping = 0.95) => {
        if (targetTheta === null) {
          thetaSpeed = thetaVelocity;
        }
        targetTheta = target;
        dampingFactor = damping;
        requestRender();
      };

      const getNearestSlot = (curTheta: number) => {
        const total = getCardCount();
        let closest = 0;
        let minDiff = Infinity;
        for (let i = 0; i < total; i++) {
          const diff = Math.abs(normalizeAngle(baseAngles[i] + curTheta));
          if (diff < minDiff) {
            minDiff = diff;
            closest = i;
          }
        }
        return closest;
      };

      const focusSlot = (slotIdx: number) => {
        const total = computeLayout();
        const safeSlot = ((Math.round(slotIdx) % total) + total) % total;
        selectedSlot = safeSlot;
        const itemIdx = wrapIndex(safeSlot);
        setFeaturedIdx(itemIdx);

        const curT = targetTheta ?? theta;
        animateThetaTo(
          curT - normalizeAngle(baseAngles[safeSlot] + curT),
          propsRef.current.reduced ? 0.06 : 0.95
        );
        wakeAnimation();
      };

      const stepSlot = (dir: number) => {
        const total = computeLayout();
        const curActive = selectedSlot ?? getNearestSlot(targetTheta ?? theta);
        focusSlot((curActive + (dir > 0 ? 1 : -1) + total) % total);
      };

      const releaseSlot = () => {
        selectedSlot = null;
        wakeAnimation(1.2);
        requestRender();
      };

      const pickCardAt = (
        clientX: number,
        clientY: number,
        proximity: number = 36
      ) => {
        const rect = container.getBoundingClientRect();
        const px = clientX - rect.left;
        const py = height - (clientY - rect.top);

        let bestSlot: number | null = null;
        let minDistance = Infinity;

        for (let i = renderQueue.length - 1; i >= 0; i--) {
          const slot = renderQueue[i];
          const card = cardSlots[slot];
          if (card.alpha <= 0.05) continue;

          const dx = Math.max(0, Math.abs(px - card.x) - card.hw);
          const dy = Math.max(0, Math.abs(py - card.y) - card.hh);
          const dist = Math.hypot(dx, dy);

          if (dist === 0) {
            return slot;
          }

          if (dist <= proximity && dist < minDistance) {
            minDistance = dist;
            bestSlot = slot;
          }
        }
        return bestSlot;
      };

      function renderLoop(time: number) {
        rafId = 0;
        if (isDestroyed || isContextLost) return;
        if (!isCanvasReady) {
          resizeRenderer();
          if (!isCanvasReady) return;
        }

        const p = propsRef.current;
        const dt =
          lastFrameTime && time - lastFrameTime < 250
            ? Math.min(Math.max((time - lastFrameTime) / 1000, 0), 0.05)
            : 1 / 60;
        lastFrameTime = time;

        const nowSec = performance.now() / 1000;
        const reduced = p.reduced;
        let needsNextFrame = false;

        if (nowSec - lastColorCheck > 1.2) {
          lastColorCheck = nowSec;
          syncBackground();
        }

        resizeRenderer();

        // Update Camera Rig
        (() => {
          const captionHeight = p.captions ? 76 : 0;
          const rigKey = [
            width,
            height,
            captionHeight,
            p.size,
            p.aspect,
            p.tilt,
            p.roll,
            p.distance,
            p.scale,
          ].join("|");

          if (rigKey !== cameraRig.key) {
            cameraRig.key = rigKey;
            cameraRig.s = clamp(p.size ?? 0.38, 0.08, 1.2);
            cameraRig.aspect = clamp(p.aspect ?? 1, 0.4, 2.5);
            cameraRig.D = Math.max(
              clamp(p.distance ?? 3.2, 1.5, 14),
              1.25 + cameraRig.s
            );
            cameraRig.tilt = (clamp(p.tilt ?? 14, -80, 80) * Math.PI) / 180;
            cameraRig.roll = (clamp(p.roll ?? -24, -90, 90) * Math.PI) / 180;
            cameraRig.F = 1;
            cameraRig.cx = 0;
            cameraRig.cy = 0;

            let minX = Infinity;
            let maxX = -Infinity;
            let minY = Infinity;
            let maxY = -Infinity;
            let minZ = Infinity;
            let maxZ = -Infinity;

            for (let i = 0; i < 96; i++) {
              const pt = projectCard((i / 96) * TAU, 0, cameraRig.tilt);
              minX = Math.min(minX, pt.x - pt.hw);
              maxX = Math.max(maxX, pt.x + pt.hw);
              minY = Math.min(minY, pt.y - pt.hh);
              maxY = Math.max(maxY, pt.y + pt.hh);
              minZ = Math.min(minZ, pt.z);
              maxZ = Math.max(maxZ, pt.z);
            }

            const pad = 0.06 * Math.min(width, height) + 8;
            const fitW = Math.max(width - 2 * pad, 40);
            const fitH = Math.max(height - captionHeight - 2 * pad, 40);
            const aspectCompensation = clamp((1.1 - fitW / fitH) * 0.6, 0, 0.4);

            cameraRig.F =
              Math.min(
                (fitW * (1 + aspectCompensation)) / (maxX - minX),
                fitH / (maxY - minY)
              ) * clamp(p.scale ?? 1, 0.2, 1.5);
            cameraRig.cx = width / 2 - cameraRig.F * ((minX + maxX) / 2);
            cameraRig.cy =
              captionHeight +
              (height - captionHeight) / 2 -
              cameraRig.F * ((minY + maxY) / 2);
            cameraRig.zMin = minZ;
            cameraRig.zMax = maxZ;
            cameraRig.zFront = projectCard(0, 0, cameraRig.tilt).z;
            cameraRig.frontHalf = projectCard(0, 0, cameraRig.tilt).hh;

            if (!hasTargetZ) {
              targetZFront = cameraRig.zFront;
              hasTargetZ = true;
            }
          }
        })();

        const totalCards = computeLayout();
        const activeTextureLayers = Math.max(imageLoaders.length, 1);
        const currentAspect = clamp(p.aspect ?? 1, 0.4, 2.5);

        if (Math.abs(currentAspect - lastAspect) > 0.001) {
          lastAspect = currentAspect;
          imageLoaders.forEach((entry) => {
            entry.drawn = false;
          });
        }

        const optimalTexSize = clamp(
          128 *
            Math.ceil(
              (Math.max(
                2 * cameraRig.frontHalf * Math.max(currentAspect, 1),
                1
              ) *
                dprVal) /
                128
            ),
          256,
          1024
        );

        const needsTextureResize = optimalTexSize > 1.25 * layerSize;
        if (layerCount !== activeTextureLayers || needsTextureResize) {
          layerSize =
            layerCount === 0 || needsTextureResize ? optimalTexSize : layerSize;
          layerCount = activeTextureLayers;
          pixelBuffer = new Uint8Array(
            layerSize * layerSize * 4 * activeTextureLayers
          );
          dataTexture.dispose();
          dataTexture = new DataArrayTexture(
            pixelBuffer,
            layerSize,
            layerSize,
            activeTextureLayers
          );
          dataTexture.format = RGBAFormat;
          dataTexture.type = UnsignedByteType;
          dataTexture.colorSpace = SRGBColorSpace;
          dataTexture.minFilter = LinearMipmapLinearFilter;
          dataTexture.magFilter = LinearFilter;
          dataTexture.wrapS = ClampToEdgeWrapping;
          dataTexture.wrapT = ClampToEdgeWrapping;
          dataTexture.generateMipmaps = true;
          dataTexture.anisotropy = Math.min(
            4,
            renderer.capabilities.getMaxAnisotropy()
          );
          dataTexture.needsUpdate = true;
          material.uniforms.uImages.value = dataTexture;
          material.uniforms.uLayerSize.value = layerSize;
          imageLoaders.forEach((entry) => {
            entry.drawn = false;
            entry.shown = false;
          });
          needsNextFrame = true;
        }

        // Draw next pending image
        const centerItem = wrapIndex(getNearestSlot(theta));
        let didDraw = false;
        for (let i = 0; i < imageLoaders.length && !didDraw; i++) {
          const slot =
            (centerItem +
              (i % 2 ? -(i + 1) / 2 : i / 2) +
              4 * imageLoaders.length) %
            imageLoaders.length;
          const entry = imageLoaders[slot];
          if (entry && entry.ready && !entry.drawn) {
            didDraw = drawImageToLayer(slot);
          }
        }
        if (didDraw) needsNextFrame = true;

        // Image fade in
        let allImagesDrawn = true;
        for (let i = 0; i < imageLoaders.length; i++) {
          const entry = imageLoaders[i];
          if (!entry.drawn) allImagesDrawn = false;
          if (entry.shown && entry.fade < 1) {
            entry.fade =
              reduced || introState !== "done"
                ? 1
                : Math.min(1, entry.fade + dt / 0.45);
            needsNextFrame = true;
          }
          fadeArray[i] = entry.shown ? entry.fade : 0;
        }

        // Intro animation
        if (introState === "waiting") {
          if (!waitStartTime) waitStartTime = nowSec;
          needsNextFrame = true;
          if (allImagesDrawn || nowSec - waitStartTime > 0.3) {
            startAngleOffset = theta = -baseAngles[clamp(startIdx, 0, totalCards - 1)];
            thetaVelocity = 0;
            spinProgress = 0;
            if (reduced || !p.intro) {
              introState = "done";
            } else {
              introState = "running";
              introStartTime = nowSec;
            }
          }
        }

        let introCardScale = 1;
        let introAlphaOther = 1;
        let introAlphaActive = 1;

        if (introState === "running") {
          const elapsed = nowSec - introStartTime;
          introAlphaActive = smoothstep(0, 0.26, elapsed);
          introAlphaOther = smoothstep(0.16, 0.46, elapsed);
          const t = clamp((elapsed - 0.22) / 1.9, 0, 1);
          const eased =
            t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          introCardScale = 1 - Math.pow(1 - eased, 1.35);
          needsNextFrame = true;
          if (elapsed > 2.15) {
            introState = "done";
            introCardScale = 1;
            introAlphaOther = 1;
            introAlphaActive = 1;
            wakeAnimation(0.4);
          }
        } else if (introState === "waiting") {
          introAlphaOther = 0;
          introAlphaActive = 0;
        }

        // Continuous spin calculation
        const targetRpm = ((p.speed ?? 1.2) * TAU) / 60;
        const isHoverHalted =
          Boolean(p.pauseOnHover) && (isHovered || isHoverResumeDelayed);
        const isInteracting = Boolean(dragInfo) || isHoverHalted;
        const isPaused =
          Boolean(p.paused) ||
          Boolean(p.held) ||
          Boolean(reduced) ||
          introState !== "done";
        const shouldHalt =
          isInteracting || selectedSlot !== null || nowSec < wakeUntil;
        const targetSpinSpeed = isPaused || shouldHalt ? 0 : 1;

        const spinTau =
          targetSpinSpeed > spinProgress ? 0.24 : isHoverHalted ? 0.06 : 0.28;
        spinProgress +=
          (targetSpinSpeed - spinProgress) * (1 - Math.exp(-dt / spinTau));

        if (Math.abs(targetSpinSpeed - spinProgress) > 0.001) {
          needsNextFrame = true;
        } else {
          spinProgress = targetSpinSpeed;
        }

        if (wasDragged && nowSec - dragReleaseTime > 0.16) {
          wasDragged = false;
          if (targetTheta !== null) {
            const nearest = getNearestSlot(targetTheta);
            targetTheta -= normalizeAngle(baseAngles[nearest] + targetTheta);
          }
        }

        if (dragInfo && dragInfo.moved) {
          needsNextFrame = true;
        } else if (targetTheta !== null) {
          const [nxtP, nxtV] = spring(
            theta,
            thetaSpeed,
            targetTheta,
            dt,
            reduced ? 0.06 : dampingFactor,
            0.94
          );
          theta = nxtP;
          thetaSpeed = nxtV;
          thetaVelocity = thetaSpeed;
          if (
            Math.abs(theta - targetTheta) < 1e-4 &&
            Math.abs(thetaSpeed) < 0.001
          ) {
            theta = targetTheta;
            targetTheta = null;
            thetaVelocity = 0;
          } else {
            needsNextFrame = true;
          }
        } else if (introState === "done") {
          const stepVel = targetRpm * spinProgress;
          const velTau = isHoverHalted ? 0.05 : 0.18;
          thetaVelocity += (stepVel - thetaVelocity) * (1 - Math.exp(-dt / velTau));
          if (Math.abs(thetaVelocity - stepVel) < 1e-5) {
            thetaVelocity = stepVel;
          }
          theta += thetaVelocity * dt;
          if (Math.abs(thetaVelocity) > 1e-5 || Math.abs(stepVel) > 1e-5) {
            needsNextFrame = true;
          }
        }

        if (theta > 1e4 || theta < -1e4) {
          const wrapTurns = Math.round(theta / TAU) * TAU;
          theta -= wrapTurns;
          if (targetTheta !== null) targetTheta -= wrapTurns;
          if (dragInfo) dragInfo.theta -= wrapTurns;
        }

        const targetPitch = dragInfo && dragInfo.moved ? dragPitch : 0;
        const [nxtTiltP, nxtTiltV] = spring(
          tiltAngle,
          tiltVelocity,
          targetPitch,
          dt,
          reduced ? 0.06 : 0.75,
          0.96
        );
        tiltAngle = nxtTiltP;
        tiltVelocity = nxtTiltV;
        if (
          Math.abs(tiltAngle - targetPitch) < 1e-4 &&
          Math.abs(tiltVelocity) < 1e-4
        ) {
          tiltAngle = targetPitch;
          tiltVelocity = 0;
        } else {
          needsNextFrame = true;
        }

        const effectiveTilt = clamp(
          cameraRig.tilt + (tiltAngle * Math.PI) / 180,
          -1.45,
          1.45
        );
        const spinSign = (p.speed ?? 1.2) < 0 ? -1 : 1;
        const startSlot = clamp(startIdx, 0, totalCards - 1);
        const activeSelectedSlot =
          selectedSlot !== null && selectedSlot < totalCards ? selectedSlot : -1;

        renderQueue.length = 0;
        for (let i = 0; i < totalCards; i++) {
          const card = cardSlots[i];
          let cardAngle = baseAngles[i] + theta;
          let zOffset = 0;

          if (introState !== "done") {
            const relAngle = baseAngles[i] - baseAngles[startSlot];
            const signedAngle =
              spinSign > 0
                ? ((relAngle % TAU) + TAU) % TAU
                : -(((-relAngle % TAU) + TAU) % TAU);
            cardAngle =
              startAngleOffset +
              baseAngles[startSlot] +
              signedAngle * introCardScale;
            zOffset = 1e-4 * Math.abs(signedAngle) * (1 - introCardScale);
          }

          const isSelected = i === activeSelectedSlot;
          const targetLift = 0.16 * Number(isSelected);
          card.lift +=
            (targetLift - card.lift) *
            (reduced ? 1 : 1 - Math.exp(-dt / 0.22));

          if (Math.abs(card.lift - targetLift) > 1e-4) {
            needsNextFrame = true;
          } else {
            card.lift = targetLift;
          }

          const projected = projectCard(
            cardAngle,
            card.lift,
            effectiveTilt
          );
          const shrinkFactor = 0.94 + 0.06 * introAlphaActive;

          card.phi = cardAngle;
          card.x = projected.x;
          card.y = projected.y;
          card.z = projected.z;
          card.hw = projected.hw * shrinkFactor;
          card.hh = projected.hh * shrinkFactor;
          card.order = projected.z + zOffset;
          card.alpha = i === startSlot ? introAlphaActive : introAlphaOther;

          renderQueue.push(i);
        }

        renderQueue.sort((a, b) => cardSlots[b].order - cardSlots[a].order);

        let frontSlot =
          selectedSlot !== null && selectedSlot < totalCards
            ? selectedSlot
            : hoveredSlot !== null && hoveredSlot < totalCards
            ? hoveredSlot
            : -1;

        if (frontSlot < 0) {
          frontSlot = getNearestSlot(theta);
          if (
            currentActiveCard >= 0 &&
            currentActiveCard < totalCards &&
            frontSlot !== currentActiveCard
          ) {
            const prevDiff = Math.abs(
              normalizeAngle(cardSlots[currentActiveCard].phi)
            );
            const newDiff = Math.abs(
              normalizeAngle(cardSlots[frontSlot].phi)
            );
            if (prevDiff - newDiff < 0.04) {
              frontSlot = currentActiveCard;
            }
          }
        }

        currentActiveCard = frontSlot;
        const wrappedActive = wrapIndex(frontSlot);
        if (wrappedActive !== lastFeaturedCard && introState === "done") {
          lastFeaturedCard = wrappedActive;
          setActiveIdx(wrappedActive);
          const itm = itemsRef.current[wrappedActive];
          if (itm) {
            callbacksRef.current.onFocusChange?.(itm, wrappedActive);
          }
        }

        const depthTarget =
          introState !== "done"
            ? cameraRig.zFront
            : selectedSlot !== null && selectedSlot < totalCards
            ? cardSlots[selectedSlot].z
            : hoveredSlot !== null && hoveredSlot < totalCards
            ? cardSlots[hoveredSlot].z
            : cameraRig.zFront;

        const [nxtDepthP, nxtDepthV] = spring(
          targetZFront,
          zFrontVelocity,
          depthTarget,
          dt,
          reduced ? 0.04 : 0.42,
          1
        );
        targetZFront = nxtDepthP;
        zFrontVelocity = nxtDepthV;
        if (
          Math.abs(targetZFront - depthTarget) > 1e-4 ||
          Math.abs(zFrontVelocity) > 1e-4
        ) {
          needsNextFrame = true;
        }

        const apertureVal = clamp(p.aperture ?? 0.45, 0, 1);
        const depthRangeNorm = Math.max(
          (cameraRig.zMax - cameraRig.zMin) / cameraRig.zMax,
          0.05
        );
        const cardDiameter = 2 * cameraRig.frontHalf;
        const blurCoeff = (0.17 * apertureVal * cardDiameter) / depthRangeNorm;
        const maxBlurVal = 0.2 * cardDiameter;
        const hazeVal = clamp(p.haze ?? 0.3, 0, 1);
        const shadowVal = clamp(p.shadow ?? 0.35, 0, 1);
        const cornerRad = Math.max(p.radius ?? 14, 0);
        const depthSpread = Math.max(cameraRig.zMax - cameraRig.zMin, 0.001);

        for (let i = 0; i < totalCards; i++) {
          const slot = renderQueue[i];
          const card = cardSlots[slot];
          const depthProgress = clamp(
            (card.z - cameraRig.zMin) / depthSpread,
            0,
            1
          );
          const blurAmt = Math.min(
            (blurCoeff * Math.abs(card.z - targetZFront)) / card.z,
            maxBlurVal
          );
          const offset = 4 * i;

          iRectArr[offset] = card.x;
          iRectArr[offset + 1] = card.y;
          iRectArr[offset + 2] = card.hw;
          iRectArr[offset + 3] = card.hh;

          iLookArr[offset] = blurAmt;
          iLookArr[offset + 1] = card.alpha;
          iLookArr[offset + 2] = wrapIndex(slot) % activeTextureLayers;
          iLookArr[offset + 3] =
            hazeVal * Math.pow(depthProgress, 1.25) * 0.85;

          iShapeArr[offset] =
            (cornerRad * card.hh) / Math.max(cameraRig.frontHalf, 1);
          iShapeArr[offset + 1] = shadowVal * (1 - 0.55 * depthProgress);
          iShapeArr[offset + 2] = 0;
          iShapeArr[offset + 3] = 0;
        }

        instGeom.instanceCount = totalCards;
        iRect.needsUpdate = true;
        iLook.needsUpdate = true;
        iShape.needsUpdate = true;

        material.uniforms.uView.value.set(width, height);
        material.uniforms.uDpr.value = dprVal;

        // Caption update
        const isMovingFast =
          Math.abs(thetaVelocity) > 1.4 ||
          Boolean(dragInfo?.moved);
        const canShowCaption = p.captions && introState === "done" && !isMovingFast;

        if (lastRenderedSlot !== wrappedActive && captionOpacity < 0.02) {
          lastRenderedSlot = wrappedActive;
          const itm = itemsRef.current[wrappedActive];
          if (titleEl) titleEl.textContent = itm ? itm.title ?? itm.alt ?? "" : "";
          if (subtitleEl) {
            subtitleEl.textContent = itm?.subtitle ?? "";
            subtitleEl.style.display = itm?.subtitle ? "" : "none";
          }
        }

        const targetCapOpacity =
          canShowCaption && lastRenderedSlot === wrappedActive ? 1 : 0;
        captionOpacity +=
          (targetCapOpacity - captionOpacity) *
          (reduced ? 1 : 1 - Math.exp(-dt / (targetCapOpacity > captionOpacity ? 0.2 : 0.09)));

        if (Math.abs(targetCapOpacity - captionOpacity) < 0.003) {
          captionOpacity = targetCapOpacity;
        } else {
          needsNextFrame = true;
        }

        if (Math.abs(captionOpacity - lastAppliedOpacity) > 0.002) {
          lastAppliedOpacity = captionOpacity;
          if (caption) caption.style.opacity = captionOpacity.toFixed(3);
        }

        renderer.render(scene, camera);

        if (
          needsNextFrame ||
          Boolean(dragInfo) ||
          (wakeUntil > nowSec && introState === "done")
        ) {
          requestRender();
        }
      }

      // Handlers
      const onPointerMove = (e: PointerEvent) => {
        const p = propsRef.current;
        if (e.pointerType !== "touch" && !dragInfo) {
          const hit = pickCardAt(e.clientX, e.clientY, 18);
          if (hit !== null) {
            clearHoverResumeTimer();
            isHovered = true;
            if (hit !== hoveredSlot) {
              hoveredSlot = hit;
            }
            if (container.style.cursor !== "pointer") {
              container.style.cursor = "pointer";
            }
          } else {
            if (isHovered) {
              isHovered = false;
              if (p.pauseOnHover) {
                scheduleHoverResume();
              }
            }
            hoveredSlot = null;
            if (container.style.cursor !== "") {
              container.style.cursor = "";
            }
          }
        }

        if (dragInfo && dragInfo.id === e.pointerId) {
          const dx = e.clientX - dragInfo.x;
          const dy = dragInfo.y - e.clientY;

          if (!dragInfo.moved && Math.hypot(dx, dy) > 8 && p.draggable) {
            dragInfo.moved = true;
            pointerDownHitSlot = null;
            targetTheta = null;
            selectedSlot = null;
            hoveredSlot = null;
            thetaVelocity = 0;
            clearHoverResumeTimer();
            container.style.cursor = "grabbing";
            try {
              canvasWrap.setPointerCapture(e.pointerId);
            } catch {
              // Ignore pointer capture errors
            }
          }

          if (dragInfo.moved) {
            const cosRoll = Math.cos(cameraRig.roll);
            const sinRoll = Math.sin(cameraRig.roll);
            const sensitivity = Math.max(
              cameraRig.F / Math.max(cameraRig.zFront, 0.1),
              20
            );

            theta = dragInfo.theta + (dx * cosRoll + dy * sinRoll) / sensitivity;
            dragPitch = clamp(-(-dx * sinRoll + dy * cosRoll) / 5, -38, 38);

            const now = performance.now();
            dragInfo.samples.push({ t: now, v: theta });
            while (
              dragInfo.samples.length > 2 &&
              now - dragInfo.samples[0].t > 110
            ) {
              dragInfo.samples.shift();
            }
          }
        }
        requestRender();
      };

      const onPointerDown = (e: PointerEvent) => {
        if (!e.isPrimary || e.button > 0) return;
        wasClickSuppressed = false;
        pointerDownHitSlot = pickCardAt(e.clientX, e.clientY, 16);
        dragInfo = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          theta,
          moved: false,
          samples: [{ t: performance.now(), v: theta }],
        };
        requestRender();
      };

      const onPointerUp = (e: PointerEvent) => {
        if (!dragInfo || dragInfo.id !== e.pointerId) return;
        const currentDrag = dragInfo;
        dragInfo = null;
        try {
          if (canvasWrap.hasPointerCapture(e.pointerId)) {
            canvasWrap.releasePointerCapture(e.pointerId);
          }
        } catch {
          // Ignore release errors
        }

        if (currentDrag.moved) {
          wasClickSuppressed = true;
          pointerDownHitSlot = null;
          const now = performance.now();
          const validSamples = currentDrag.samples.filter(
            (s) => now - s.t < 110
          );
          let launchVelocity = 0;

          if (
            validSamples.length > 1 &&
            now - validSamples[validSamples.length - 1].t < 60
          ) {
            const dt = Math.max(
              (validSamples[validSamples.length - 1].t -
                validSamples[0].t) /
                1000,
              1 / 120
            );
            launchVelocity =
              (validSamples[validSamples.length - 1].v - validSamples[0].v) /
              dt;
          }

          thetaVelocity = propsRef.current.reduced
            ? 0
            : clamp(launchVelocity, -5, 5);
          targetTheta = null;
          if (e.pointerType !== "touch") {
            const hit = pickCardAt(e.clientX, e.clientY, 18);
            isHovered = hit !== null;
            if (isHovered) clearHoverResumeTimer();
            hoveredSlot = hit;
            container.style.cursor = hit !== null ? "pointer" : "";
          } else {
            isHovered = false;
            hoveredSlot = null;
            clearHoverResumeTimer();
            container.style.cursor = "";
          }
        }
        requestRender();
      };

      const onClick = (e: MouseEvent) => {
        if (e.button !== 0) return;
        const downHit = pointerDownHitSlot;
        pointerDownHitSlot = null;

        if (wasClickSuppressed) {
          wasClickSuppressed = false;
          return;
        }

        const hit = pickCardAt(e.clientX, e.clientY, 16) ?? downHit;
        if (hit === null) {
          return;
        }

        const itemIdx = wrapIndex(hit);
        const item = itemsRef.current[itemIdx];
        if (item) {
          openItemLink(item, itemIdx);
        }
      };

      const resetHoverWithDelay = () => {
        pointerDownHitSlot = null;
        if (isHovered) {
          isHovered = false;
          if (propsRef.current.pauseOnHover) {
            scheduleHoverResume();
          }
        }
        hoveredSlot = null;
        container.style.cursor = "";
        if (selectedSlot !== null) {
          selectedSlot = null;
        }
        requestRender();
      };

      const onPointerLeave = (e: PointerEvent) => {
        if (dragInfo && dragInfo.id === e.pointerId) return;
        resetHoverWithDelay();
      };

      const onWindowBlur = () => {
        if (dragInfo) {
          dragInfo = null;
        }
        resetHoverWithDelay();
      };

      const onWheel = (e: WheelEvent) => {
        if (!propsRef.current.wheel) return;
        e.preventDefault();
        const modeScale =
          e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1;
        const delta = clamp(
          (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) *
            modeScale,
          -240,
          240
        );
        const total = computeLayout();
        selectedSlot = null;
        animateThetaTo(
          (targetTheta ?? theta) + (delta / 100) * (TAU / total),
          propsRef.current.reduced ? 0.06 : 0.55
        );
        wasDragged = true;
        dragReleaseTime = performance.now() / 1000;
        wakeAnimation();
      };

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.target !== container) return;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          stepSlot(1);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          stepSlot(-1);
        } else if (e.key === "Home") {
          e.preventDefault();
          focusSlot(0);
        } else if (e.key === "End") {
          e.preventDefault();
          focusSlot(getCardCount() - 1);
        } else if (e.key === "Enter") {
          e.preventDefault();
          const targetSlot = selectedSlot ?? getNearestSlot(theta);
          const itemIdx = wrapIndex(targetSlot);
          const item = itemsRef.current[itemIdx];
          if (item) {
            openItemLink(item, itemIdx);
          }
        } else if (e.key === "Escape" && selectedSlot !== null) {
          e.preventDefault();
          releaseSlot();
        }
      };

      canvasWrap.addEventListener("pointerdown", onPointerDown);
      canvasWrap.addEventListener("pointermove", onPointerMove);
      canvasWrap.addEventListener("pointerup", onPointerUp);
      canvasWrap.addEventListener("pointercancel", onPointerUp);
      canvasWrap.addEventListener("pointerleave", onPointerLeave);
      canvasWrap.addEventListener("click", onClick);
      canvasWrap.addEventListener("wheel", onWheel, { passive: false });
      container.addEventListener("keydown", onKeyDown);
      win.addEventListener("blur", onWindowBlur);

      const resizeObserver = new ResizeObserver(() => {
        if (resizeRenderer()) requestRender();
      });
      resizeObserver.observe(container);

      const intersectionObserver =
        typeof IntersectionObserver === "undefined"
          ? null
          : new IntersectionObserver(
              ([entry]) => {
                isIntersecting = entry.isIntersecting;
                if (isIntersecting) {
                  lastFrameTime = 0;
                  requestRender();
                } else if (rafId) {
                  cancelAnimationFrame(rafId);
                  rafId = 0;
                }
              },
              { rootMargin: "80px" }
            );

      if (intersectionObserver) {
        intersectionObserver.observe(container);
      } else {
        isIntersecting = true;
      }

      const onContextLost = (e: Event) => {
        e.preventDefault();
        isContextLost = true;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = 0;
      };

      const onContextRestored = () => {
        isContextLost = false;
        lastSourcesKey = "";
        syncImages();
        requestRender();
      };

      canvas.addEventListener("webglcontextlost", onContextLost);
      canvas.addEventListener("webglcontextrestored", onContextRestored);

      resizeRenderer();
      syncBackground();
      syncImages();
      try {
        renderer.compile(scene, camera);
      } catch (err) {
        console.warn("[SpinShutter] WebGL compile warning:", err);
      }
      requestRender();

      engineRef.current = {
        sync: () => {
          resizeRenderer();
          syncBackground();
          syncImages();
          cameraRig.key = "";
          requestRender();
        },
        step: stepSlot,
        show: focusSlot,
        release: releaseSlot,
        replay: () => {
          introState = "waiting";
          waitStartTime = 0;
          selectedSlot = null;
          targetTheta = null;
          thetaVelocity = 0;
          spinProgress = 0;
          requestRender();
        },
        destroy: () => {
          isDestroyed = true;
          clearHoverResumeTimer();
          if (rafId) cancelAnimationFrame(rafId);
          intersectionObserver?.disconnect();
          resizeObserver.disconnect();
          canvasWrap.removeEventListener("pointerdown", onPointerDown);
          canvasWrap.removeEventListener("pointermove", onPointerMove);
          canvasWrap.removeEventListener("pointerup", onPointerUp);
          canvasWrap.removeEventListener("pointercancel", onPointerUp);
          canvasWrap.removeEventListener("pointerleave", onPointerLeave);
          canvasWrap.removeEventListener("click", onClick);
          canvasWrap.removeEventListener("wheel", onWheel);
          container.removeEventListener("keydown", onKeyDown);
          win.removeEventListener("blur", onWindowBlur);
          container.style.cursor = "";
          canvas.removeEventListener("webglcontextlost", onContextLost);
          canvas.removeEventListener("webglcontextrestored", onContextRestored);
          imageLoaders.forEach((entry) => {
            entry.image.onload = null;
          });
          dataTexture.dispose();
          material.dispose();
          instGeom.dispose();
          quad.dispose();
          renderer.dispose();
          canvas.remove();
        },
      };

      return () => {
        engineRef.current?.destroy();
        engineRef.current = null;
      };
    }, [startIdx]);

    useImperativeHandle(
      ref,
      () => ({
        next: () => engineRef.current?.step(1),
        previous: () => engineRef.current?.step(-1),
        show: (idx: number) => engineRef.current?.show(idx),
        release: () => engineRef.current?.release(),
        replay: () => engineRef.current?.replay(),
      }),
      []
    );

    const bgLower = (backgroundColor ?? "transparent").trim().toLowerCase();
    const isBgTransparent = bgLower === "transparent" || bgLower === "";
    const parsedBg = !isBgTransparent ? parseHex(bgLower) : null;
    const isBrightBg =
      !isBgTransparent &&
      Boolean(parsedBg) &&
      0.2126 * parsedBg![0] + 0.7152 * parsedBg![1] + 0.0722 * parsedBg![2] >
        0.6;
    const currentFeatured =
      featuredIdx !== null ? safeItems[featuredIdx] : undefined;

    return (
      <div
        ref={containerRef}
        className={cn(
          "relative h-full min-h-[420px] w-full overflow-hidden outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus",
          className
        )}
        style={{
          backgroundColor: isBgTransparent ? undefined : backgroundColor,
          color: isBgTransparent
            ? "currentColor"
            : isBrightBg
            ? "#0a0a0a"
            : "#fafafa",
          ...style,
        }}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === " " && e.target === e.currentTarget) {
            e.preventDefault();
            setIsHeld((prev) => !prev);
          }
        }}
      >
        <div ref={canvasWrapRef} style={touchStyle} />

        {isFallback ? (
          <div
            style={{
              position: "absolute",
              inset: "12% 8%",
              display: "flex",
              flexWrap: "wrap",
              alignContent: "center",
              justifyContent: "center",
              gap: 12,
            }}
          >
            {safeItems.slice(0, 8).map((it, idx) => {
              const imgEl = (
                <NextImage
                  src={it.src}
                  alt={it.alt ?? ""}
                  width={96}
                  height={Math.max(1, Math.round(96 / (aspect || 1)))}
                  unoptimized
                  style={{
                    width: 96,
                    height: 96 / (aspect || 1),
                    objectFit: "cover",
                    borderRadius: radius,
                  }}
                />
              );
              if (!it.href) {
                return (
                  <span key={`${it.src}-${idx}`} className="inline-block">
                    {imgEl}
                  </span>
                );
              }
              const isExternal = /^https?:\/\//i.test(it.href);
              return (
                <a
                  key={`${it.src}-${idx}`}
                  href={it.href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  aria-label={it.title ?? it.alt ?? "Open link"}
                  className="inline-block"
                >
                  {imgEl}
                </a>
              );
            })}
          </div>
        ) : null}

        <ul style={hiddenStyle}>
          {safeItems.map((it, idx) => (
            <li
              key={`${it.src}-${idx}`}
              aria-current={idx === activeIdx ? "true" : undefined}
            >
              {it.title
                ? `${it.title}${it.subtitle ? `, ${it.subtitle}` : ""}`
                : it.alt}
            </li>
          ))}
        </ul>

        <div aria-live="polite" style={hiddenStyle}>
          {currentFeatured
            ? currentFeatured.title ?? currentFeatured.alt ?? ""
            : ""}
        </div>

        <div
          ref={captionRef}
          aria-hidden="true"
          style={{
            ...captionContainerStyle,
            display: captions ? "flex" : "none",
          }}
        >
          <span
            ref={titleRef}
            className="text-[15px] font-semibold tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]"
          />
          <span
            ref={subtitleRef}
            className="text-[13px] opacity-70 text-white/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]"
          />
        </div>
      </div>
    );
  }
);

SpinShutter.displayName = "SpinShutter";

export default SpinShutter;
