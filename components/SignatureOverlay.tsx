"use client";

import { useEffect, useId, useRef } from "react";
import type { HeroSignatureConfig } from "@/lib/hero.config";

interface SignatureOverlayProps {
  config: HeroSignatureConfig;
  revealed: boolean;
  delayMs?: number;
  className?: string;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function SignatureOverlay({
  config,
  revealed,
  delayMs = 500,
  className = "",
}: SignatureOverlayProps) {
  const filterId = useId();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const nibRef = useRef<SVGCircleElement | null>(null);
  const hasDrawnRef = useRef(false);
  const rafRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const paths = pathRefs.current;
    const lengths = paths.map((el) => el?.getTotalLength() ?? 0);
    const totalLen = lengths.reduce((sum, l) => sum + l, 0);
    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const applyProgress = (p: number, showNib: boolean) => {
      const clamped = Math.max(0, Math.min(1, p));

      if (reducedMotion) {
        if (svgRef.current) svgRef.current.style.opacity = `${clamped}`;
        paths.forEach((el, i) => {
          if (!el) return;
          el.style.strokeDasharray = `${lengths[i]}`;
          el.style.strokeDashoffset = "0";
        });
        dotRefs.current.forEach((dot) => {
          if (dot) dot.style.opacity = `${clamped}`;
        });
        if (nibRef.current) nibRef.current.style.opacity = "0";
        return;
      }

      const drawnTotal = clamped * totalLen;
      let acc = 0;
      let activeTip: { x: number; y: number } | null = null;

      for (let i = 0; i < paths.length; i++) {
        const el = paths[i];
        const len = lengths[i];
        if (!el) continue;

        el.style.strokeDasharray = `${len}`;
        const localDrawn = Math.max(0, Math.min(len, drawnTotal - acc));
        el.style.strokeDashoffset = `${len - localDrawn}`;

        if (showNib && localDrawn > 0 && localDrawn < len) {
          const pt = el.getPointAtLength(localDrawn);
          activeTip = { x: pt.x, y: pt.y };
        }
        acc += len;
      }

      dotRefs.current.forEach((dot, idx) => {
        if (!dot) return;
        const startAt = 0.72 + idx * 0.06;
        const alpha = Math.max(0, Math.min(1, (clamped - startAt) * 8));
        dot.style.opacity = `${alpha}`;
      });

      if (nibRef.current) {
        if (showNib && activeTip && clamped > 0.015 && clamped < 0.992) {
          nibRef.current.setAttribute("cx", `${activeTip.x}`);
          nibRef.current.setAttribute("cy", `${activeTip.y}`);
          nibRef.current.style.opacity = "0.42";
        } else {
          nibRef.current.style.opacity = "0";
        }
      }
    };

    if (!revealed) {
      applyProgress(0, false);
      return;
    }

    if (hasDrawnRef.current) {
      applyProgress(1, false);
      return;
    }

    if (reducedMotion) {
      hasDrawnRef.current = true;
      applyProgress(1, false);
      return;
    }

    applyProgress(0, false);
    const duration = 2050;

    const begin = () => {
      hasDrawnRef.current = true;
      const startTime = performance.now();
      const step = (now: number) => {
        const rawT = Math.min(1, (now - startTime) / duration);
        const eased = easeInOutCubic(rawT);
        applyProgress(eased, rawT < 1);

        if (rawT < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = 0;
          applyProgress(1, false);
        }
      };
      rafRef.current = requestAnimationFrame(step);
    };

    timerRef.current = window.setTimeout(begin, delayMs);

    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [revealed, delayMs, config]);

  return (
    <svg
      ref={svgRef}
      viewBox={config.viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <filter id={filterId} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {config.strokes.map((d, idx) => (
        <path
          key={idx}
          ref={(el) => {
            pathRefs.current[idx] = el;
          }}
          d={d}
          stroke="rgba(255, 255, 255, 0.13)"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {config.dots.map((dot, idx) => (
        <circle
          key={idx}
          ref={(el) => {
            dotRefs.current[idx] = el;
          }}
          cx={dot.cx}
          cy={dot.cy}
          r={dot.r}
          fill="rgba(255, 255, 255, 0.15)"
        />
      ))}

      <circle
        ref={nibRef}
        cx={0}
        cy={0}
        r={3.6}
        fill="rgba(255, 255, 255, 0.65)"
        filter={`url(#${filterId})`}
        style={{ opacity: 0 }}
      />
    </svg>
  );
}
