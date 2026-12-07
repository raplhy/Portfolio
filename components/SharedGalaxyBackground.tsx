"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Galaxy from "@/components/Galaxy";
import {
  markInitialShaderReady,
  MAX_PRELOADER_FALLBACK_MS,
  shouldSkipHeroPreloader,
  useIsomorphicLayoutEffect,
} from "@/lib/preloader-state";
import { cn } from "@/lib/utils";

const GALAXY_COLORS = ["#FFFFFF", "#F8FAFC", "#CBD5E1", "#94A3B8"];

interface GalaxyQualityProfile {
  dpr: number;
  layers: number;
  density: number;
  glowIntensity: number;
  flareIntensity: number;
  mouseInteraction: boolean;
}

const DESKTOP_PROFILE: GalaxyQualityProfile = {
  dpr: 1.5,
  layers: 4,
  density: 0.95,
  glowIntensity: 0.28,
  flareIntensity: 0.85,
  mouseInteraction: true,
};

const MOBILE_PROFILE: GalaxyQualityProfile = {
  dpr: 1,
  layers: 3,
  density: 0.72,
  glowIntensity: 0.24,
  flareIntensity: 0.65,
  mouseInteraction: false,
};

export default function SharedGalaxyBackground() {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";
  const isAboutRoute = pathname === "/about";

  const [quality, setQuality] = useState<GalaxyQualityProfile>(DESKTOP_PROFILE);
  const [revealed, setRevealed] = useState(!isHome);
  const [stageVisible, setStageVisible] = useState(isHome || isAboutRoute);

  const handleReady = useCallback(() => {
    markInitialShaderReady();
  }, []);

  useEffect(() => {
    const syncProfile = () => {
      const narrow = window.innerWidth < 768;
      const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      const lowCores =
        typeof navigator !== "undefined" &&
        typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 4;

      if (narrow || lowCores) {
        setQuality({
          ...MOBILE_PROFILE,
          mouseInteraction: !coarse && !narrow,
        });
      } else {
        setQuality({
          ...DESKTOP_PROFILE,
          mouseInteraction: !coarse,
        });
      }
    };

    syncProfile();
    window.addEventListener("resize", syncProfile, { passive: true });
    return () => window.removeEventListener("resize", syncProfile);
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!isHome) {
      setRevealed(true);
      return;
    }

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
    const fallback = window.setTimeout(() => setRevealed(true), MAX_PRELOADER_FALLBACK_MS);

    return () => {
      window.removeEventListener("portfolio:hero-revealed", onReveal);
      window.removeEventListener("scroll", onScrollReveal);
      window.clearTimeout(fallback);
    };
  }, [isHome]);

  useEffect(() => {
    if (isAboutRoute) {
      setStageVisible(true);
      return;
    }

    if (!isHome) {
      setStageVisible(false);
      return;
    }

    let observer: IntersectionObserver | null = null;
    let rafId = 0;

    const attach = () => {
      const stage = document.querySelector("[data-galaxy-stage]");
      if (!stage) {
        setStageVisible(true);
        return false;
      }
      observer = new IntersectionObserver(
        (entries) => {
          setStageVisible(entries.some((entry) => entry.isIntersecting));
        },
        { rootMargin: "120px 0px 120px 0px", threshold: 0 }
      );
      observer.observe(stage);
      return true;
    };

    if (!attach()) {
      rafId = window.requestAnimationFrame(() => {
        attach();
      });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [isHome, isAboutRoute, pathname]);

  const active = revealed && stageVisible;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#070709] transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        active ? "opacity-100" : "opacity-0"
      )}
    >
      <Galaxy
        starColors={GALAXY_COLORS}
        density={quality.density}
        layers={quality.layers}
        dpr={quality.dpr}
        glowIntensity={quality.glowIntensity}
        flareIntensity={quality.flareIntensity}
        starSpeed={0.35}
        speed={0.75}
        rotationSpeed={0.04}
        twinkleIntensity={0.38}
        mouseInteraction={quality.mouseInteraction && active}
        mouseRepulsion={true}
        repulsionStrength={1.8}
        clickWarp={active}
        transparent={true}
        intro={false}
        disableAnimation={!stageVisible}
        onReady={handleReady}
        className="h-full w-full"
      />
    </div>
  );
}
