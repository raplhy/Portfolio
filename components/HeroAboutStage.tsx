"use client";

import { useState, type ReactNode } from "react";
import {
  applyPendingRouteScrollSnap,
  shouldSkipHeroPreloader,
  useIsomorphicLayoutEffect,
} from "@/lib/preloader-state";
import Particles from "./Particles";
import { cn } from "@/lib/utils";

const STAR_COLORS = ["#FFFFFF", "#F8FAFC", "#E2E8F0", "#D4D4D8"];

interface HeroAboutStageProps {
  children: ReactNode;
}

/**
 * Shared seamless editorial stage spanning Hero (`#top`), About (`#about`),
 * and Skills (`#skills`) with a single WebGL2 star-like `<Particles />` canvas
 * fixed to the viewport via sticky positioning so transitions stay seamless.
 */
export default function HeroAboutStage({ children }: HeroAboutStageProps) {
  const [revealed, setRevealed] = useState(false);

  useIsomorphicLayoutEffect(() => {
    applyPendingRouteScrollSnap();

    if (shouldSkipHeroPreloader()) {
      setRevealed(true);
      return;
    }

    const onReveal = () => setRevealed(true);
    const onScrollReveal = () => {
      if (window.scrollY > 40) setRevealed(true);
    };
    window.addEventListener("portfolio:hero-revealed", onReveal);
    window.addEventListener("scroll", onScrollReveal, { passive: true });
    const fallback = window.setTimeout(() => setRevealed(true), 4200);

    return () => {
      window.removeEventListener("portfolio:hero-revealed", onReveal);
      window.removeEventListener("scroll", onScrollReveal);
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <div className="relative bg-[#070709]">
      {/* Single unbroken sticky viewport layer behind Hero, About, and Skills */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <div
          className={cn(
            "sticky top-0 h-[100dvh] min-h-[600px] w-full overflow-hidden transition-opacity duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            revealed ? "opacity-100" : "opacity-0"
          )}
        >
          <Particles
            particleCount={260}
            particleSpread={9}
            speed={0.058}
            particleColors={STAR_COLORS}
            particleBaseSize={135}
            sizeRandomness={1.25}
            cameraDistance={24}
            shape="sparkle"
            glow={0.58}
            twinkle={0.56}
            depthOfField={0.14}
            drift="up"
            driftSpeed={0.16}
            opacity={0.9}
            moveParticlesOnHover={true}
            hoverEffect="parallax"
            particleHoverFactor={0.34}
            clickBurst={false}
            intro={false}
            pixelRatio={1.5}
            className="h-full w-full"
          />
        </div>
      </div>

      {/* Foreground Hero, About, and Skills sections */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
