'use client';

import * as React from 'react';
import * as THREE from 'three';
import { cn } from '@/lib/utils';

export interface PassageGalleryItem {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
}

export interface PassageGalleryPreset {
  colors: [string, string];
  background: { dark: string; light: string };
  lanes: number;
  gap: number;
  radius: number;
  photoFill: number;
  accentFill: number;
  lineOpacity: number;
  fog: number;
  speed: number;
  boost: number;
  fov: number;
}

export const PASSAGE_PRESETS: Record<string, PassageGalleryPreset> = {
  portfolio: {
    colors: ['#C8102E', '#FF4D6D'],
    background: { dark: '#000000', light: '#0A0A0A' },
    lanes: 5,
    gap: 0.1,
    radius: 0.08,
    photoFill: 0.38,
    accentFill: 0,
    lineOpacity: 0.18,
    fog: 1,
    speed: 0.6,
    boost: 10,
    fov: 72,
  },
  night: {
    colors: ['#5227FF', '#FF9FFC'],
    background: { dark: '#0A0A0A', light: '#FAFAFA' },
    lanes: 5,
    gap: 0.1,
    radius: 0.06,
    photoFill: 0.35,
    accentFill: 0,
    lineOpacity: 0.12,
    fog: 1,
    speed: 0.6,
    boost: 10,
    fov: 72,
  },
  gallery: {
    colors: ['#B19EEF', '#FF9FFC'],
    background: { dark: '#F4F4F5', light: '#F4F4F5' },
    lanes: 5,
    gap: 0.14,
    radius: 0.04,
    photoFill: 0.36,
    accentFill: 0,
    lineOpacity: 0.16,
    fog: 1.1,
    speed: 0.4,
    boost: 8,
    fov: 68,
  },
  neon: {
    colors: ['#E21B3C', '#FF0055'],
    background: { dark: '#050505', light: '#050505' },
    lanes: 5,
    gap: 0,
    radius: 0,
    photoFill: 0.35,
    accentFill: 0,
    lineOpacity: 0.2,
    fog: 0.9,
    speed: 0.8,
    boost: 12,
    fov: 74,
  },
  archive: {
    colors: ['#C8102E', '#FFB703'],
    background: { dark: '#0A0A0A', light: '#FAFAFA' },
    lanes: 4,
    gap: 0.16,
    radius: 0.1,
    photoFill: 0.4,
    accentFill: 0,
    lineOpacity: 0.07,
    fog: 1.4,
    speed: 0.35,
    boost: 8,
    fov: 66,
  },
  warp: {
    colors: ['#C8102E', '#FF3366'],
    background: { dark: '#000000', light: '#000000' },
    lanes: 4,
    gap: 0.08,
    radius: 0.05,
    photoFill: 0.35,
    accentFill: 0,
    lineOpacity: 0.14,
    fog: 0.8,
    speed: 2.4,
    boost: 6,
    fov: 84,
  },
  hall: {
    colors: ['#E21B3C', '#FF9FFC'],
    background: { dark: '#0A0A0A', light: '#FAFAFA' },
    lanes: 9,
    gap: 0.1,
    radius: 0.06,
    photoFill: 0.28,
    accentFill: 0,
    lineOpacity: 0.1,
    fog: 0.7,
    speed: 0.45,
    boost: 10,
    fov: 62,
  },
};

const DEFAULT_ITEMS: PassageGalleryItem[] = [
  {
    src: '/passage/passage-1.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Software Architecture & Tech Leadership',
    title: 'Software Architecture',
    subtitle: 'Resilient backend microservices & distributed logic',
  },
  {
    src: '/passage/passage-4.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Tournament Chess & Strategic Mindset',
    title: 'Strategic Chess Mindset',
    subtitle: 'Tournament-tested discipline, calculating soundest moves under pressure',
  },
  {
    src: '/passage/passage-2.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Cognitive AI & Multi-Modal Systems',
    title: 'Cognitive Intelligence',
    subtitle: 'Neural computation, ML engineering & generative workflows',
  },
  {
    src: '/passage/passage-3.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Flow-State Craftsmanship & Vibe Coding',
    title: 'Vibe Coding Flow',
    subtitle: 'Speed, creative iteration & state-of-the-art developer flow',
  },
  {
    src: '/passage/passage-5.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Systems Analysis & Collaborative Design',
    title: 'Systems & Focus',
    subtitle: 'Deep focus, thoughtful execution & high-impact solutions',
  },
  {
    src: '/passage/passage-6.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Playful Curiosity & Creative Flow',
    title: 'Playful Curiosity',
    subtitle: 'Embracing creative exploration and fresh ideas in technology',
  },
  {
    src: '/passage/passage-7.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Critical Thinking & Deep Inquiry',
    title: 'Critical Inquiry',
    subtitle: 'Questioning conventions and analyzing edge-case scenarios',
  },
  {
    src: '/passage/passage-8.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Eureka Moments & Spark of Inspiration',
    title: 'The Spark of Innovation',
    subtitle: 'The joy of discovery when complex engineering puzzles click',
  },
  {
    src: '/passage/passage-9.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Confident Execution & Delivery',
    title: 'Confident Execution',
    subtitle: 'Turning challenging technical problems into delivered solutions',
  },
  {
    src: '/passage/passage-10.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Reflection & Continuous Growth',
    title: 'Mindful Growth',
    subtitle: 'Grounded focus, thoughtful engineering & continuous progress',
  },
  {
    src: '/passage/passage-11.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Tournament Achievement & Juara 3 Award',
    title: 'Tournament Achievement',
    subtitle: 'Official certificate & trophy honors in competitive chess',
  },
  {
    src: '/passage/passage-12.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Liga Catur Junior 2 Kota Batu Trophy',
    title: 'Junior Chess Champion',
    subtitle: 'Juara 3 Liga Catur Junior 2 Kota Batu — strategic persistence',
  },
  {
    src: '/passage/passage-13.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Hard-Earned Chess Milestone',
    title: 'Victory & Grit',
    subtitle: 'Celebrating the hard-earned milestones from hours of tactical preparation',
  },
  {
    src: '/passage/passage-14.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Authentic Student Life',
    title: 'Relaxed & Authentic',
    subtitle: 'Grounded mindset, genuine interactions & clarity of thought',
  },
  {
    src: '/passage/passage-15.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Daily Discipline & Energy',
    title: 'Discipline & Balance',
    subtitle: 'Staying fueled, energized and prepared for demanding engineering sprints',
  },
  {
    src: '/passage/passage-16.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Community & Faith at Masjid ASA',
    title: 'Community & Faith',
    subtitle: 'Ramadhan Masjid ASA — values, service & cultural connection',
  },
  {
    src: '/passage/passage-17.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Warmth & Good Humor',
    title: 'Warmth & Good Humor',
    subtitle: 'Keeping the spirit lighthearted through long hours of learning',
  },
  {
    src: '/passage/passage-18.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Heritage & Poise',
    title: 'Heritage & Poise',
    subtitle: 'Carrying timeless values of respect, patience and humility',
  },
  {
    src: '/passage/passage-19.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Nature & Serenity',
    title: 'Nature & Serenity',
    subtitle: 'Recharging amidst natural greenery to foster fresh perspectives',
  },
  {
    src: '/passage/passage-20.jpg',
    alt: 'Muhammad Abhiraffa Hamizan: Open Arms & Community Service',
    title: 'Open Arms & Service',
    subtitle: 'Volunteering with energy, warmth and readiness to help others',
  },
];

const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));

const subscribeReducedMotion = (cb: () => void) => {
  if (typeof window === 'undefined') return () => {};
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  media.addEventListener('change', cb);
  return () => media.removeEventListener('change', cb);
};

const getReducedMotionSnapshot = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

const srOnlyStyle: React.CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

const overlayCanvasStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  touchAction: 'pan-y',
  userSelect: 'none',
  WebkitUserSelect: 'none',
  WebkitTouchCallout: 'none',
  outline: 'none',
};

const centeredOverlayStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  pointerEvents: 'none',
};

const vertexShaderPassage = `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragmentShaderPassage = `
precision highp float;

uniform vec2 uResolution;
uniform mat4 uCameraMatrix;
uniform mat4 uProjectionInverse;
uniform vec2 uHalf;
uniform float uTravel;
uniform float uShutter;
uniform float uSamples;
uniform float uGap;
uniform float uRadius;
uniform float uLineOpacity;
uniform vec3 uLineColor;
uniform float uFogLength;
uniform vec4 uBackground;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform sampler2D uAtlas;
uniform sampler2D uCells;
uniform vec2 uGrid;
uniform float uInset;
uniform float uLoaded[48];
uniform vec4 uHover;
uniform vec4 uHoverOut;
uniform vec4 uFocus;
uniform float uDim;
uniform float uDpr;

const float PERIOD = 2048.0;

vec3 toOklab(vec3 c) {
  float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;
  float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;
  float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;
  l = pow(max(l, 0.0), 1.0 / 3.0);
  m = pow(max(m, 0.0), 1.0 / 3.0);
  s = pow(max(s, 0.0), 1.0 / 3.0);
  return vec3(
    0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
  );
}

vec3 fromOklab(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 toSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

bool sameCell(vec4 slot, float wall, float lane, float row) {
  return abs(slot.x - wall) < 0.5 && abs(slot.y - lane) < 0.5 && abs(slot.z - row) < 0.5;
}

vec4 surface(float wall, vec2 cont, vec2 fw, vec2 gx, vec2 gy) {
  float lane = floor(cont.x);
  float row = mod(floor(cont.y), PERIOD);
  vec2 cell = fract(cont);
  vec2 edge = min(cell, 1.0 - cell) / max(fw, vec2(1e-5));
  float cellPx = 1.0 / max(max(fw.x, fw.y), 1e-5);
  float width = 0.5 * uDpr;
  float line = 1.0 - smoothstep(width - 0.5, width + 0.5, min(edge.x, edge.y));
  line *= smoothstep(4.0, 16.0, cellPx / uDpr) * uLineOpacity;
  vec4 result = vec4(uLineColor * line, line);
  int index = (int(row) * 4 + int(wall)) * 16 + int(clamp(lane, 0.0, 15.0));
  vec4 info = texelFetch(uCells, ivec2(index % 512, index / 512), 0);
  float kind = floor(info.r * 255.0 + 0.5);
  if (kind < 0.5 || kind > 1.5) return result;
  float hover = 0.0;
  if (sameCell(uHover, wall, lane, row)) hover = uHover.w;
  if (sameCell(uHoverOut, wall, lane, row)) hover = max(hover, uHoverOut.w);
  float vacant = sameCell(uFocus, wall, lane, row) ? uFocus.w : 0.0;
  float halfSize = 0.5 - uGap * 0.5;
  float grow = hover * min(uGap * 0.35, 0.03);
  vec2 local = cell - 0.5;
  float d = roundBox(local, vec2(halfSize + grow), min(uRadius * 0.5, halfSize));
  float aa = max(fw.x, fw.y) * 0.75;
  float cover = (1.0 - smoothstep(-aa, aa, d)) * (1.0 - vacant);
  float which = floor(info.g * 255.0 + 0.5);
  float span = 2.0 * (halfSize + grow);
  vec2 uv = local / span + 0.5;
  vec2 dx = gx / span;
  vec2 dy = gy / span;
  if (wall > 0.5 && wall < 1.5) {
    uv.y = 1.0 - uv.y;
  } else if (wall > 1.5 && wall < 2.5) {
    uv = uv.yx;
    dx = dx.yx;
    dy = dy.yx;
  } else if (wall > 2.5) {
    uv = vec2(1.0 - uv.y, uv.x);
    dx = dx.yx;
    dy = dy.yx;
  }
  uv = clamp(uv, 0.0, 1.0);
  vec2 slot = vec2(mod(which, uGrid.x), floor(which / uGrid.x));
  float inner = 1.0 - 2.0 * uInset;
  vec2 atlasUv = vec2(
    (slot.x + uInset + uv.x * inner) / uGrid.x,
    1.0 - (slot.y + uInset + (1.0 - uv.y) * inner) / uGrid.y
  );
  vec2 scale = vec2(inner) / uGrid;
  vec3 image = textureGrad(uAtlas, atlasUv, dx * scale, dy * scale).rgb;
  float loaded = uLoaded[int(which)];
  vec3 placeholder = mix(uBackground.rgb, uLineColor, 0.06);
  vec3 color = mix(placeholder, image, loaded) * (0.88 + 0.22 * hover);
  return vec4(color * cover, cover) + result * (1.0 - cover);
}

void main() {
  vec2 ndc = gl_FragCoord.xy / uResolution * 2.0 - 1.0;
  vec4 view = uProjectionInverse * vec4(ndc, 1.0, 1.0);
  vec3 dir = normalize((uCameraMatrix * vec4(view.xyz / view.w, 0.0)).xyz);
  vec3 origin = uCameraMatrix[3].xyz;
  vec2 reach = max(abs(dir.xy), vec2(1e-6));
  float tx = (uHalf.x - sign(dir.x) * origin.x) / reach.x;
  float ty = (uHalf.y - sign(dir.y) * origin.y) / reach.y;
  float t = min(tx, ty);
  vec3 hit = origin + dir * t;
  float wall;
  vec2 cont;
  if (tx < ty) {
    wall = dir.x > 0.0 ? 3.0 : 2.0;
    cont = vec2(hit.y + uHalf.y, uTravel - hit.z);
  } else {
    wall = dir.y > 0.0 ? 1.0 : 0.0;
    cont = vec2(hit.x + uHalf.x, uTravel - hit.z);
  }
  vec2 gx = dFdx(cont);
  vec2 gy = dFdy(cont);
  vec2 fw = sqrt(gx * gx + gy * gy);
  float count = max(uSamples, 1.0);
  float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec4 content = vec4(0.0);
  for (int i = 0; i < 12; i++) {
    if (float(i) >= count) break;
    float offset = count > 1.0 ? ((float(i) + jitter) / count - 0.5) * uShutter : 0.0;
    content += surface(wall, cont + vec2(0.0, offset), fw, gx, gy);
  }
  content /= count;
  float haze = 1.0 - exp(-pow(t / uFogLength, 1.5));
  content *= (1.0 - haze) * (1.0 - uDim);
  float alpha = content.a + uBackground.a * (1.0 - content.a);
  vec3 color = content.rgb + uBackground.rgb * uBackground.a * (1.0 - content.a);
  gl_FragColor = vec4(color, alpha);
}
`;

const vertexShaderPlane = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShaderPlane = `
precision highp float;

uniform sampler2D uImage;
uniform float uImageAspect;
uniform float uPlaneAspect;
uniform float uRadius;
uniform float uOpacity;
uniform float uShade;
varying vec2 vUv;

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uPlaneAspect, 1.0);
  float d = roundBox(p, vec2(uPlaneAspect, 1.0) * 0.5, uRadius);
  float aa = fwidth(d);
  float cover = 1.0 - smoothstep(-aa, aa, d);
  vec2 uv = vUv - 0.5;
  if (uPlaneAspect < uImageAspect) {
    uv.x *= uPlaneAspect / uImageAspect;
  } else {
    uv.y *= uImageAspect / uPlaneAspect;
  }
  vec3 color = texture2D(uImage, uv + 0.5).rgb * uShade;
  float alpha = cover * uOpacity;
  gl_FragColor = vec4(color * alpha, alpha);
}
`;

interface SpringVar {
  value: number;
  velocity: number;
}

const updateSpring = (spring: SpringVar, target: number, dt: number, damping: number) => {
  const omega = (2 * Math.PI) / Math.max(damping, 0.02);
  const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
  const subDt = dt / steps;
  for (let i = 0; i < steps; i++) {
    const acc = omega * omega * (target - spring.value) - 2 * omega * spring.velocity;
    spring.velocity += acc * subDt;
    spring.value += spring.velocity * subDt;
  }
  return Math.abs(target - spring.value) > 1e-4 || Math.abs(spring.velocity) > 1e-4;
};

export interface PassageGalleryProps {
  items?: PassageGalleryItem[];
  colors?: [string, string];
  backgroundColor?: string;
  lanes?: number;
  gap?: number;
  radius?: number;
  photoFill?: number;
  accentFill?: number;
  lineOpacity?: number;
  fog?: number;
  speed?: number;
  boost?: number;
  blur?: number;
  look?: number;
  fov?: number;
  hover?: number;
  focusOnClick?: boolean;
  captions?: boolean;
  wheel?: boolean;
  dragScroll?: boolean;
  interactive?: boolean;
  seed?: number;
  paused?: boolean;
  dpr?: number;
  ariaLabel?: string;
  onFocusChange?: (item: PassageGalleryItem | null, index: number) => void;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

export interface PassageGalleryHandle {
  close: () => void;
  travel: (delta: number) => void;
}

export const PassageGallery = React.forwardRef<PassageGalleryHandle, PassageGalleryProps>(
  function PassageGallery(
    {
      items = DEFAULT_ITEMS,
      colors = ['#C8102E', '#FF4D6D'],
      backgroundColor = '#000000',
      lanes = 5,
      gap = 0.1,
      radius = 0.06,
      photoFill = 0.35,
      accentFill = 0,
      lineOpacity = 0.14,
      fog = 1,
      speed = 0.6,
      boost = 10,
      blur = 1,
      look = 1,
      fov = 72,
      hover = 1,
      focusOnClick = true,
      captions = true,
      wheel = false,
      dragScroll = false,
      interactive = true,
      seed = 0,
      paused = false,
      dpr = 2,
      ariaLabel = 'Photo tunnel. An ambient 3D visual journey through my gallery.',
      onFocusChange,
      className,
      style,
      children,
    },
    ref
  ) {
    const containerRef = React.useRef<HTMLDivElement>(null);
    const canvasRef = React.useRef<HTMLDivElement>(null);
    const instanceRef = React.useRef<{
      sync: () => void;
      close: () => void;
      travel: (delta: number) => void;
      destroy: () => void;
    } | null>(null);

    const reducedMotion = React.useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);
    const [focusedIndex, setFocusedIndex] = React.useState(-1);
    const [fallbackVisible, setFallbackVisible] = React.useState(false);

    const galleryItems = items.length ? items : DEFAULT_ITEMS;
    const itemsRef = React.useRef(galleryItems);

    const currentConfig = {
      items: galleryItems,
      colors,
      backgroundColor,
      lanes,
      gap,
      radius,
      photoFill,
      accentFill,
      lineOpacity,
      fog,
      speed,
      boost,
      blur,
      look,
      fov,
      hover,
      focusOnClick,
      captions,
      wheel,
      dragScroll,
      interactive,
      seed,
      paused,
      dpr,
      onFocusChange,
      reduced: reducedMotion,
    };
    const configRef = React.useRef(currentConfig);

    React.useEffect(() => {
      configRef.current = currentConfig;
      itemsRef.current = galleryItems;
      instanceRef.current?.sync();
    });

    React.useEffect(() => {
      const container = containerRef.current;
      const canvasHost = canvasRef.current;
      if (!container || !canvasHost) return;

      const initEngine = (
        containerEl: HTMLElement,
        canvasMount: HTMLElement,
        config: React.MutableRefObject<typeof currentConfig>,
        itemsSource: React.MutableRefObject<PassageGalleryItem[]>,
        onFocusUpdate: (idx: number) => void
      ) => {
        let renderer: THREE.WebGLRenderer;
        const doc = containerEl.ownerDocument;
        const canvas = doc.createElement('canvas');
        canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
        try {
          renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: false,
            premultipliedAlpha: true,
            powerPreference: 'high-performance',
          });
        } catch {
          return null;
        }
        canvasMount.appendChild(canvas);
        renderer.setClearColor(0, 0);

        const loadedFlags = Array(48).fill(0);
        const tunnelUniforms = {
          uResolution: { value: new THREE.Vector2(1, 1) },
          uCameraMatrix: { value: new THREE.Matrix4() },
          uProjectionInverse: { value: new THREE.Matrix4() },
          uHalf: { value: new THREE.Vector2(2.5, 1.5) },
          uTravel: { value: 0 },
          uShutter: { value: 0 },
          uSamples: { value: 1 },
          uGap: { value: 0.1 },
          uRadius: { value: 0.06 },
          uLineOpacity: { value: 0.12 },
          uLineColor: { value: new THREE.Color(1, 1, 1) },
          uFogLength: { value: 12 },
          uBackground: { value: new THREE.Vector4(0, 0, 0, 1) },
          uColorA: { value: new THREE.Color() },
          uColorB: { value: new THREE.Color() },
          uAtlas: { value: null as THREE.CanvasTexture | null },
          uCells: { value: null as THREE.DataTexture | null },
          uGrid: { value: new THREE.Vector2(1, 1) },
          uInset: { value: 0.004 },
          uLoaded: { value: loadedFlags },
          uHover: { value: new THREE.Vector4(-9, -9, -9, 0) },
          uHoverOut: { value: new THREE.Vector4(-9, -9, -9, 0) },
          uFocus: { value: new THREE.Vector4(-9, -9, -9, 0) },
          uDim: { value: 0 },
          uDpr: { value: 1 },
        };

        const tunnelMaterial = new THREE.ShaderMaterial({
          uniforms: tunnelUniforms,
          vertexShader: vertexShaderPassage,
          fragmentShader: fragmentShaderPassage,
          depthTest: false,
          depthWrite: false,
          blending: THREE.NoBlending,
        });

        const focusPlaneUniforms = {
          uImage: { value: null as THREE.Texture | null },
          uImageAspect: { value: 1 },
          uPlaneAspect: { value: 1 },
          uRadius: { value: 0.05 },
          uOpacity: { value: 1 },
          uShade: { value: 1 },
        };

        const focusPlaneMaterial = new THREE.ShaderMaterial({
          uniforms: focusPlaneUniforms,
          vertexShader: vertexShaderPlane,
          fragmentShader: fragmentShaderPlane,
          transparent: true,
          premultipliedAlpha: true,
          depthTest: false,
          depthWrite: false,
        });

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(72, 1, 0.05, 400);
        camera.rotation.order = 'YXZ';

        const tunnelGeo = new THREE.PlaneGeometry(2, 2);
        const tunnelMesh = new THREE.Mesh(tunnelGeo, tunnelMaterial);
        tunnelMesh.frustumCulled = false;
        tunnelMesh.renderOrder = 0;

        const planeGeo = new THREE.PlaneGeometry(1, 1);
        const planeMesh = new THREE.Mesh(planeGeo, focusPlaneMaterial);
        planeMesh.frustumCulled = false;
        planeMesh.renderOrder = 1;
        planeMesh.visible = false;

        scene.add(tunnelMesh, planeMesh);

        const cellsData = new Uint8Array(524288);
        const cellsTexture = new THREE.DataTexture(cellsData, 512, 256, THREE.RGBAFormat, THREE.UnsignedByteType);
        cellsTexture.minFilter = THREE.NearestFilter;
        cellsTexture.magFilter = THREE.NearestFilter;
        cellsTexture.generateMipmaps = false;
        tunnelUniforms.uCells.value = cellsTexture;

        let atlasCanvas: HTMLCanvasElement | null = null;
        let atlasTexture: THREE.CanvasTexture | null = null;
        let loadedImages: HTMLImageElement[] = [];
        const textureCache = new Map<number, THREE.Texture>();
        let cachedItemsKey = '';
        let cachedGridKey = '';
        let cellSlotSize = 512;
        let viewportW = 1;
        let viewportH = 1;
        let currentPixelRatio = 1;
        let halfLanesX = 2.5;
        let halfLanesY = 1.5;
        let lanesX = 5;
        let lanesY = 3;
        let travelZ = 0;
        let scrollVelocity = 0;
        let isIntersecting = false;
        let isDestroyed = false;
        let isContextLost = false;
        let animationFrameId = 0;
        let lastTimestamp = 0;
        let cachedColorsKey = '';

        const springYaw: SpringVar = { value: 0, velocity: 0 };
        const springPitch: SpringVar = { value: 0, velocity: 0 };
        const springPosX: SpringVar = { value: 0, velocity: 0 };
        const springPosY: SpringVar = { value: 0, velocity: 0 };
        const springBoost: SpringVar = { value: 0, velocity: 0 };
        const springHoverIn: SpringVar = { value: 0, velocity: 0 };
        const springHoverOut: SpringVar = { value: 0, velocity: 0 };
        const springFocus: SpringVar = { value: 0, velocity: 0 };
        const springDim: SpringVar = { value: 0, velocity: 0 };

        const mousePos = { x: 0, y: 0, inside: false };
        let pointerState: {
          id: number;
          x: number;
          y: number;
          lastX: number;
          lastY: number;
          at: number;
          moved: boolean;
          touch: boolean;
          samples: { t: number; v: number }[];
        } | null = null;
        let isLongPressBoost = false;
        let longPressTimer = 0;
        let wheelDeltaAcc = 0;
        let wheelLastTime = -1e9;

        interface FocusedState {
          wall: number;
          lane: number;
          row: number;
          which: number;
          target: number;
          aspect: SpringVar;
        }
        let focusedItem: FocusedState | null = null;
        let activeHoverCell: { wall: number; lane: number; row: number } | null = null;
        const cellImageLoaded = Array(48).fill(0);

        const trySetColor = (col: string, fallback: string, targetCol: THREE.Color) => {
          try {
            targetCol.set(col);
          } catch {
            targetCol.set(fallback);
          }
          return targetCol;
        };

        const updateColors = () => {
          const cfg = config.current;
          const key = `${cfg.colors[0]}|${cfg.colors[1]}|${cfg.backgroundColor}`;
          if (key === cachedColorsKey) return false;
          cachedColorsKey = key;

          trySetColor(cfg.colors[0], '#C8102E', tunnelUniforms.uColorA.value);
          trySetColor(cfg.colors[1], '#FF4D6D', tunnelUniforms.uColorB.value);

          const bgStr = cfg.backgroundColor.trim().toLowerCase();
          const isTransparent = bgStr === 'transparent' || bgStr === '';
          const bgColor = new THREE.Color(0x0a0a0a);
          if (!isTransparent) {
            trySetColor(cfg.backgroundColor, '#000000', bgColor);
          }
          const rgbObj = { r: 0, g: 0, b: 0 };
          bgColor.getRGB(rgbObj, THREE.SRGBColorSpace);
          tunnelUniforms.uBackground.value.set(rgbObj.r, rgbObj.g, rgbObj.b, isTransparent ? 0 : 1);

          const luminance = 0.2126 * bgColor.r + 0.7152 * bgColor.g + 0.0722 * bgColor.b;
          const isLight = !isTransparent && luminance > 0.35;
          tunnelUniforms.uLineColor.value.setRGB(isLight ? 0 : 1, isLight ? 0 : 1, isLight ? 0 : 1);
          return true;
        };

        const generateCells = () => {
          const cfg = config.current;
          const count = Math.min(itemsSource.current.length, 48);
          const key = [cfg.photoFill, cfg.accentFill, cfg.seed, count].join('|');
          if (key === cachedGridKey) return false;
          cachedGridKey = key;

          let seedVal = (Math.imul(Math.floor(131 * cfg.seed + 17) + 7, 0x9e3779b1) >>> 0) || 1;
          const random = () => {
            seedVal ^= seedVal << 13;
            seedVal ^= seedVal >>> 17;
            seedVal ^= seedVal << 5;
            return ((seedVal >>>= 0) / 0x100000000);
          };

          const pFill = clamp(cfg.photoFill, 0, 1);
          const aFill = clamp(cfg.accentFill, 0, 1 - pFill);
          let pool: number[] = [];
          const pickIndex = (excludeSet: Set<number>) => {
            if (!pool.length) {
              pool = Array.from({ length: count }, (_, idx) => idx);
              for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(random() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
              }
            }
            for (let i = pool.length - 1; i >= 0; i--) {
              if (!excludeSet.has(pool[i]) || count <= excludeSet.size) {
                return pool.splice(i, 1)[0];
              }
            }
            return pool.pop() ?? 0;
          };

          const recentIndices: number[] = [];
          for (let row = 0; row < 2048; row++) {
            for (let wall = 0; wall < 4; wall++) {
              for (let lane = 0; lane < 16; lane++) {
                const offset = ((4 * row + wall) * 16 + lane) * 4;
                const r1 = random();
                const r2 = random();
                if (count > 0 && r1 < pFill) {
                  const itemIdx = pickIndex(new Set(recentIndices));
                  recentIndices.push(itemIdx);
                  if (recentIndices.length > Math.min(6, Math.max(0, count - 2))) {
                    recentIndices.shift();
                  }
                  cellsData[offset] = 1;
                  cellsData[offset + 1] = itemIdx;
                  cellsData[offset + 2] = 0;
                } else {
                  cellsData[offset] = 0;
                  cellsData[offset + 1] = 0;
                  cellsData[offset + 2] = 0;
                }
                cellsData[offset + 3] = 255;
              }
            }
          }
          cellsTexture.needsUpdate = true;
          return true;
        };

        const disposeTextures = () => {
          textureCache.forEach(t => t.dispose());
          textureCache.clear();
          atlasTexture?.dispose();
          atlasTexture = null;
          atlasCanvas = null;
          loadedImages = [];
        };

        const buildAtlas = () => {
          const list = itemsSource.current.slice(0, 48);
          const key = list.map(item => item.src).join('\0');
          if (key === cachedItemsKey) return;
          cachedItemsKey = key;
          disposeTextures();
          loadedFlags.fill(0);
          cellImageLoaded.fill(0);

          const total = Math.max(list.length, 1);
          cellSlotSize = total <= 12 ? 640 : total <= 24 ? 512 : 384;
          const gridCols = Math.ceil(Math.sqrt(total));
          const gridRows = Math.ceil(total / gridCols);

          atlasCanvas = doc.createElement('canvas');
          atlasCanvas.width = gridCols * cellSlotSize;
          atlasCanvas.height = gridRows * cellSlotSize;
          const ctx = atlasCanvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#000000';
            ctx.fillRect(0, 0, atlasCanvas.width, atlasCanvas.height);
          }

          atlasTexture = new THREE.CanvasTexture(atlasCanvas);
          atlasTexture.colorSpace = THREE.SRGBColorSpace;
          atlasTexture.minFilter = THREE.LinearMipmapLinearFilter;
          atlasTexture.magFilter = THREE.LinearFilter;
          atlasTexture.generateMipmaps = true;
          atlasTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

          tunnelUniforms.uAtlas.value = atlasTexture;
          tunnelUniforms.uGrid.value.set(gridCols, gridRows);
          tunnelUniforms.uInset.value = 1.5 / cellSlotSize;

          const capturedCanvas = atlasCanvas;
          loadedImages = list.map((item, idx) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.decoding = 'async';
            img.onload = () => {
              if (isDestroyed || atlasCanvas !== capturedCanvas || !ctx) return;
              const size = Math.min(img.naturalWidth, img.naturalHeight);
              const sx = (img.naturalWidth - size) / 2;
              const sy = img.naturalHeight > img.naturalWidth
                ? Math.min(Math.max(0, (img.naturalHeight - size) * 0.18), img.naturalHeight - size)
                : (img.naturalHeight - size) / 2;
              const col = idx % gridCols;
              const row = Math.floor(idx / gridCols);
              ctx.drawImage(img, sx, sy, size, size, col * cellSlotSize, row * cellSlotSize, cellSlotSize, cellSlotSize);
              if (atlasTexture) atlasTexture.needsUpdate = true;
              cellImageLoaded[idx] = 1;
              requestRender();
            };
            img.src = item.src;
            return img;
          });
        };

        const updateViewport = () => {
          const cfg = config.current;
          const rect = containerEl.getBoundingClientRect();
          const dprVal = Math.min(window.devicePixelRatio || 1, Math.max(cfg.dpr, 0.5));
          const w = Math.max(1, Math.round(rect.width));
          const h = Math.max(1, Math.round(rect.height));
          if (w !== viewportW || h !== viewportH || dprVal !== currentPixelRatio) {
            viewportW = w;
            viewportH = h;
            currentPixelRatio = dprVal;
            renderer.setPixelRatio(currentPixelRatio);
            renderer.setSize(viewportW, viewportH, false);
            tunnelUniforms.uResolution.value.set(viewportW * currentPixelRatio, viewportH * currentPixelRatio);
            tunnelUniforms.uDpr.value = currentPixelRatio;
            return true;
          }
          return false;
        };

        const calculateFogLength = () => {
          return (12 / clamp(config.current.fog, 0.05, 4)) * Math.max(1, Math.hypot(halfLanesX, halfLanesY) / 2.9);
        };

        const updateLanes = () => {
          lanesX = clamp(Math.round(config.current.lanes), 2, 16);
          lanesY = clamp(Math.round(lanesX / Math.max(viewportW / viewportH, 0.2)), 2, 16);
          halfLanesX = lanesX / 2;
          halfLanesY = lanesY / 2;
          tunnelUniforms.uHalf.value.set(halfLanesX, halfLanesY);
        };

        const getCellTransform = (wall: number, lane: number, row: number) => {
          const zCoord = travelZ - (row + 0.5);
          const pos = new THREE.Vector3();
          const right = new THREE.Vector3();
          const up = new THREE.Vector3();
          const forward = new THREE.Vector3();

          if (wall === 0) {
            pos.set(lane + 0.5 - halfLanesX, -halfLanesY + 0.002, zCoord);
            right.set(1, 0, 0);
            up.set(0, 0, -1);
            forward.set(0, 1, 0);
          } else if (wall === 1) {
            pos.set(lane + 0.5 - halfLanesX, halfLanesY - 0.002, zCoord);
            right.set(1, 0, 0);
            up.set(0, 0, 1);
            forward.set(0, -1, 0);
          } else if (wall === 2) {
            pos.set(-halfLanesX + 0.002, lane + 0.5 - halfLanesY, zCoord);
            right.set(0, 0, -1);
            up.set(0, 1, 0);
            forward.set(1, 0, 0);
          } else {
            pos.set(halfLanesX - 0.002, lane + 0.5 - halfLanesY, zCoord);
            right.set(0, 0, 1);
            up.set(0, 1, 0);
            forward.set(-1, 0, 0);
          }

          const basisMat = new THREE.Matrix4().makeBasis(right, up, forward);
          const quat = new THREE.Quaternion().setFromRotationMatrix(basisMat);
          return { position: pos, quaternion: quat };
        };

        const pickCellAtCoord = (clientX: number, clientY: number) => {
          const rect = canvas.getBoundingClientRect();
          const ndc = new THREE.Vector3(
            ((clientX - rect.left) / rect.width) * 2 - 1,
            -(((clientY - rect.top) / rect.height) * 2 - 1),
            0.5
          );
          ndc.unproject(camera);
          const camPos = camera.position;
          const rayDir = ndc.sub(camPos).normalize();
          const absX = Math.max(Math.abs(rayDir.x), 1e-6);
          const absY = Math.max(Math.abs(rayDir.y), 1e-6);
          const tx = (halfLanesX - Math.sign(rayDir.x) * camPos.x) / absX;
          const ty = (halfLanesY - Math.sign(rayDir.y) * camPos.y) / absY;
          const tHit = Math.min(tx, ty);
          const hitPos = camPos.clone().addScaledVector(rayDir, tHit);

          let wall = 0;
          let contCoord = 0;
          if (tx < ty) {
            wall = rayDir.x > 0 ? 3 : 2;
            contCoord = hitPos.y + halfLanesY;
          } else {
            wall = rayDir.y > 0 ? 1 : 0;
            contCoord = hitPos.x + halfLanesX;
          }

          const rowFloat = travelZ - hitPos.z;
          const lane = Math.floor(contCoord);
          const row = Math.floor(rowFloat);
          const cfg = config.current;
          const uDist = contCoord - lane - 0.5;
          const vDist = rowFloat - row - 0.5;
          const halfGap = 0.5 - 0.5 * clamp(cfg.gap, 0, 0.6);
          const inside = Math.abs(uDist) <= halfGap && Math.abs(vDist) <= halfGap;

          const wrappedRow = ((row % 2048) + 2048) % 2048;
          const offset = ((4 * wrappedRow + wall) * 16 + clamp(lane, 0, 15)) * 4;
          const cellKind = cellsData[offset];
          const cellWhich = cellsData[offset + 1];

          const fogLen = calculateFogLength();
          const visibility = Math.exp(-Math.pow(tHit / fogLen, 1.5));

          return {
            wall,
            lane,
            row,
            wrapped: wrappedRow,
            kind: inside ? cellKind : 0,
            which: cellWhich,
            clear: visibility,
            t: tHit,
          };
        };

        const loadHighResTexture = (idx: number) => {
          const img = loadedImages[idx];
          if (!img || !img.complete || !img.naturalWidth || textureCache.has(idx)) return;
          const tex = new THREE.Texture(img);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = true;
          tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
          tex.needsUpdate = true;
          textureCache.set(idx, tex);
          renderer.initTexture(tex);
        };

        const closeFocus = () => {
          if (focusedItem && focusedItem.target !== 0) {
            focusedItem.target = 0;
            onFocusUpdate(-1);
            requestRender();
          }
        };

        const resetHover = () => {
          if (activeHoverCell) {
            tunnelUniforms.uHoverOut.value.copy(tunnelUniforms.uHover.value);
            springHoverOut.value = springHoverIn.value;
            springHoverOut.velocity = 0;
            activeHoverCell = null;
            springHoverIn.value = 0;
            springHoverIn.velocity = 0;
            tunnelUniforms.uHover.value.set(-9, -9, -9, 0);
          }
          containerEl.style.cursor = '';
        };

        const updateHoverAt = (clientX: number, clientY: number) => {
          const cfg = config.current;
          if (!cfg.interactive || focusedItem || pointerState) {
            resetHover();
            return;
          }
          const hit = pickCellAtCoord(clientX, clientY);
          const isValidTarget = hit.kind === 1;
          const cellInfo = isValidTarget ? hit : null;

          if (
            !cellInfo ||
            !activeHoverCell ||
            activeHoverCell.wall !== cellInfo.wall ||
            activeHoverCell.lane !== cellInfo.lane ||
            activeHoverCell.row !== cellInfo.wrapped
          ) {
            if (activeHoverCell) {
              tunnelUniforms.uHoverOut.value.copy(tunnelUniforms.uHover.value);
              springHoverOut.value = springHoverIn.value;
              springHoverOut.velocity = 0;
            }
            activeHoverCell = cellInfo ? { wall: cellInfo.wall, lane: cellInfo.lane, row: cellInfo.wrapped } : null;
            if (cellInfo && cellInfo.kind === 1) {
              loadHighResTexture(cellInfo.which);
            }
            springHoverIn.value = 0;
            springHoverIn.velocity = 0;
            if (cellInfo) {
              tunnelUniforms.uHover.value.set(cellInfo.wall, cellInfo.lane, cellInfo.wrapped, 0);
            } else {
              tunnelUniforms.uHover.value.set(-9, -9, -9, 0);
            }
          }
          containerEl.style.cursor =
            cellInfo && cellInfo.kind === 1 && cfg.focusOnClick && cellInfo.clear > 0.25 ? 'pointer' : '';
        };

        const requestRender = () => {
          if (isDestroyed || isContextLost || !isIntersecting || animationFrameId) return;
          animationFrameId = requestAnimationFrame(renderLoop);
        };

        function renderLoop(now: number) {
          animationFrameId = 0;
          if (isDestroyed || isContextLost) return;

          const cfg = config.current;
          const dt = lastTimestamp ? Math.min(Math.max((now - lastTimestamp) / 1000, 0), 0.1) : 1 / 60;
          lastTimestamp = now;

          const isReduced = cfg.reduced;
          let needsNextFrame = false;

          if (updateColors()) needsNextFrame = true;
          updateLanes();

          const lookFactor = isReduced ? 0 : clamp(cfg.look, 0, 3) * (focusedItem ? 0.3 : 1);
          const mx = mousePos.inside ? mousePos.x : 0;
          const my = mousePos.inside ? mousePos.y : 0;

          needsNextFrame = updateSpring(springYaw, -0.12 * mx * lookFactor, dt, 1.1) || needsNextFrame;
          needsNextFrame = updateSpring(springPitch, 0.08 * my * lookFactor, dt, 1.1) || needsNextFrame;
          needsNextFrame = updateSpring(springPosX, 0.16 * mx * halfLanesX * Math.min(lookFactor, 1), dt, 1.3) || needsNextFrame;
          needsNextFrame = updateSpring(springPosY, 0.16 * my * halfLanesY * Math.min(lookFactor, 1), dt, 1.3) || needsNextFrame;
          needsNextFrame = updateSpring(springBoost, isLongPressBoost && !isReduced ? 1 : 0, dt, isLongPressBoost ? 0.9 : 0.7) || needsNextFrame;

          const isRecentWheel = now - wheelLastTime < 1200;
          const baseSpeed = isReduced || focusedItem ? 0 : cfg.speed;
          const normalSpeed = cfg.paused || isRecentWheel ? 0 : baseSpeed;
          const targetVelocity =
            normalSpeed +
            (Math.max(cfg.boost, 1) * Math.max(Math.abs(baseSpeed), 0.3) * Math.sign(baseSpeed || 1) - normalSpeed) *
              springBoost.value *
              (isReduced || focusedItem ? 0 : 1);

          if (!pointerState || !pointerState.moved) {
            const easeFactor = focusedItem ? 0.12 : 0.45;
            scrollVelocity += (targetVelocity - scrollVelocity) * (1 - Math.exp(-dt / easeFactor));
          }

          if (!pointerState || !pointerState.moved) {
            const stepWheel = wheelDeltaAcc * (1 - Math.exp(-dt / (isReduced ? 0.02 : 0.16)));
            wheelDeltaAcc -= stepWheel;
            if (Math.abs(wheelDeltaAcc) < 1e-4) wheelDeltaAcc = 0;
            travelZ += scrollVelocity * dt + stepWheel;
          }

          if (Math.abs(scrollVelocity) > 1e-4 || Math.abs(targetVelocity) > 1e-4) needsNextFrame = true;
          if (wheelDeltaAcc !== 0 || isRecentWheel) needsNextFrame = true;

          travelZ = ((travelZ % 2048) + 2048) % 2048;

          camera.fov = clamp(cfg.fov, 30, 110);
          camera.aspect = viewportW / viewportH;
          camera.updateProjectionMatrix();
          camera.position.set(springPosX.value, springPosY.value, 0);
          camera.rotation.set(springPitch.value, springYaw.value, 0, 'YXZ');
          camera.updateMatrixWorld();

          tunnelUniforms.uCameraMatrix.value.copy(camera.matrixWorld);
          tunnelUniforms.uProjectionInverse.value.copy(camera.projectionMatrixInverse);
          tunnelUniforms.uTravel.value = travelZ;

          const blurFactor = isReduced ? 0 : clamp(cfg.blur, 0, 3);
          const shutterVal = Math.min(0.03 * Math.abs(scrollVelocity) * blurFactor, 0.9);
          tunnelUniforms.uShutter.value = shutterVal * Math.sign(scrollVelocity || 1);
          tunnelUniforms.uSamples.value = shutterVal > 0.03 ? Math.min(12, Math.ceil(shutterVal / 0.05) + 2) : 1;
          tunnelUniforms.uGap.value = clamp(cfg.gap, 0, 0.6);
          tunnelUniforms.uRadius.value = clamp(cfg.radius, 0, 1);
          tunnelUniforms.uLineOpacity.value = clamp(cfg.lineOpacity, 0, 1);
          tunnelUniforms.uFogLength.value = calculateFogLength();

          for (let i = 0; i < 48; i++) {
            if (cellImageLoaded[i] && loadedFlags[i] < 1) {
              loadedFlags[i] = isReduced ? 1 : Math.min(1, loadedFlags[i] + dt / 0.6);
              needsNextFrame = true;
            }
          }

          needsNextFrame = updateSpring(springHoverIn, activeHoverCell ? clamp(cfg.hover, 0, 2) : 0, dt, 0.35) || needsNextFrame;
          needsNextFrame = updateSpring(springHoverOut, 0, dt, 0.35) || needsNextFrame;
          tunnelUniforms.uHover.value.w = Math.max(springHoverIn.value, 0);
          tunnelUniforms.uHoverOut.value.w = Math.max(springHoverOut.value, 0);

          if (focusedItem) {
            const targetFocus = focusedItem.target;
            needsNextFrame = updateSpring(springFocus, targetFocus, dt, isReduced ? 0.12 : 0.7) || needsNextFrame;
            needsNextFrame = updateSpring(springDim, 0.72 * targetFocus, dt, 0.7) || needsNextFrame;

            const focusProg = clamp(springFocus.value, 0, 1.05);
            const clampedProg = clamp(focusProg, 0, 1);
            const wallTransform = getCellTransform(focusedItem.wall, focusedItem.lane, focusedItem.row);

            const camForward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
            const focusTargetPos = camera.position.clone().addScaledVector(camForward, 2.2);
            const camVisibleH = 4.4 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
            const camVisibleW = camVisibleH * camera.aspect;
            const imgAspect = focusPlaneUniforms.uImageAspect.value;

            needsNextFrame = updateSpring(focusedItem.aspect, targetFocus ? imgAspect : 1, dt, 0.9) || needsNextFrame;

            let planeH = 0.66 * camVisibleH;
            let planeW = planeH * imgAspect;
            if (planeW > 0.82 * camVisibleW) {
              planeW = 0.82 * camVisibleW;
              planeH = planeW / imgAspect;
            }

            const cellSpan = 1 - clamp(cfg.gap, 0, 0.6);
            const currentAspect = clamp(focusedItem.aspect.value, Math.min(1, imgAspect), Math.max(1, imgAspect));
            const scaleSize = (cellSpan + (Math.sqrt(planeW * planeH) - cellSpan) * clampedProg) / Math.sqrt(currentAspect);

            planeMesh.position.lerpVectors(wallTransform.position, focusTargetPos, clampedProg);
            const arcOffset = 0.35 * Math.sin(Math.PI * clampedProg);
            planeMesh.position.addScaledVector(new THREE.Vector3(0, 0, 1).applyQuaternion(wallTransform.quaternion), arcOffset);
            planeMesh.quaternion.slerpQuaternions(wallTransform.quaternion, camera.quaternion, clampedProg);
            planeMesh.scale.set(scaleSize * currentAspect, scaleSize, 1);
            planeMesh.visible = focusProg > 5e-4 || targetFocus > 0;

            focusPlaneUniforms.uPlaneAspect.value = currentAspect;
            const baseCorner = Math.min(0.5 * clamp(cfg.radius, 0, 1), 0.5 * cellSpan) / cellSpan;
            focusPlaneUniforms.uRadius.value = baseCorner + (0.018 - baseCorner) * clampedProg;

            const distToCam = getCellTransform(focusedItem.wall, focusedItem.lane, focusedItem.row).position.distanceTo(camera.position);
            const fogDist = Math.exp(-Math.pow(distToCam / calculateFogLength(), 1.5));
            focusPlaneUniforms.uShade.value =
              (0.88 + 0.12 * clampedProg) * (fogDist + (1 - fogDist) * clampedProg) * (1 - springDim.value * (1 - clampedProg));
            focusPlaneUniforms.uOpacity.value = 1;

            tunnelUniforms.uFocus.value.w = targetFocus > 0 || focusProg > 0.002 ? 1 : 0;
            tunnelUniforms.uDim.value = springDim.value;

            if (targetFocus === 0 && focusProg <= 0.002 && Math.abs(springFocus.velocity) < 0.02) {
              focusedItem = null;
              springFocus.value = 0;
              springFocus.velocity = 0;
              planeMesh.visible = false;
              tunnelUniforms.uFocus.value.set(-9, -9, -9, 0);
            }
          } else {
            needsNextFrame = updateSpring(springDim, 0, dt, 0.7) || needsNextFrame;
            tunnelUniforms.uDim.value = Math.max(springDim.value, 0);
          }

          renderer.render(scene, camera);
          if (needsNextFrame) requestRender();
        }

        const onPointerMove = (e: PointerEvent) => {
          if (!config.current.interactive) return;
          if (e.pointerType !== 'touch') {
            const rect = containerEl.getBoundingClientRect();
            mousePos.inside = true;
            mousePos.x = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
            mousePos.y = clamp(-(((e.clientY - rect.top) / rect.height) * 2 - 1), -1, 1);
          }
          if (pointerState && pointerState.id === e.pointerId) {
            const dx = e.clientX - pointerState.x;
            const dy = e.clientY - pointerState.y;
            if (!pointerState.moved && Math.hypot(dx, dy) > 6) {
              pointerState.moved = true;
              window.clearTimeout(longPressTimer);
              isLongPressBoost = false;
            }
            if (pointerState.moved && !focusedItem && config.current.dragScroll) {
              const delta =
                ((pointerState.touch ? e.clientX - pointerState.lastX : e.clientY - pointerState.lastY) /
                  Math.max(viewportH, 1)) *
                6 *
                (pointerState.touch ? -1 : 1);
              travelZ += delta;
              const now = performance.now();
              pointerState.samples.push({ t: now, v: delta });
              while (pointerState.samples.length && now - pointerState.samples[0].t > 90) {
                pointerState.samples.shift();
              }
            }
            pointerState.lastX = e.clientX;
            pointerState.lastY = e.clientY;
          } else if (e.pointerType !== 'touch') {
            updateHoverAt(e.clientX, e.clientY);
          }
          requestRender();
        };

        const onPointerDown = (e: PointerEvent) => {
          if (!config.current.interactive || !e.isPrimary || e.button > 0) return;
          pointerState = {
            id: e.pointerId,
            x: e.clientX,
            y: e.clientY,
            lastX: e.clientX,
            lastY: e.clientY,
            at: performance.now(),
            moved: false,
            touch: e.pointerType === 'touch',
            samples: [],
          };
          if (e.pointerType !== 'touch') {
            try {
              canvasMount.setPointerCapture(e.pointerId);
            } catch {}
          }
          window.clearTimeout(longPressTimer);
          if (!focusedItem && config.current.dragScroll) {
            longPressTimer = window.setTimeout(() => {
              if (pointerState && !pointerState.moved && !focusedItem) {
                isLongPressBoost = true;
                resetHover();
                requestRender();
              }
            }, 220);
          }
          requestRender();
        };

        const onPointerUp = (e: PointerEvent, isCancel: boolean) => {
          if (!pointerState || pointerState.id !== e.pointerId) return;
          const cfg = config.current;
          const captured = pointerState;
          pointerState = null;
          window.clearTimeout(longPressTimer);
          const wasBoosting = isLongPressBoost;
          isLongPressBoost = false;

          try {
            if (canvasMount.hasPointerCapture(e.pointerId)) {
              canvasMount.releasePointerCapture(e.pointerId);
            }
          } catch {}

          if (captured.moved && !focusedItem && cfg.dragScroll) {
            const now = performance.now();
            const validSamples = captured.samples.filter(s => now - s.t < 90);
            if (validSamples.length > 1) {
              const span = Math.max((validSamples[validSamples.length - 1].t - validSamples[0].t) / 1000, 1 / 60);
              const totalV = validSamples.reduce((sum, s) => sum + s.v, 0);
              scrollVelocity = clamp(totalV / span, -40, 40);
            }
          } else if (!isCancel && !captured.moved && !wasBoosting) {
            if (focusedItem) {
              closeFocus();
            } else if (cfg.focusOnClick) {
              const hit = pickCellAtCoord(e.clientX, e.clientY);
              if (hit.kind === 1 && hit.clear > 0.25) {
                const img = loadedImages[hit.which];
                if (img && img.complete && img.naturalWidth) {
                  loadHighResTexture(hit.which);
                  const tex = textureCache.get(hit.which);
                  if (tex) {
                    focusPlaneUniforms.uImage.value = tex;
                    focusPlaneUniforms.uImageAspect.value = img.naturalWidth / img.naturalHeight;
                    focusedItem = {
                      wall: hit.wall,
                      lane: hit.lane,
                      row: hit.row,
                      which: hit.which,
                      target: 1,
                      aspect: { value: 1, velocity: 0 },
                    };
                    tunnelUniforms.uFocus.value.set(hit.wall, hit.lane, hit.wrapped, 0);
                    onFocusUpdate(hit.which);
                    requestRender();
                  }
                }
              }
            }
          }
          if (e.pointerType !== 'touch') {
            updateHoverAt(e.clientX, e.clientY);
          }
          requestRender();
        };

        const onPointerLeave = (e: PointerEvent) => {
          if (!pointerState || pointerState.id !== e.pointerId) {
            mousePos.inside = false;
            resetHover();
            requestRender();
          }
        };

        const onWheel = (e: WheelEvent) => {
          const cfg = config.current;
          if (!cfg.wheel || !cfg.interactive) return;
          e.preventDefault();
          const modeMultiplier = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewportH : 1;
          const delta = clamp((e.deltaY + e.deltaX) * modeMultiplier, -240, 240);
          if (focusedItem && focusedItem.target === 1) {
            closeFocus();
          }
          wheelDeltaAcc += 0.012 * delta;
          wheelLastTime = performance.now();
          requestRender();
        };

        const onKeyDown = (e: KeyboardEvent) => {
          if (!config.current.interactive) return;
          if (e.key === 'Escape') {
            closeFocus();
          }
        };

        canvasMount.addEventListener('pointerdown', onPointerDown);
        canvasMount.addEventListener('pointermove', onPointerMove);
        canvasMount.addEventListener('pointerup', e => onPointerUp(e, false));
        canvasMount.addEventListener('pointercancel', e => onPointerUp(e, true));
        canvasMount.addEventListener('pointerleave', onPointerLeave);
        if (config.current.wheel) {
          canvasMount.addEventListener('wheel', onWheel, { passive: false });
        }
        containerEl.addEventListener('keydown', onKeyDown);

        const resizeObserver = new ResizeObserver(() => {
          if (updateViewport()) requestRender();
        });
        resizeObserver.observe(containerEl);

        const intersectionObserver =
          typeof IntersectionObserver === 'undefined'
            ? null
            : new IntersectionObserver(
                ([entry]) => {
                  isIntersecting = entry.isIntersecting;
                  if (isIntersecting) {
                    lastTimestamp = 0;
                    requestRender();
                  } else if (animationFrameId) {
                    cancelAnimationFrame(animationFrameId);
                    animationFrameId = 0;
                  }
                },
                { rootMargin: '80px' }
              );
        if (intersectionObserver) {
          intersectionObserver.observe(containerEl);
        } else {
          isIntersecting = true;
        }

        const onContextLost = (e: Event) => {
          e.preventDefault();
          isContextLost = true;
          if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
            animationFrameId = 0;
          }
        };

        const onContextRestored = () => {
          isContextLost = false;
          cachedColorsKey = '';
          cachedGridKey = '';
          cachedItemsKey = '';
          generateCells();
          buildAtlas();
          requestRender();
        };

        canvas.addEventListener('webglcontextlost', onContextLost);
        canvas.addEventListener('webglcontextrestored', onContextRestored);

        updateViewport();
        updateLanes();
        updateColors();
        generateCells();
        buildAtlas();

        planeMesh.visible = true;
        renderer.compile(scene, camera);
        planeMesh.visible = false;
        requestRender();

        return {
          sync: () => {
            updateViewport();
            generateCells();
            buildAtlas();
            if (focusedItem && focusedItem.which >= itemsSource.current.length) {
              closeFocus();
            }
            lastTimestamp = 0;
            requestRender();
          },
          close: closeFocus,
          travel: (delta: number) => {
            scrollVelocity += 2 * delta;
            requestRender();
          },
          destroy: () => {
            isDestroyed = true;
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
            window.clearTimeout(longPressTimer);
            intersectionObserver?.disconnect();
            resizeObserver.disconnect();
            canvasMount.removeEventListener('pointerdown', onPointerDown);
            canvasMount.removeEventListener('pointermove', onPointerMove);
            canvasMount.removeEventListener('pointerup', e => onPointerUp(e, false));
            canvasMount.removeEventListener('pointercancel', e => onPointerUp(e, true));
            canvasMount.removeEventListener('pointerleave', onPointerLeave);
            canvasMount.removeEventListener('wheel', onWheel);
            containerEl.removeEventListener('keydown', onKeyDown);
            containerEl.style.cursor = '';
            canvas.removeEventListener('webglcontextlost', onContextLost);
            canvas.removeEventListener('webglcontextrestored', onContextRestored);
            loadedImages.forEach(img => {
              if (img) img.onload = null;
            });
            disposeTextures();
            cellsTexture.dispose();
            tunnelGeo.dispose();
            planeGeo.dispose();
            tunnelMaterial.dispose();
            focusPlaneMaterial.dispose();
            renderer.dispose();
            if (!renderer.getContext().isContextLost()) {
              renderer.forceContextLoss();
            }
            canvas.remove();
          },
        };
      };

      const instance = initEngine(container, canvasHost, configRef, itemsRef, idx => {
        setFocusedIndex(idx);
        const item = idx >= 0 ? itemsRef.current[idx] ?? null : null;
        configRef.current.onFocusChange?.(item, idx);
      });

      if (!instance) {
        const fallbackTimer = requestAnimationFrame(() => setFallbackVisible(true));
        return () => cancelAnimationFrame(fallbackTimer);
      }

      instanceRef.current = instance;
      return () => {
        instance.destroy();
        instanceRef.current = null;
      };
    }, []);

    React.useImperativeHandle(
      ref,
      () => ({
        close: () => instanceRef.current?.close(),
        travel: delta => instanceRef.current?.travel(delta),
      }),
      []
    );

    const bgParsed = backgroundColor.trim().toLowerCase();
    const isBgTransparent = bgParsed === 'transparent' || bgParsed === '';
    const activeItem = focusedIndex >= 0 ? galleryItems[focusedIndex] : null;

    const isLightText = !isBgTransparent && (() => {
      const hex = backgroundColor.replace('#', '');
      if (!/^[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(hex)) return false;
      const fullHex = hex.length === 3 ? hex.replace(/./g, c => c + c) : hex;
      const r = parseInt(fullHex.slice(0, 2), 16);
      const g = parseInt(fullHex.slice(2, 4), 16);
      const b = parseInt(fullHex.slice(4, 6), 16);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 > 0.6;
    })();

    return (
      <div
        ref={containerRef}
        className={cn('relative h-full min-h-[420px] w-full overflow-hidden select-none', className)}
        style={{ backgroundColor: isBgTransparent ? undefined : backgroundColor, ...style }}
        role="region"
        aria-roledescription="gallery"
        aria-label={ariaLabel}
        tabIndex={0}
      >
        <div ref={canvasRef} style={overlayCanvasStyle} />

        {fallbackVisible && (
          <div style={{ ...centeredOverlayStyle, gap: 12, flexWrap: 'wrap', padding: 24, alignContent: 'center' }}>
            {galleryItems.slice(0, 6).map(it => (
              <img
                key={it.src}
                src={it.src}
                alt={it.alt}
                style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 8 }}
              />
            ))}
          </div>
        )}

        <ul style={srOnlyStyle}>
          {galleryItems.map(it => (
            <li key={it.src}>{it.alt}</li>
          ))}
        </ul>

        {captions && (
          <div
            aria-live="polite"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: '5%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 4,
              pointerEvents: 'none',
              opacity: activeItem ? 1 : 0,
              transform: activeItem ? 'translateY(0)' : 'translateY(6px)',
              transition: activeItem
                ? 'opacity 420ms ease 380ms, transform 520ms cubic-bezier(0.22, 1, 0.36, 1) 380ms'
                : 'opacity 160ms ease, transform 160ms ease',
              color: isLightText ? 'rgba(10, 10, 10, 0.92)' : 'rgba(255, 255, 255, 0.92)',
              fontSize: 14,
              lineHeight: 1.4,
              textAlign: 'center',
            }}
          >
            {activeItem && (
              <>
                <span className="font-semibold text-base sm:text-lg tracking-tight drop-shadow-md text-white">
                  {activeItem.title ?? activeItem.alt}
                </span>
                {activeItem.subtitle && (
                  <span className="text-xs sm:text-sm text-neutral-300 font-mono tracking-wide max-w-md px-4">
                    {activeItem.subtitle}
                  </span>
                )}
                <span
                  style={{
                    opacity: 0.6,
                    fontVariantNumeric: 'tabular-nums',
                    fontSize: 12,
                  }}
                  className="mt-1 font-mono text-accent"
                >
                  {String(focusedIndex + 1).padStart(2, '0')} / {String(galleryItems.length).padStart(2, '0')}
                </span>
              </>
            )}
          </div>
        )}

        {children && (
          <div style={centeredOverlayStyle}>
            <div style={{ pointerEvents: 'auto' }}>{children}</div>
          </div>
        )}
      </div>
    );
  }
);

PassageGallery.displayName = 'PassageGallery';
export default PassageGallery;
