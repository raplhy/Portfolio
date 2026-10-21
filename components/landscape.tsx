"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { cn } from "@/lib/utils";

export interface LandscapeProps {
  /** How fast the camera flies forward. @default 1 */
  speed?: number;
  /** Camera height above sea level. @default 5.5 */
  altitude?: number;
  /** Field of view, lower is more telephoto. @default 1.2 */
  focal?: number;
  /** Downward tilt of the camera, in radians. @default 0 */
  pitch?: number;
  /** Height of the terrain. @default 3.2 */
  elevation?: number;
  /** Size of the landforms, lower is broader. @default 0.15 */
  scale?: number;
  /** How much fine detail rides on top of the landforms. @default 1 */
  detail?: number;
  /** Ray marching steps, higher is cleaner and slower. @default 80 */
  steps?: number;
  /** Samples per pixel used to smooth the silhouette, 1 to 4. @default 2 */
  samples?: number;
  /** How far the camera can see. @default 42 */
  distance?: number;
  /** Distance at which the terrain starts dissolving into the sky. @default 22 */
  fogStart?: number;
  /** Distance over which the depth gradient completes. @default 35 */
  rampDistance?: number;
  /** Colour of the nearest ground. @default "#2e1065" */
  color?: string;
  /** Colour of the middle distance. @default "#0a0a0a" */
  midColor?: string;
  /** Colour of the far ground. @default "#d946ef" */
  farColor?: string;
  /** Colour of the light catching the ridges. @default "#f0abfc" */
  rimColor?: string;
  /** How tightly the rim clings to the crests. @default 4 */
  rimPower?: number;
  /** Brightness of the rim. @default 1.2 */
  rimStrength?: number;
  /** Colour of the scanner rings sweeping outward. @default "#a855f7" */
  ringColor?: string;
  /** How close together the rings are. @default 0.5 */
  ringSpacing?: number;
  /** How fast the rings travel. @default 2.5 */
  ringSpeed?: number;
  /** Thickness of each ring. @default 0.04 */
  ringWidth?: number;
  /** Brightness of the rings. @default 0.4 */
  ringStrength?: number;
  /** Overall brightness before the highlight rolloff. @default 1 */
  gain?: number;
  /** Film grain strength, 0 to 1. @default 0.05 */
  grain?: number;
  /** Grain refreshes per second. @default 24 */
  grainRate?: number;
  /** Corner darkening, 0 to 1. @default 0.2 */
  vignette?: number;
  /** Sky colour, or "transparent" to show the page through. @default "#0a0a0a" */
  backgroundColor?: string;
  /** Master alpha. @default 1 */
  opacity?: number;
  /** Let the pointer steer the camera. @default true */
  cursorInteraction?: boolean;
  /** How far the pointer swings the heading. @default 0.5 */
  cursorSteer?: number;
  /** Freeze the animation. @default false */
  paused?: boolean;
  /** Scale back resolution when the frame budget slips. @default true */
  adaptiveQuality?: boolean;
  /** Frame rate the quality meter aims to hold. @default 60 */
  targetFps?: number;
  /** Upper device pixel ratio bound. @default 1.75 */
  dpr?: number;
  /** Optional className applied to the root. */
  className?: string;
  /** Content layered above the terrain. */
  children?: React.ReactNode;
}

const vertexShader = `
varying vec2 vPlane;

void main() {
  vPlane = uv;
  gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
}
`;

const createColor = (input: string, fallback: string) => {
  const color = new THREE.Color();
  try {
    color.setStyle(input, THREE.LinearSRGBColorSpace);
  } catch {
    color.setStyle(fallback, THREE.LinearSRGBColorSpace);
  }
  return color;
};

const applyColor = (target: THREE.Color, input: string) => {
  try {
    target.setStyle(input, THREE.LinearSRGBColorSpace);
  } catch {
    return;
  }
};

const clamp = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, val));

const subscribeDpr = (onChange: () => void) => {
  const mql = window.matchMedia("(min-resolution: 2dppx)");
  mql.addEventListener("change", onChange);
  window.addEventListener("resize", onChange);
  return () => {
    mql.removeEventListener("change", onChange);
    window.removeEventListener("resize", onChange);
  };
};

const getDprSnapshot = () => window.devicePixelRatio || 1;

interface PointerState {
  x: number;
  y: number;
  inside: boolean;
}

interface LandscapeSceneProps extends Required<Omit<LandscapeProps, "className" | "children" | "dpr">> {
  ceiling: number;
  readPointer: () => PointerState;
}

const LandscapeScene: React.FC<LandscapeSceneProps> = ({
  speed,
  altitude,
  focal,
  pitch,
  elevation,
  scale,
  detail,
  steps,
  samples,
  distance,
  fogStart,
  rampDistance,
  color,
  midColor,
  farColor,
  rimColor,
  rimPower,
  rimStrength,
  ringColor,
  ringSpacing,
  ringSpeed,
  ringWidth,
  ringStrength,
  gain,
  grain,
  grainRate,
  vignette,
  backgroundColor,
  opacity,
  cursorInteraction,
  cursorSteer,
  paused,
  adaptiveQuality,
  targetFps,
  ceiling,
  readPointer,
}) => {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const clockRef = useRef(0);
  const steerRef = useRef({ x: 0, y: 0 });
  const qualityRef = useRef({ frames: 0, span: 0, wins: 0, cap: 4 });

  const { gl, size } = useThree();

  const stepCount = Math.round(clamp(steps, 24, 200));
  const sampleCount = Math.round(clamp(samples, 1, 4));

  const fragmentShader = useMemo(() => {
    const offsets =
      sampleCount <= 1
        ? [[0, 0]]
        : sampleCount === 2
        ? [
            [-0.25, 0.25],
            [0.25, -0.25],
          ]
        : sampleCount === 3
        ? [
            [0, -0.3],
            [-0.28, 0.18],
            [0.28, 0.18],
          ]
        : [
            [-0.375, -0.125],
            [-0.125, 0.375],
            [0.125, -0.375],
            [0.375, 0.125],
          ];

    const sampleLines = offsets
      .map(
        ([ox, oy]) =>
          `  acc += trace(field + vec2(${ox.toFixed(3)}, ${oy.toFixed(3)}) * texel);`
      )
      .join("\n");

    return `
precision highp float;

varying vec2 vPlane;

uniform vec2 uCanvas;
uniform float uClock;
uniform float uSpeed;
uniform float uAltitude;
uniform float uFocal;
uniform float uPitch;
uniform float uElevation;
uniform float uScale;
uniform float uDetail;
uniform float uDistance;
uniform float uFogStart;
uniform float uRamp;
uniform vec3 uNearC;
uniform vec3 uMidC;
uniform vec3 uFarC;
uniform vec3 uRim;
uniform float uRimPower;
uniform float uRimGain;
uniform vec3 uRingC;
uniform float uRingSpacing;
uniform float uRingSpeed;
uniform float uRingWidth;
uniform float uRingGain;
uniform float uGain;
uniform float uGrain;
uniform float uGrainRate;
uniform float uVignette;
uniform vec3 uBackdrop;
uniform float uBackdropAlpha;
uniform float uOpacity;
uniform vec2 uSteer;

float shuffle(vec2 seed) {
  vec3 drift = fract(vec3(seed.xyx) * vec3(0.1031, 0.1030, 0.0973));
  drift += dot(drift, drift.yzx + 33.33);
  return fract((drift.x + drift.y) * drift.z);
}

float swell(vec2 p) {
  vec2 base = floor(p);
  vec2 slide = fract(p);
  slide = slide * slide * (3.0 - 2.0 * slide);
  float a = shuffle(base);
  float b = shuffle(base + vec2(1.0, 0.0));
  float c = shuffle(base + vec2(0.0, 1.0));
  float d = shuffle(base + vec2(1.0, 1.0));
  return mix(mix(a, b, slide.x), mix(c, d, slide.x), slide.y);
}

float terrain(vec2 p) {
  mat2 twist = mat2(0.86, 0.51, -0.51, 0.86);
  vec2 q = p * uScale;
  float lift = swell(q) * 1.0;
  q = twist * q * 2.64;
  lift += swell(q) * 0.32 * uDetail;
  q = twist * q * 2.31;
  lift += swell(q) * 0.08 * uDetail;
  return lift * uElevation;
}

float softClip(float x) {
  float fall = exp(-2.0 * max(x, 0.0));
  return (1.0 - fall) / (1.0 + fall);
}

vec4 trace(vec2 field) {
  float t = uClock;

  vec3 eye = vec3(uSteer.x * 6.0, uAltitude, t * uSpeed * 3.0);

  vec3 dir = normalize(vec3(field, uFocal));

  float tilt = uPitch + uSteer.y * 0.25;
  float ct = cos(tilt);
  float st = sin(tilt);
  dir.yz = mat2(ct, -st, st, ct) * dir.yz;

  float yaw = uSteer.x * 0.35;
  float cy = cos(yaw);
  float sy = sin(yaw);
  dir.xz = mat2(cy, -sy, sy, cy) * dir.xz;

  float travelled = 0.4;
  float back = travelled;
  float landed = -1.0;
  float stride = 0.08;

  for (int i = 0; i < ${stepCount}; i++) {
    vec3 probe = eye + dir * travelled;
    float gap = probe.y - terrain(probe.xz);
    if (gap < 0.0) {
      landed = travelled;
      break;
    }
    back = travelled;
    travelled += max(gap * 0.55, stride);
    stride *= 1.035;
    if (travelled > uDistance) break;
  }

  if (landed <= 0.0) return vec4(0.0);

  float low = back;
  float high = landed;
  for (int j = 0; j < 6; j++) {
    float mid = 0.5 * (low + high);
    vec3 probe = eye + dir * mid;
    if (probe.y - terrain(probe.xz) < 0.0) {
      high = mid;
    } else {
      low = mid;
    }
  }

  float depth = high;
  vec3 spot = eye + dir * depth;

  float nudge = 0.0025 * max(depth, 1.0);
  float slopeX =
    terrain(spot.xz + vec2(nudge, 0.0)) - terrain(spot.xz - vec2(nudge, 0.0));
  float slopeZ =
    terrain(spot.xz + vec2(0.0, nudge)) - terrain(spot.xz - vec2(0.0, nudge));
  vec3 normal = normalize(vec3(-slopeX, 2.0 * nudge, -slopeZ));

  float ramp = clamp(depth / max(uRamp, 0.001), 0.0, 1.0);
  vec3 base = ramp < 0.5
    ? mix(uNearC, uMidC, smoothstep(0.0, 1.0, ramp * 2.0))
    : mix(uMidC, uFarC, smoothstep(0.0, 1.0, (ramp - 0.5) * 2.0));

  float facing = clamp(dot(normal, -dir), 0.0, 1.0);
  base += uRim * pow(1.0 - facing, uRimPower) * uRimGain;

  float wave = sin(depth * uRingSpacing - t * uRingSpeed);
  float ring = smoothstep(1.0 - max(uRingWidth, 0.001), 1.0, wave);
  base += uRingC * ring * uRingGain;

  base = vec3(
    softClip(base.r * uGain),
    softClip(base.g * uGain),
    softClip(base.b * uGain)
  );

  float haze = smoothstep(uFogStart, uDistance, depth);
  float solid = 1.0 - haze;

  return vec4(base * solid, solid);
}

void main() {
  vec2 pixel = vPlane * uCanvas;
  vec2 field = (pixel - 0.5 * uCanvas) / max(uCanvas.y, 1.0);
  float texel = 1.0 / max(uCanvas.y, 1.0);

  vec4 acc = vec4(0.0);
${sampleLines}
  acc /= ${sampleCount}.0;

  float rest = uBackdropAlpha * (1.0 - acc.a);
  vec3 rgb = acc.rgb + uBackdrop * rest;
  float alpha = acc.a + rest;

  float vig = smoothstep(1.4, 0.25, length(field));
  float shade = (1.0 - uVignette) + uVignette * vig;
  rgb *= shade;
  alpha *= shade;

  float tick = floor(uClock * max(uGrainRate, 1.0));
  float speck = shuffle(pixel + tick * 17.0) - 0.5;
  float sparkle = shuffle(pixel * 1.37 + tick * 5.11) - 0.5;
  rgb += speck * uGrain * (0.25 + 0.75 * alpha);
  rgb += sparkle * 0.0035;
  rgb = clamp(rgb, vec3(0.0), vec3(alpha));

  gl_FragColor = vec4(rgb, alpha) * uOpacity;
}
`;
  }, [stepCount, sampleCount]);

  const uniforms = useMemo(
    () => ({
      uCanvas: { value: new THREE.Vector2(1, 1) },
      uClock: { value: 0 },
      uSpeed: { value: 1 },
      uAltitude: { value: 5.5 },
      uFocal: { value: 1.2 },
      uPitch: { value: 0 },
      uElevation: { value: 3.2 },
      uScale: { value: 0.15 },
      uDetail: { value: 1 },
      uDistance: { value: 42 },
      uFogStart: { value: 22 },
      uRamp: { value: 35 },
      uNearC: { value: createColor("#2e1065", "#2e1065") },
      uMidC: { value: createColor("#0a0a0a", "#0a0a0a") },
      uFarC: { value: createColor("#d946ef", "#d946ef") },
      uRim: { value: createColor("#f0abfc", "#f0abfc") },
      uRimPower: { value: 4 },
      uRimGain: { value: 1.2 },
      uRingC: { value: createColor("#a855f7", "#a855f7") },
      uRingSpacing: { value: 0.5 },
      uRingSpeed: { value: 2.5 },
      uRingWidth: { value: 0.04 },
      uRingGain: { value: 0.4 },
      uGain: { value: 1 },
      uGrain: { value: 0.05 },
      uGrainRate: { value: 24 },
      uVignette: { value: 0.2 },
      uBackdrop: { value: createColor("#0a0a0a", "#0a0a0a") },
      uBackdropAlpha: { value: 1 },
      uOpacity: { value: 1 },
      uSteer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  useEffect(() => {
    const mat = materialRef.current;
    if (mat) {
      mat.fragmentShader = fragmentShader;
      mat.needsUpdate = true;
    }
  }, [fragmentShader]);

  useEffect(() => {
    const mat = materialRef.current;
    if (!mat) return;
    applyColor(mat.uniforms.uNearC.value, color);
    applyColor(mat.uniforms.uMidC.value, midColor);
    applyColor(mat.uniforms.uFarC.value, farColor);
    applyColor(mat.uniforms.uRim.value, rimColor);
    applyColor(mat.uniforms.uRingC.value, ringColor);

    const isTransparent =
      backgroundColor === "transparent" ||
      backgroundColor === "none" ||
      backgroundColor === "";
    mat.uniforms.uBackdropAlpha.value = isTransparent ? 0 : 1;
    if (!isTransparent) {
      applyColor(mat.uniforms.uBackdrop.value, backgroundColor);
    }
  }, [color, midColor, farColor, rimColor, ringColor, backgroundColor]);

  useFrame((_state, delta) => {
    const mat = materialRef.current;
    if (!mat) return;

    const dt = Math.min(delta, 0.05);
    if (!paused) {
      clockRef.current += dt;
    }

    const pixelRatio = gl.getPixelRatio();
    const u = mat.uniforms;

    u.uCanvas.value.set(size.width * pixelRatio, size.height * pixelRatio);
    u.uClock.value = clockRef.current;
    u.uSpeed.value = speed;
    u.uAltitude.value = altitude;
    u.uFocal.value = Math.max(focal, 0.2);
    u.uPitch.value = pitch;
    u.uElevation.value = elevation;
    u.uScale.value = scale;
    u.uDetail.value = detail;
    u.uDistance.value = Math.max(distance, 4);
    u.uFogStart.value = Math.min(fogStart, distance - 1);
    u.uRamp.value = rampDistance;
    u.uRimPower.value = rimPower;
    u.uRimGain.value = rimStrength;
    u.uRingSpacing.value = ringSpacing;
    u.uRingSpeed.value = ringSpeed;
    u.uRingWidth.value = ringWidth;
    u.uRingGain.value = ringStrength;
    u.uGain.value = gain;
    u.uGrain.value = grain;
    u.uGrainRate.value = grainRate;
    u.uVignette.value = vignette;
    u.uOpacity.value = opacity;

    const ptr = readPointer();
    const ease = 1 - Math.exp(-(3 * dt));
    const strength = cursorInteraction && ptr.inside ? cursorSteer : 0;
    const targetX = (2 * ptr.x - 1) * strength;
    const targetY = (2 * ptr.y - 1) * strength;

    steerRef.current.x += (targetX - steerRef.current.x) * ease;
    steerRef.current.y += (targetY - steerRef.current.y) * ease;
    u.uSteer.value.set(steerRef.current.x, steerRef.current.y);

    if (!adaptiveQuality) return;

    const q = qualityRef.current;
    q.frames += 1;
    q.span += delta;
    if (q.span < 0.75) return;

    const fps = q.frames / q.span;
    q.frames = 0;
    q.span = 0;

    const maxDpr = Math.min(ceiling, q.cap);
    if (fps < 0.85 * targetFps && pixelRatio > 0.6) {
      q.wins = 0;
      q.cap = Math.max(0.6, 0.9 * pixelRatio);
      gl.setPixelRatio(Math.max(0.6, 0.75 * pixelRatio));
    } else if (fps > 0.98 * targetFps && pixelRatio < maxDpr - 0.01) {
      q.wins += 1;
      if (q.wins >= 3) {
        q.wins = 0;
        gl.setPixelRatio(Math.min(maxDpr, 1.25 * pixelRatio));
      }
    } else {
      q.wins = 0;
    }
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthTest={false}
        depthWrite={false}
        premultipliedAlpha={true}
      />
    </mesh>
  );
};

export const Landscape: React.FC<LandscapeProps> = ({
  speed = 1,
  altitude = 5.5,
  focal = 1.2,
  pitch = 0,
  elevation = 3.2,
  scale = 0.15,
  detail = 1,
  steps = 80,
  samples = 2,
  distance = 42,
  fogStart = 22,
  rampDistance = 35,
  color = "#2e1065",
  midColor = "#0a0a0a",
  farColor = "#d946ef",
  rimColor = "#f0abfc",
  rimPower = 4,
  rimStrength = 1.2,
  ringColor = "#a855f7",
  ringSpacing = 0.5,
  ringSpeed = 2.5,
  ringWidth = 0.04,
  ringStrength = 0.4,
  gain = 1,
  grain = 0.05,
  grainRate = 24,
  vignette = 0.2,
  backgroundColor = "#0a0a0a",
  opacity = 1,
  cursorInteraction = true,
  cursorSteer = 0.5,
  paused = false,
  adaptiveQuality = true,
  targetFps = 60,
  dpr = 1.75,
  className,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef<PointerState>({ x: 0.5, y: 0.5, inside: false });
  const [inView, setInView] = useState(true);

  const deviceDpr = useSyncExternalStore(subscribeDpr, getDprSnapshot, () => 1);
  const effectiveDpr = Math.min(deviceDpr, Math.max(dpr, 0.5));

  const readPointer = useCallback(() => pointerRef.current, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !cursorInteraction) return;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width && rect.height) {
        pointerRef.current.x = clamp((e.clientX - rect.left) / rect.width, 0, 1);
        pointerRef.current.y = clamp(
          1 - (e.clientY - rect.top) / rect.height,
          0,
          1
        );
        pointerRef.current.inside = true;
      }
    };

    const handlePointerLeave = () => {
      pointerRef.current.inside = false;
    };

    el.addEventListener("pointermove", handlePointerMove);
    el.addEventListener("pointerleave", handlePointerLeave);
    return () => {
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [cursorInteraction]);

  return (
    <div ref={containerRef} className={cn("relative overflow-hidden", className)}>
      <div className="absolute inset-0">
        <Canvas
          orthographic
          dpr={effectiveDpr}
          frameloop={inView ? "always" : "demand"}
          gl={{
            antialias: false,
            alpha: true,
            powerPreference: "high-performance",
          }}
        >
          <LandscapeScene
            speed={speed}
            altitude={altitude}
            focal={focal}
            pitch={pitch}
            elevation={elevation}
            scale={scale}
            detail={detail}
            steps={steps}
            samples={samples}
            distance={distance}
            fogStart={fogStart}
            rampDistance={rampDistance}
            color={color}
            midColor={midColor}
            farColor={farColor}
            rimColor={rimColor}
            rimPower={rimPower}
            rimStrength={rimStrength}
            ringColor={ringColor}
            ringSpacing={ringSpacing}
            ringSpeed={ringSpeed}
            ringWidth={ringWidth}
            ringStrength={ringStrength}
            gain={gain}
            grain={grain}
            grainRate={grainRate}
            vignette={vignette}
            backgroundColor={backgroundColor}
            opacity={opacity}
            cursorInteraction={cursorInteraction}
            cursorSteer={cursorSteer}
            paused={paused}
            adaptiveQuality={adaptiveQuality}
            targetFps={targetFps}
            ceiling={effectiveDpr}
            readPointer={readPointer}
          />
        </Canvas>
      </div>
      {children ? (
        <div className="relative z-10 h-full w-full">{children}</div>
      ) : null}
    </div>
  );
};

export default Landscape;
