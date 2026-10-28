"use client";

import React, {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useSyncExternalStore,
} from "react";
import { cn } from "@/lib/utils";

// --- Types & Interfaces ---

export interface GyroscopeCursorHandle {
  moveTo: (x: number, y: number, duration?: number) => Promise<void>;
  click: () => void;
  wiggle: () => void;
}

export interface GyroscopeCursorProps
  extends React.HTMLAttributes<HTMLDivElement> {
  color?: string;
  outlineColor?: string;
  size?: number;
  outlineWidth?: number;
  shadow?: number;
  turn?: number;
  turnSpeed?: number;
  overshoot?: number;
  stretch?: number;
  settle?: number;
  restAngle?: number;
  press?: boolean;
  ripple?: boolean;
  hover?: boolean;
  label?: string;
  autoplay?: boolean;
  autoplaySpeed?: number;
  idleDelay?: number;
  interactive?: boolean;
  disabled?: boolean;
}

// --- Helpers & Physics ---

const TWO_PI = 2 * Math.PI;
const DT_STEP = 1 / 240;

const INTERACTIVE_SELECTOR =
  'a[href],button:not(:disabled),[role="button"],[role="link"],[role="tab"],[role="menuitem"],[role="option"],[role="switch"],[role="checkbox"],input[type="button"],input[type="submit"],input[type="reset"],input[type="checkbox"],input[type="radio"],input[type="range"],input[type="color"],input[type="file"],label[for],select,summary,[data-cursor="pointer"]';

const NATIVE_INPUT_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"]):not([type="image"]):not([type="hidden"]),textarea,[contenteditable]:not([contenteditable="false"]),[data-cursor="native"]';

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

function smoothstep(t: number): number {
  const v = clamp(t, 0, 1);
  return v * v * (3 - 2 * v);
}

function wrapAngle(rad: number): number {
  return rad - TWO_PI * Math.floor((rad + Math.PI) / TWO_PI);
}

function nearestAngle(target: number, current: number): number {
  return current + wrapAngle(target - current);
}

function subscribeReducedMotion(callback: () => void): () => void {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const springBuffer = new Float64Array(2);
function integrateSpring(
  pos: number,
  vel: number,
  target: number,
  omega: number,
  damping: number,
  dt: number
): void {
  let v = vel;
  let s = pos;
  let remaining = dt;
  while (remaining > 1e-6) {
    const step = Math.min(DT_STEP, remaining);
    remaining -= step;
    v += (omega * omega * (target - s) - 2 * damping * omega * v) * step;
    s += v * step;
  }
  springBuffer[0] = s;
  springBuffer[1] = v;
}

function buildArrowPath(size: number): string {
  const halfH = size / 2;
  let d = "";
  const points: [number, number, number][] = [
    [0, 0, 0.09 * size],
    [-size, -halfH, 0.16 * size],
    [-0.8 * size, 0, 0.12 * size],
    [-size, halfH, 0.16 * size],
  ];

  points.forEach(([x, y, cornerRad], i) => {
    const [prevX, prevY] = points[(i + points.length - 1) % points.length];
    const [nextX, nextY] = points[(i + 1) % points.length];
    const dPrev = Math.hypot(prevX - x, prevY - y);
    const dNext = Math.hypot(nextX - x, nextY - y);
    const startX = x + ((prevX - x) / dPrev) * cornerRad;
    const startY = y + ((prevY - y) / dPrev) * cornerRad;
    const endX = x + ((nextX - x) / dNext) * cornerRad;
    const endY = y + ((nextY - y) / dNext) * cornerRad;
    d += `${i === 0 ? "M" : "L"}${startX.toFixed(3)} ${startY.toFixed(3)}Q${x.toFixed(3)} ${y.toFixed(3)} ${endX.toFixed(3)} ${endY.toFixed(3)}`;
  });

  return `${d}Z`;
}

// --- Component ---

export const GyroscopeCursor = forwardRef<
  GyroscopeCursorHandle,
  GyroscopeCursorProps
>(function GyroscopeCursor(
  {
    color = "#5227FF",
    outlineColor = "#FFFFFF",
    size = 24,
    outlineWidth = 3,
    shadow = 0.5,
    turn = 1,
    turnSpeed = 1,
    overshoot = 0.4,
    stretch = 0.4,
    settle = 0.45,
    restAngle = -45,
    press = true,
    ripple = true,
    hover = true,
    label = "",
    autoplay = false,
    autoplaySpeed = 1,
    idleDelay = 1.5,
    interactive = true,
    disabled = false,
    className,
    style,
    children,
    ...props
  },
  ref
) {
  const uid = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const tagRef = useRef<HTMLDivElement | null>(null);
  const ringsRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<{
    sync: () => void;
    moveTo: (x: number, y: number, duration?: number) => Promise<void>;
    click: () => void;
    wiggle: () => void;
    destroy: () => void;
  } | null>(null);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const currentProps = {
    color,
    outlineColor,
    size,
    outlineWidth,
    shadow,
    turn,
    turnSpeed,
    overshoot,
    stretch,
    settle,
    restAngle,
    press,
    ripple,
    hover,
    label,
    autoplay,
    autoplaySpeed,
    idleDelay,
    interactive,
    disabled,
    reduced: reducedMotion,
  };

  const propsRef = useRef(currentProps);
  propsRef.current = currentProps;

  useEffect(() => {
    engineRef.current?.sync();
  });

  useEffect(() => {
    const rawRoot = rootRef.current;
    const rawBody = bodyRef.current;
    const rawSvg = svgRef.current;
    const rawPath = pathRef.current;
    const rawTag = tagRef.current;
    const rawRingsContainer = ringsRef.current;

    if (!rawRoot || !rawBody || !rawSvg || !rawPath || !rawTag || !rawRingsContainer) return;
    const elRoot: HTMLDivElement = rawRoot;
    const elBody: HTMLDivElement = rawBody;
    const elSvg: SVGSVGElement = rawSvg;
    const elPath: SVGPathElement = rawPath;
    const elTag: HTMLDivElement = rawTag;
    const rings = Array.from(rawRingsContainer.children) as HTMLElement[];

    const doc = elRoot.ownerDocument;
    const win = doc.defaultView ?? window;
    const pointerFineMedia = win.matchMedia("(pointer: fine)");

    let rafId = 0;
    let lastTime = 0;
    let isDestroyed = false;
    let isIntersecting = true;
    let currentMode: "none" | "pointer" | "ghost" = "none";
    let cachedMetricsKey = "";
    let rippleRingIndex = 0;
    let isHoveringInteractive = false;
    let isOverNativeInput = false;
    let hoverCursorLabel = "";
    let ghostHoveringInteractive = false;
    let ghostCursorLabel = "";
    let activeTagText = "";
    let turnDirectionSign = 1;

    const pointer = {
      x: 0,
      y: 0,
      clientX: 0,
      clientY: 0,
      vx: 0,
      vy: 0,
      time: 0,
      inside: false,
      seen: false,
      fresh: true,
      leftAt: -1e9,
      heard: 0,
    };

    const state = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: 0,
      spin: 0,
      aim: 0,
      lastFast: -1e9,
      stretch: 0,
      press: 0,
      pressV: 0,
      pressed: false,
      hover: 0,
      hoverV: 0,
      presence: 0,
      presenceV: 0,
      wiggleAt: -1e9,
      placed: false,
    };

    const tagState = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      show: 0,
      showV: 0,
    };

    const ghostPlan = {
      phase: "idle" as "idle" | "dwell" | "travel",
      t0: 0,
      duration: 1,
      from: { x: 0, y: 0 },
      c1: { x: 0, y: 0 },
      c2: { x: 0, y: 0 },
      to: { x: 0, y: 0 },
      until: 0,
      clickAt: -1,
      releaseAt: -1,
      wiggle: false,
      manualUntil: -1e9,
      last: null as Element | null,
      arrive: [] as (() => void)[],
    };

    const getTargetRestAngleRad = () =>
      ((propsRef.current.restAngle - 90) * Math.PI) / 180;

    const isCursorInteractable = () => {
      const p = propsRef.current;
      return p.interactive && !p.disabled && pointerFineMedia.matches;
    };

    const updateSvgGeometry = () => {
      const p = propsRef.current;
      const s = clamp(p.size, 8, 160);
      const ow = clamp(p.outlineWidth, 0, 0.35 * s);
      const key = `${s}:${ow}`;

      if (key !== cachedMetricsKey) {
        cachedMetricsKey = key;
        const pad = ow + 2;
        const viewW = s + 2 * pad;
        const viewH = s + 2 * pad;
        elSvg.setAttribute("viewBox", `${-s - pad} ${-s / 2 - pad} ${viewW} ${viewH}`);
        elSvg.setAttribute("width", `${viewW}`);
        elSvg.setAttribute("height", `${viewH}`);
        elSvg.style.left = `${-s - pad}px`;
        elSvg.style.top = `${-s / 2 - pad}px`;
        elSvg.style.transformOrigin = `${s + pad}px ${s / 2 + pad}px`;

        elPath.setAttribute("d", buildArrowPath(s));
        elPath.setAttribute("stroke-width", `${2 * ow}`);
        elTag.style.fontSize = `${clamp(0.5 * s, 11, 16)}px`;
      }

      elPath.setAttribute("fill", p.color);
      elPath.setAttribute("stroke", ow > 0 ? p.outlineColor : "none");

      const sh = clamp(p.shadow, 0, 1);
      elBody.style.filter =
        sh > 0
          ? `drop-shadow(0 ${0.5 + sh}px ${1 + sh}px rgba(0,0,0,${(0.22 * sh).toFixed(3)})) drop-shadow(0 ${2 + 3 * sh}px ${4 + 6 * sh}px rgba(0,0,0,${(0.16 * sh).toFixed(3)}))`
          : "none";

      elTag.style.background = p.color;
      elTag.style.color = p.outlineColor;

      const tagBorder =
        ow > 0 ? `0 0 0 ${Math.min(0.6 * ow, 2).toFixed(2)}px ${p.outlineColor}, ` : "";
      elTag.style.boxShadow = `${tagBorder}0 ${1 + 2 * sh}px ${3 + 6 * sh}px rgba(0,0,0,${(0.22 * sh).toFixed(3)})`;

      for (const ring of rings) {
        ring.style.borderColor = p.color;
        ring.style.boxShadow =
          ow > 0
            ? `0 0 0 1px ${p.outlineColor}, inset 0 0 0 1px ${p.outlineColor}`
            : "none";
      }
    };

    let isActiveAttributeSet = false;
    const setCursorActive = (active: boolean) => {
      if (active !== isActiveAttributeSet) {
        isActiveAttributeSet = active;
        if (active) elRoot.setAttribute("data-active", "");
        else elRoot.removeAttribute("data-active");
      }
    };

    const inspectElementUnderCursor = (targetNode: EventTarget | null) => {
      const elNode =
        targetNode && (targetNode as Node).nodeType === 1
          ? (targetNode as Element)
          : null;
      const inputEl = elNode?.closest(NATIVE_INPUT_SELECTOR);
      isOverNativeInput = !!inputEl && elRoot.contains(inputEl);

      const clickableEl = elNode?.closest(INTERACTIVE_SELECTOR);
      isHoveringInteractive = !!clickableEl && elRoot.contains(clickableEl);

      const labelEl = elNode?.closest("[data-cursor-label]");
      hoverCursorLabel =
        labelEl && elRoot.contains(labelEl)
          ? labelEl.getAttribute("data-cursor-label") ?? ""
          : "";
    };

    const triggerRipple = (x: number, y: number) => {
      const p = propsRef.current;
      if (!p.ripple || p.reduced) return;
      const ring = rings[rippleRingIndex++ % rings.length];
      const radius = 1.05 * clamp(p.size, 8, 160);

      ring.style.width = `${2 * radius}px`;
      ring.style.height = `${2 * radius}px`;
      ring.style.left = `${-radius}px`;
      ring.style.top = `${-radius}px`;

      for (const anim of ring.getAnimations()) anim.cancel();

      ring.animate(
        [
          {
            transform: `translate3d(${x}px, ${y}px, 0) scale(0.12)`,
            opacity: 1,
          },
          {
            transform: `translate3d(${x}px, ${y}px, 0) scale(1)`,
            opacity: 0,
          },
        ],
        {
          duration: 560,
          easing: "cubic-bezier(0.16, 0.84, 0.3, 1)",
          fill: "forwards",
        }
      );
    };

    const resetPointerPlacement = (x: number, y: number) => {
      state.x = x;
      state.y = y;
      state.vx = 0;
      state.vy = 0;
      state.spin = 0;
      state.angle = nearestAngle(getTargetRestAngleRad(), state.angle);
      state.aim = state.angle;
      state.lastFast = -1e9;
      state.stretch = 0;
      state.placed = true;
      tagState.x = x;
      tagState.y = y;
      tagState.vx = 0;
      tagState.vy = 0;
    };

    const getRootDimensions = () => {
      const rect = elRoot.getBoundingClientRect();
      return {
        rect,
        width: Math.max(1, rect.width),
        height: Math.max(1, rect.height),
      };
    };

    const startGhostTravel = (
      toX: number,
      toY: number,
      customDuration?: number | null,
      shouldClick?: boolean
    ) => {
      const nowSec = performance.now() / 1e3;
      const dx = toX - state.x;
      const dy = toY - state.y;
      const dist = Math.hypot(dx, dy);
      const speed = clamp(propsRef.current.autoplaySpeed, 0.1, 5);

      ghostPlan.from = { x: state.x, y: state.y };
      ghostPlan.to = { x: toX, y: toY };

      if (dist < 1) {
        ghostPlan.c1 = { ...ghostPlan.from };
        ghostPlan.c2 = { ...ghostPlan.to };
      } else {
        const nx = -dy / dist;
        const ny = dx / dist;
        const curveOffset = (Math.random() - 0.5) * 0.7 * dist;
        ghostPlan.c1 = {
          x: state.x + 0.3 * dx + nx * curveOffset,
          y: state.y + 0.3 * dy + ny * curveOffset,
        };
        ghostPlan.c2 = {
          x: state.x + 0.72 * dx - nx * curveOffset * 0.45,
          y: state.y + 0.72 * dy - ny * curveOffset * 0.45,
        };
      }

      ghostPlan.t0 = nowSec;
      ghostPlan.duration = Math.max(
        0.05,
        customDuration ?? clamp(0.36 + dist / 820, 0.45, 1.5) / speed
      );
      ghostHoveringInteractive = false;
      ghostCursorLabel = "";
      ghostPlan.phase = "travel";
      ghostPlan.wiggle = !shouldClick && Math.random() < 0.35;
      ghostPlan.clickAt = shouldClick ? 1 : -1;
    };

    const resolveGhostArrivals = () => {
      for (const cb of ghostPlan.arrive.splice(0)) cb();
    };

    const initGhostPlacement = () => {
      if (!state.placed || currentMode === "pointer") {
        const { width: w, height: h } = getRootDimensions();
        const pt = state.placed
          ? { x: clamp(state.x, 0.1 * w, 0.9 * w), y: clamp(state.y, 0.1 * h, 0.9 * h) }
          : { x: w * (0.3 + 0.4 * Math.random()), y: h * (0.3 + 0.4 * Math.random()) };
        resetPointerPlacement(pt.x, pt.y);
        state.presence = 0;
        state.presenceV = 0;
      }
      ghostPlan.phase = "idle";
      ghostPlan.releaseAt = -1;
      state.pressed = false;
    };

    const requestAnimation = () => {
      if (isDestroyed || !isIntersecting || rafId) return;
      rafId = win.requestAnimationFrame(animationLoop);
    };

    function animationLoop(timeMs: number) {
      rafId = 0;
      if (isDestroyed) return;

      const p = propsRef.current;
      const dt = lastTime ? clamp((timeMs - lastTime) / 1e3, 0, 0.05) : 1 / 60;
      lastTime = timeMs;
      const nowSec = performance.now() / 1e3;

      // Mode determination
      const targetMode: "none" | "pointer" | "ghost" = p.disabled
        ? "none"
        : isCursorInteractable() && pointer.inside
        ? "pointer"
        : (() => {
            const hasPendingGhost =
              ghostPlan.arrive.length > 0 || nowSec < ghostPlan.manualUntil;
            const canAutoplay = p.autoplay && !p.reduced;
            if (!hasPendingGhost && !canAutoplay) return "none";
            if (!hasPendingGhost && isCursorInteractable() && pointer.seen && nowSec - pointer.leftAt < p.idleDelay) {
              return "none";
            }
            return "ghost";
          })();

      if (targetMode !== currentMode) {
        if (targetMode === "pointer") {
          resetPointerPlacement(pointer.x, pointer.y);
          state.presence = 0;
          state.presenceV = 0;
        } else if (targetMode === "ghost") {
          initGhostPlacement();
        }
        currentMode = targetMode;
      }

      setCursorActive(isCursorInteractable() && pointer.seen);

      if (currentMode === "pointer") {
        const decay = nowSec - pointer.heard > 0.03 ? Math.exp(-dt / 0.05) : 1;
        pointer.vx *= decay;
        pointer.vy *= decay;
        state.x = pointer.x;
        state.y = pointer.y;
        state.vx = pointer.vx;
        state.vy = pointer.vy;
      } else if (currentMode === "ghost") {
        const speed = clamp(p.autoplaySpeed, 0.1, 5);

        if (ghostPlan.phase === "travel") {
          const u = clamp((nowSec - ghostPlan.t0) / ghostPlan.duration, 0, 1);
          const tEase = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2;
          const dtEase =
            (u < 0.5 ? 12 * u * u : 3 * Math.pow(2 - 2 * u, 2)) / ghostPlan.duration;

          const n1 = 1 - tEase;
          const c0 = n1 * n1 * n1;
          const c1 = 3 * n1 * n1 * tEase;
          const c2 = 3 * n1 * tEase * tEase;
          const c3 = tEase * tEase * tEase;

          state.x = c0 * ghostPlan.from.x + c1 * ghostPlan.c1.x + c2 * ghostPlan.c2.x + c3 * ghostPlan.to.x;
          state.y = c0 * ghostPlan.from.y + c1 * ghostPlan.c1.y + c2 * ghostPlan.c2.y + c3 * ghostPlan.to.y;

          const d0 = 3 * n1 * n1;
          const d1 = 6 * n1 * tEase;
          const d2 = 3 * tEase * tEase;
          const vxRaw = d0 * (ghostPlan.c1.x - ghostPlan.from.x) + d1 * (ghostPlan.c2.x - ghostPlan.c1.x) + d2 * (ghostPlan.to.x - ghostPlan.c2.x);
          const vyRaw = d0 * (ghostPlan.c1.y - ghostPlan.from.y) + d1 * (ghostPlan.c2.y - ghostPlan.c1.y) + d2 * (ghostPlan.to.x - ghostPlan.c2.x);

          state.vx = vxRaw * dtEase;
          state.vy = vyRaw * dtEase;

          if (u >= 1) {
            const rootRect = elRoot.getBoundingClientRect();
            const elUnder = doc.elementFromPoint(rootRect.left + state.x, rootRect.top + state.y);
            if (elUnder && elRoot.contains(elUnder)) {
              const interactiveEl = elUnder.closest(INTERACTIVE_SELECTOR);
              const labelEl = elUnder.closest("[data-cursor-label]");
              ghostHoveringInteractive = !!interactiveEl && elRoot.contains(interactiveEl);
              ghostCursorLabel =
                labelEl && elRoot.contains(labelEl)
                  ? labelEl.getAttribute("data-cursor-label") ?? ""
                  : "";
            }
            ghostPlan.phase = "dwell";
            ghostPlan.until = nowSec + (0.55 + 0.6 * Math.random()) / speed;
            ghostPlan.clickAt = ghostPlan.clickAt > 0 ? nowSec + 0.12 / speed : -1;
            if (ghostPlan.wiggle) state.wiggleAt = nowSec + 0.08;
            resolveGhostArrivals();
            requestAnimation();
            return;
          }
        } else if (ghostPlan.phase === "dwell") {
          state.vx = 0;
          state.vy = 0;
          if (ghostPlan.clickAt >= 0 && nowSec >= ghostPlan.clickAt) {
            ghostPlan.clickAt = -1;
            state.pressed = true;
            ghostPlan.releaseAt = nowSec + 0.11;
            triggerRipple(state.x, state.y);
          }
          if (ghostPlan.releaseAt >= 0 && nowSec >= ghostPlan.releaseAt) {
            ghostPlan.releaseAt = -1;
            state.pressed = false;
          }
          if (nowSec >= ghostPlan.until) {
            ghostPlan.phase = "idle";
          }
        }

        if (ghostPlan.phase === "idle" && p.autoplay && !p.reduced && nowSec >= ghostPlan.manualUntil) {
          // Choose next waypoint
          const { rect, width: w, height: h } = getRootDimensions();
          const targetEls = Array.from(elRoot.querySelectorAll("[data-cursor-target]"));
          const candidates = (targetEls.length ? targetEls : Array.from(elRoot.querySelectorAll(INTERACTIVE_SELECTOR))).filter(
            (el) => {
              if (el === ghostPlan.last || elBody.contains(el)) return false;
              const r = el.getBoundingClientRect();
              return r.width > 4 && r.height > 4 && r.left >= rect.left - 1 && r.right <= rect.right + 1 && r.top >= rect.top - 1 && r.bottom <= rect.bottom + 1;
            }
          );

          if (candidates.length && Math.random() < 0.82) {
            const chosen = candidates[Math.floor(Math.random() * candidates.length)];
            const cr = chosen.getBoundingClientRect();
            ghostPlan.last = chosen;
            startGhostTravel(
              cr.left - rect.left + cr.width * (0.35 + 0.3 * Math.random()),
              cr.top - rect.top + cr.height * (0.4 + 0.25 * Math.random()),
              null,
              true
            );
          } else {
            ghostPlan.last = null;
            const padRatio = Math.min(0.16, 60 / Math.min(w, h));
            startGhostTravel(
              w * (padRatio + (1 - 2 * padRatio) * Math.random()),
              h * (padRatio + (1 - 2 * padRatio) * Math.random()),
              null,
              Math.random() < 0.3
            );
          }
        }
      }

      // Gyroscopic heading calculation
      const cursorSize = clamp(p.size, 8, 160);
      const strokeW = clamp(p.outlineWidth, 0, 0.35 * cursorSize);
      const restRad = getTargetRestAngleRad();
      const speed = Math.hypot(state.vx, state.vy);
      const turnStrength = p.reduced ? 0 : clamp(p.turn, 0, 1);

      if (smoothstep((speed - 40) / 260) > 0.25 && turnStrength > 0) {
        state.aim = nearestAngle(Math.atan2(state.vy, state.vx), state.angle);
        state.lastFast = nowSec;
      } else if (nowSec - state.lastFast > Math.max(0, p.settle)) {
        state.aim = nearestAngle(restRad, state.angle);
      }

      const restOffset = nearestAngle(restRad, state.angle);
      let diffAngle = wrapAngle(state.aim - restOffset);
      if (Math.abs(diffAngle) > 0.9 * Math.PI) {
        diffAngle = Math.abs(diffAngle) * turnDirectionSign;
      } else {
        turnDirectionSign = Math.sign(diffAngle) || 1;
      }

      const targetAngle = nearestAngle(restOffset + turnStrength * diffAngle, state.angle);
      const springOmega = 2.6 * TWO_PI * clamp(p.turnSpeed, 0.1, 4);
      const springDamping = 1 - 0.62 * clamp(p.overshoot, 0, 1);

      integrateSpring(state.angle, state.spin, targetAngle, springOmega, springDamping, dt);
      state.angle = springBuffer[0];
      state.spin = springBuffer[1];

      if (Math.abs(state.angle) > 64 * TWO_PI) {
        const wrapped = wrapAngle(state.angle);
        state.aim += wrapped - state.angle;
        state.angle = wrapped;
      }

      // Wiggle animation
      const wiggleTime = nowSec - state.wiggleAt;
      const wiggleOffset =
        wiggleTime >= 0 && wiggleTime < 0.8 && !p.reduced
          ? 0.22 * Math.sin(wiggleTime * TWO_PI * 6.5) * Math.pow(1 - wiggleTime / 0.8, 1.5)
          : 0;

      // Stretch along velocity
      const targetStretch = p.reduced ? 0 : 0.24 * clamp(p.stretch, 0, 1) * smoothstep((speed - 120) / 1600);
      state.stretch += (targetStretch - state.stretch) * (1 - Math.exp(-dt / 0.06));

      // Press spring
      const targetPress = p.press && state.pressed ? 1 : 0;
      if (p.reduced) {
        state.press = targetPress;
        state.pressV = 0;
      } else {
        integrateSpring(state.press, state.pressV, targetPress, 42, 0.5, dt);
        state.press = springBuffer[0];
        state.pressV = springBuffer[1];
      }

      // Hover spring
      const targetHover =
        p.hover &&
        ((currentMode === "pointer" && isHoveringInteractive) ||
          (currentMode === "ghost" && ghostHoveringInteractive))
          ? 1
          : 0;
      integrateSpring(state.hover, state.hoverV, targetHover, 26, 0.72, dt);
      state.hover = springBuffer[0];
      state.hoverV = springBuffer[1];

      // Presence spring
      const targetPresence =
        currentMode === "pointer" ? +!isOverNativeInput : +(currentMode === "ghost");
      integrateSpring(state.presence, state.presenceV, targetPresence, 24, 0.9, dt);
      state.presence = springBuffer[0];
      state.presenceV = springBuffer[1];

      // Apply transformations to DOM
      const presenceFrac = clamp(state.presence, 0, 1);
      const baseScale = (0.62 + 0.38 * presenceFrac) * (1 - 0.16 * state.press) * (1 + 0.14 * state.hover);
      const scaleX = baseScale * (1 + state.stretch);
      const scaleY = baseScale * (1 - 0.45 * state.stretch);

      elBody.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0)`;
      elBody.style.opacity = presenceFrac.toFixed(3);

      elSvg.style.transform = `rotate(${(state.angle + wiggleOffset).toFixed(4)}rad) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`;

      // Trailing Tag element
      const activeLabel =
        (currentMode === "pointer" ? hoverCursorLabel : currentMode === "ghost" ? ghostCursorLabel : "") ||
        p.label;

      if (activeLabel && activeLabel !== activeTagText) {
        elTag.textContent = activeLabel;
        if (activeTagText) tagState.showV += 4;
        activeTagText = activeLabel;
      }

      const targetTagVisibility = activeLabel ? presenceFrac : 0;
      integrateSpring(tagState.show, tagState.showV, targetTagVisibility, 24, 0.8, dt);
      tagState.show = springBuffer[0];
      tagState.showV = springBuffer[1];

      const tagTargetX = state.x + 0.58 * cursorSize + 0.8 * strokeW;
      const tagTargetY = state.y + 0.82 * cursorSize + 0.8 * strokeW;

      if (p.reduced) {
        tagState.x = tagTargetX;
        tagState.y = tagTargetY;
      } else {
        integrateSpring(tagState.x, tagState.vx, tagTargetX, 34, 0.86, dt);
        tagState.x = springBuffer[0];
        tagState.vx = springBuffer[1];

        integrateSpring(tagState.y, tagState.vy, tagTargetY, 34, 0.86, dt);
        tagState.y = springBuffer[0];
        tagState.vy = springBuffer[1];
      }

      const tagScaleVal = clamp(tagState.show, 0, 1.2);
      elTag.style.transform = `translate3d(${tagState.x.toFixed(2)}px, ${tagState.y.toFixed(2)}px, 0) scale(${(0.7 + 0.3 * tagScaleVal).toFixed(4)})`;
      elTag.style.opacity = clamp(tagScaleVal, 0, 1).toFixed(3);

      // Check whether animation needs to continue
      const isActivelyMoving =
        speed > 1 ||
        Math.abs(state.spin) > 0.001 ||
        Math.abs(targetAngle - state.angle) > 0.001 ||
        Math.abs(state.pressV) > 0.001 ||
        Math.abs(state.press - targetPress) > 0.001 ||
        Math.abs(state.hoverV) > 0.001 ||
        Math.abs(state.hover - targetHover) > 0.001 ||
        Math.abs(state.presenceV) > 0.001 ||
        Math.abs(state.presence - targetPresence) > 0.001 ||
        Math.abs(state.stretch) > 1e-4 ||
        Math.abs(tagState.x - tagTargetX) > 0.05 ||
        Math.abs(tagState.y - tagTargetY) > 0.05 ||
        Math.abs(tagState.showV) > 0.001 ||
        Math.abs(tagState.show - targetTagVisibility) > 0.001 ||
        wiggleOffset !== 0 ||
        nowSec - state.lastFast < p.settle + 0.05;

      const isAutoplayPending =
        !p.disabled &&
        isCursorInteractable() &&
        !pointer.inside &&
        pointer.seen &&
        p.autoplay &&
        !p.reduced &&
        nowSec - pointer.leftAt < p.idleDelay + 0.05;

      const isCompletelyIdleNone =
        currentMode === "none" &&
        state.presence < 0.001 &&
        Math.abs(state.presenceV) < 0.001 &&
        tagState.show < 0.001 &&
        Math.abs(tagState.showV) < 0.001;

      if (isCompletelyIdleNone) {
        tagState.x = tagTargetX;
        tagState.y = tagTargetY;
        tagState.vx = 0;
        tagState.vy = 0;
        state.spin = 0;
        state.angle = targetAngle;
        state.stretch = 0;
      }

      if (currentMode === "ghost" || isAutoplayPending || (isActivelyMoving && !isCompletelyIdleNone)) {
        requestAnimation();
      }
    }

    // --- Pointer Events ---

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !isCursorInteractable()) return;
      const rect = elRoot.getBoundingClientRect();
      const coalesced = e.getCoalescedEvents?.() ?? [];
      const eventsList = coalesced.length ? coalesced : [e];

      for (const ev of eventsList) {
        const cx = ev.clientX - rect.left;
        const cy = ev.clientY - rect.top;
        const evTime = ev.timeStamp / 1e3;

        if (pointer.fresh) {
          pointer.vx = 0;
          pointer.vy = 0;
          pointer.fresh = false;
        } else {
          const deltaT = Math.max(evTime - pointer.time, 0.004);
          const smoothing = 1 - Math.exp(-deltaT / 0.045);
          pointer.vx += ((cx - pointer.x) / deltaT - pointer.vx) * smoothing;
          pointer.vy += ((cy - pointer.y) / deltaT - pointer.vy) * smoothing;
        }

        pointer.x = cx;
        pointer.y = cy;
        pointer.time = evTime;
      }

      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;
      pointer.heard = performance.now() / 1e3;
      pointer.inside = true;
      pointer.seen = true;

      setCursorActive(true);
      inspectElementUnderCursor(e.target);
      requestAnimation();
    };

    const onPointerLeave = () => {
      if (pointer.inside) {
        pointer.inside = false;
        pointer.fresh = true;
        pointer.leftAt = performance.now() / 1e3;
        state.pressed = false;
        isHoveringInteractive = false;
        isOverNativeInput = false;
        hoverCursorLabel = "";
        requestAnimation();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !isCursorInteractable() || e.button > 0) return;
      onPointerMove(e);
      state.pressed = true;
      if (!isOverNativeInput) {
        triggerRipple(pointer.x, pointer.y);
      }
      requestAnimation();
    };

    const onWindowPointerUp = () => {
      if (currentMode !== "ghost") {
        state.pressed = false;
        requestAnimation();
      }
    };

    const onWindowScroll = () => {
      if (!pointer.inside) return;
      inspectElementUnderCursor(doc.elementFromPoint(pointer.clientX, pointer.clientY));
      const rect = elRoot.getBoundingClientRect();
      pointer.x = pointer.clientX - rect.left;
      pointer.y = pointer.clientY - rect.top;
      requestAnimation();
    };

    elRoot.addEventListener("pointermove", onPointerMove, { passive: true });
    elRoot.addEventListener("pointerover", onPointerMove, { passive: true });
    elRoot.addEventListener("pointerdown", onPointerDown, { passive: true });
    elRoot.addEventListener("pointerleave", onPointerLeave);
    elRoot.addEventListener("pointercancel", onPointerLeave);

    win.addEventListener("pointerup", onWindowPointerUp, { passive: true });
    win.addEventListener("blur", onPointerLeave);
    win.addEventListener("scroll", onWindowScroll, { passive: true, capture: true });

    const onMediaChange = () => {
      if (!pointerFineMedia.matches) onPointerLeave();
      requestAnimation();
    };
    pointerFineMedia.addEventListener("change", onMediaChange);

    const intersectionObs =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            isIntersecting = entry.isIntersecting;
            if (isIntersecting) {
              lastTime = 0;
              requestAnimation();
            } else if (rafId) {
              win.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          });
    intersectionObs?.observe(elRoot);

    state.angle = getTargetRestAngleRad();
    state.aim = state.angle;
    updateSvgGeometry();
    requestAnimation();

    engineRef.current = {
      sync: () => {
        updateSvgGeometry();
        if (propsRef.current.disabled || !isCursorInteractable()) {
          setCursorActive(false);
        }
        requestAnimation();
      },
      moveTo: (x: number, y: number, duration?: number) =>
        new Promise((resolve) => {
          if (isDestroyed || !Number.isFinite(x) || !Number.isFinite(y) || propsRef.current.disabled) {
            resolve();
            return;
          }
          ghostPlan.manualUntil =
            performance.now() / 1e3 +
            Math.max(propsRef.current.idleDelay, 2) +
            (duration ?? 1.2);
          if (currentMode !== "ghost") {
            initGhostPlacement();
            currentMode = "ghost";
          }
          ghostPlan.arrive.push(resolve);
          startGhostTravel(
            x,
            y,
            duration != null && Number.isFinite(duration) ? Math.max(0, duration) : null,
            false
          );
          ghostPlan.wiggle = false;
          requestAnimation();
        }),
      click: () => {
        if (isDestroyed) return;
        const nowSec = performance.now() / 1e3;
        if (currentMode === "ghost") {
          ghostPlan.manualUntil = Math.max(
            ghostPlan.manualUntil,
            nowSec + Math.max(propsRef.current.idleDelay, 2)
          );
          state.pressed = true;
          ghostPlan.releaseAt = nowSec + 0.11;
        }
        triggerRipple(state.x, state.y);
        requestAnimation();
      },
      wiggle: () => {
        if (isDestroyed) return;
        state.wiggleAt = performance.now() / 1e3;
        if (currentMode === "ghost") {
          ghostPlan.manualUntil = Math.max(
            ghostPlan.manualUntil,
            performance.now() / 1e3 + Math.max(propsRef.current.idleDelay, 2)
          );
        }
        requestAnimation();
      },
      destroy: () => {
        isDestroyed = true;
        if (rafId) win.cancelAnimationFrame(rafId);
        intersectionObs?.disconnect();

        elRoot.removeEventListener("pointermove", onPointerMove);
        elRoot.removeEventListener("pointerover", onPointerMove);
        elRoot.removeEventListener("pointerdown", onPointerDown);
        elRoot.removeEventListener("pointerleave", onPointerLeave);
        elRoot.removeEventListener("pointercancel", onPointerLeave);

        win.removeEventListener("pointerup", onWindowPointerUp);
        win.removeEventListener("blur", onPointerLeave);
        pointerFineMedia.removeEventListener("change", onMediaChange);

        setCursorActive(false);
        resolveGhostArrivals();
        for (const ring of rings) {
          for (const anim of ring.getAnimations()) anim.cancel();
        }
      },
    };

    return () => {
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      moveTo: (x, y, duration) =>
        engineRef.current?.moveTo(x, y, duration) ?? Promise.resolve(),
      click: () => engineRef.current?.click(),
      wiggle: () => engineRef.current?.wiggle(),
    }),
    []
  );

  const styleId = `[data-gyroscope-cursor="${uid}"]`;
  const activeStyleId = `${styleId}[data-active]`;
  const cursorStyle = `${activeStyleId},${activeStyleId} *{cursor:none!important}${activeStyleId} :is(${NATIVE_INPUT_SELECTOR}),${activeStyleId} :is(${NATIVE_INPUT_SELECTOR}) *{cursor:auto!important}`;

  return (
    <div
      ref={rootRef}
      data-gyroscope-cursor={uid}
      className={cn("relative isolate min-h-[240px] w-full", className)}
      style={style}
      {...props}
    >
      <style dangerouslySetInnerHTML={{ __html: cursorStyle }} />
      {children}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          pointerEvents: "none",
          zIndex: 2147483000,
        }}
      >
        <div ref={ringsRef}>
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                borderRadius: "50%",
                borderStyle: "solid",
                borderWidth: 2,
                opacity: 0,
                pointerEvents: "none",
              }}
            />
          ))}
        </div>
        <div
          ref={tagRef}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            opacity: 0,
            padding: "0.36em 0.62em 0.4em",
            borderRadius: "0.55em",
            fontWeight: 600,
            lineHeight: 1,
            letterSpacing: "0.01em",
            whiteSpace: "nowrap",
            transformOrigin: "0 0",
            willChange: "transform, opacity",
          }}
        />
        <div
          ref={bodyRef}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 0,
            height: 0,
            opacity: 0,
            willChange: "transform, opacity",
          }}
        >
          <svg
            ref={svgRef}
            style={{
              position: "absolute",
              overflow: "visible",
              willChange: "transform",
            }}
            focusable="false"
          >
            <path ref={pathRef} strokeLinejoin="round" paintOrder="stroke" />
          </svg>
        </div>
      </div>
    </div>
  );
});

GyroscopeCursor.displayName = "GyroscopeCursor";
export default GyroscopeCursor;
