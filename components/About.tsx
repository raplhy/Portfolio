"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { markInternalRouteNavigation } from "@/lib/preloader-state";
import Reveal from "./Reveal";
import { cn } from "@/lib/utils";

/**
 * Editorial About section matching the minimalist reference layout over the
 * shared starry canvas: prominent centered `Explore My Story` CTA pill near the
 * upper-center followed by the monumental `ABOUT ME` display wordmark with an
 * ambient light-to-dark tonal wave and responsive pointer-tracking illumination.
 */
export default function About() {
  const [isNavigating, setIsNavigating] = useState(false);
  const [wordmarkHovered, setWordmarkHovered] = useState(false);

  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const pointerTargetRef = useRef({ x: 50, y: 50 });
  const pointerCurrentRef = useRef({ x: 50, y: 50 });
  const pointerActiveRef = useRef(false);
  const rafRef = useRef(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const scheduleSpotUpdate = () => {
    if (rafRef.current) return;

    const tick = () => {
      rafRef.current = 0;
      const el = wordmarkRef.current;
      if (!el) return;

      const cur = pointerCurrentRef.current;
      const tgt = pointerTargetRef.current;
      cur.x += (tgt.x - cur.x) * 0.18;
      cur.y += (tgt.y - cur.y) * 0.18;

      el.style.setProperty("--about-mx", `${cur.x.toFixed(2)}%`);
      el.style.setProperty("--about-my", `${cur.y.toFixed(2)}%`);

      if (
        pointerActiveRef.current &&
        (Math.abs(tgt.x - cur.x) > 0.08 || Math.abs(tgt.y - cur.y) > 0.08)
      ) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  const handleWordmarkPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));

    pointerTargetRef.current = { x: xPct, y: yPct };
    pointerActiveRef.current = true;
    scheduleSpotUpdate();
  };

  const handleWordmarkEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width && rect.height) {
      const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
      const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
      pointerTargetRef.current = { x: xPct, y: yPct };
      pointerCurrentRef.current = { x: xPct, y: yPct };
      wordmarkRef.current?.style.setProperty("--about-mx", `${xPct.toFixed(2)}%`);
      wordmarkRef.current?.style.setProperty("--about-my", `${yPct.toFixed(2)}%`);
    }
    pointerActiveRef.current = true;
    setWordmarkHovered(true);
  };

  const handleWordmarkLeave = () => {
    pointerActiveRef.current = false;
    setWordmarkHovered(false);
  };

  return (
    <section
      id="about"
      aria-label="About"
      className="relative w-full min-h-[82dvh] sm:min-h-[88dvh] flex flex-col justify-between bg-transparent text-[#F5F5F5] px-5 sm:px-8 lg:px-10 pt-28 sm:pt-36 pb-10 sm:pb-12 overflow-x-clip"
    >
      {/* Top breathing space + prominent Explore My Story pill CTA */}
      <Reveal
        delay={0.05}
        className="relative z-10 w-full flex-1 flex items-center justify-center pb-14 sm:pb-20"
      >
        <Link
          href="/story"
          prefetch={false}
          onClick={() => {
            markInternalRouteNavigation();
            setIsNavigating(true);
          }}
          className="group relative inline-flex items-center justify-center gap-3 rounded-full bg-[#F5F5F5] text-[#0A0A0A] px-9 sm:px-12 py-4 sm:py-[19px] min-h-[56px] sm:min-h-[62px] min-w-[232px] sm:min-w-[268px] text-[15px] sm:text-[17px] font-semibold tracking-[-0.01em] shadow-[0_0_0_1px_rgba(255,255,255,0.16),0_20px_44px_-14px_rgba(0,0,0,0.88)] transition-all duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none hover:bg-white hover:scale-[1.035] hover:shadow-[0_0_36px_rgba(255,255,255,0.22)] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-4 focus-visible:ring-offset-[#070709] cursor-pointer touch-manipulation select-none"
        >
          <span>Explore My Story</span>
          {isNavigating ? (
            <span
              aria-hidden="true"
              className="h-4 w-4 rounded-full border-2 border-[#0A0A0A] border-t-transparent animate-spin"
            />
          ) : (
            <ArrowRight
              size={18}
              strokeWidth={1.9}
              className="transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none group-hover:translate-x-1"
            />
          )}
        </Link>
      </Reveal>

      {/* Bottom monumental ABOUT ME wordmark with light-to-dark sweep & interactive spotlight */}
      <Reveal delay={0.14} className="relative z-10 w-full max-w-[1380px] mx-auto">
        <div
          ref={wordmarkRef}
          onPointerEnter={handleWordmarkEnter}
          onPointerMove={handleWordmarkPointerMove}
          onPointerLeave={handleWordmarkLeave}
          className={cn(
            "relative w-full flex justify-center select-none transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            wordmarkHovered && "scale-[1.008]"
          )}
        >
          <h2 className="relative inline-block font-display font-bold uppercase tracking-[-0.03em] leading-[0.88] text-[clamp(3.25rem,15.4vw,13.75rem)] whitespace-nowrap text-center">
            {/* Layer 1: Architectural contour outline ensuring letterforms remain visible across dark troughs */}
            <span
              className="block transition-all duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{
                color: "rgba(10, 10, 14, 0.42)",
                WebkitTextStroke: wordmarkHovered
                  ? "1.35px rgba(255, 255, 255, 0.42)"
                  : "1.15px rgba(255, 255, 255, 0.22)",
              }}
            >
              ABOUT ME
            </span>

            {/* Layer 2: Ambient light-to-dark metallic tonal sweep */}
            <span
              aria-hidden="true"
              className="about-tonal-sweep pointer-events-none absolute inset-0 block bg-clip-text text-transparent transition-opacity duration-[520ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{
                opacity: wordmarkHovered ? 0.48 : 1,
                WebkitTextStroke: "0px transparent",
              }}
            >
              ABOUT ME
            </span>

            {/* Layer 3: Refined pointer-following hover illumination */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 block bg-clip-text text-transparent transition-opacity duration-[480ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              style={{
                opacity: wordmarkHovered ? 1 : 0,
                WebkitTextStroke: "0px transparent",
                backgroundImage:
                  "radial-gradient(280px circle at var(--about-mx, 50%) var(--about-my, 50%), rgba(255,255,255,0.98) 0%, rgba(226,228,236,0.68) 38%, rgba(148,152,164,0.16) 68%, transparent 86%)",
              }}
            >
              ABOUT ME
            </span>
          </h2>
        </div>
      </Reveal>

      {/* Subtle bottom vignette blending shared starfield into Skills */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-20 bg-gradient-to-b from-transparent to-[var(--bg)]"
      />
    </section>
  );
}
