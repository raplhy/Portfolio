"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { HERO_CONFIG } from "@/lib/hero.config";
import {
  applyPendingRouteScrollSnap,
  isInitialShaderReady,
  markPreloaderCompleted,
  MAX_PRELOADER_FALLBACK_MS,
  shouldSkipHeroPreloader,
  useIsomorphicLayoutEffect,
} from "@/lib/preloader-state";
import PixelPortraitCanvas from "./PixelPortraitCanvas";
import PreloaderLogoDraw from "./PreloaderLogoDraw";
import SignatureOverlay from "./SignatureOverlay";
import { cn } from "@/lib/utils";

type IntroStage = "loading" | "handoff" | "settled";

const HANDOFF_MS = 380;

export default function Hero() {
  const [stage, setStage] = useState<IntroStage>("loading");
  const [preloaderMounted, setPreloaderMounted] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const signatureWrapRef = useRef<HTMLDivElement | null>(null);
  const bottomBandRef = useRef<HTMLDivElement | null>(null);
  const portraitReadyRef = useRef(false);
  const dismissRef = useRef<(() => void) | null>(null);

  const isRevealed = stage === "handoff" || stage === "settled";
  const isHandoff = stage === "handoff";

  const handlePortraitReady = useCallback(() => {
    portraitReadyRef.current = true;
    dismissRef.current?.();
  }, []);

  useIsomorphicLayoutEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const prefersReduced = mq?.matches ?? false;
    setReducedMotion(prefersReduced);

    applyPendingRouteScrollSnap();

    if (shouldSkipHeroPreloader()) {
      markPreloaderCompleted();
      setStage("settled");
      setPreloaderMounted(false);
      window.dispatchEvent(new CustomEvent("portfolio:hero-revealed"));
      return;
    }

    let shaderReady = isInitialShaderReady();
    let fontsReady = !("fonts" in document);
    let dismissed = false;
    let settleTimer = 0;

    const finishDismiss = (immediate: boolean) => {
      if (dismissed) return;
      dismissed = true;
      markPreloaderCompleted();
      window.dispatchEvent(new CustomEvent("portfolio:hero-revealed"));

      if (immediate || prefersReduced) {
        setStage("settled");
        setPreloaderMounted(false);
        return;
      }

      setStage("handoff");
      settleTimer = window.setTimeout(() => {
        setStage("settled");
        setPreloaderMounted(false);
      }, HANDOFF_MS);
    };

    const tryDismiss = () => {
      if (shaderReady && portraitReadyRef.current && fontsReady) {
        finishDismiss(false);
      }
    };

    dismissRef.current = tryDismiss;

    const onShaderReady = () => {
      shaderReady = true;
      tryDismiss();
    };
    window.addEventListener("portfolio:shader-ready", onShaderReady);

    if ("fonts" in document && document.fonts?.ready) {
      document.fonts.ready.then(
        () => {
          fontsReady = true;
          tryDismiss();
        },
        () => {
          fontsReady = true;
          tryDismiss();
        }
      );
    }

    const softFallback = window.setTimeout(() => {
      finishDismiss(false);
    }, Math.max(0, MAX_PRELOADER_FALLBACK_MS - HANDOFF_MS));

    const hardFallback = window.setTimeout(() => {
      finishDismiss(true);
      setStage("settled");
      setPreloaderMounted(false);
    }, MAX_PRELOADER_FALLBACK_MS);

    tryDismiss();

    return () => {
      dismissRef.current = null;
      window.removeEventListener("portfolio:shader-ready", onShaderReady);
      window.clearTimeout(softFallback);
      window.clearTimeout(hardFallback);
      if (settleTimer) window.clearTimeout(settleTimer);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let targetProgress = 0;
    let currentProgress = 0;

    const applyScroll = (p: number) => {
      if (signatureWrapRef.current) {
        const sigOpacity = Math.max(0, 1 - p * 2.4);
        signatureWrapRef.current.style.opacity = `${sigOpacity}`;
        signatureWrapRef.current.style.transform = reducedMotion
          ? "none"
          : `translate3d(0, ${-p * 18}px, 0)`;
      }

      if (bottomBandRef.current) {
        const bandOpacity = Math.max(0.12, 1 - p * 1.15);
        bottomBandRef.current.style.opacity = `${bandOpacity}`;
        bottomBandRef.current.style.transform = reducedMotion
          ? "none"
          : `translate3d(0, ${-p * 16}px, 0)`;
      }
    };

    const tick = () => {
      currentProgress += (targetProgress - currentProgress) * 0.16;
      applyScroll(currentProgress);

      if (Math.abs(targetProgress - currentProgress) > 0.001) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentProgress = targetProgress;
        applyScroll(currentProgress);
        rafId = 0;
      }
    };

    const onScroll = () => {
      const heroH = Math.max(500, window.innerHeight);
      targetProgress = Math.max(0, Math.min(1, window.scrollY / (heroH * 0.65)));

      if (reducedMotion) {
        currentProgress = targetProgress;
        applyScroll(currentProgress);
        return;
      }

      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const handleExploreClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.querySelector(HERO_CONFIG.ctaHref);
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
      window.history.pushState(null, "", HERO_CONFIG.ctaHref);
    }
  };

  return (
    <section
      id="top"
      aria-label="Hero"
      className="relative h-[100dvh] min-h-[600px] w-full overflow-hidden bg-transparent text-[#F2F2F2]"
    >
      <div
        ref={signatureWrapRef}
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-3 sm:px-8 select-none"
      >
        <div className="w-full max-w-[94vw] sm:max-w-[760px] lg:max-w-[890px] -mt-36 sm:-mt-20 lg:-mt-24">
          <SignatureOverlay
            config={HERO_CONFIG.signatureSvg}
            revealed={isRevealed}
            delayMs={420}
            className="w-full h-auto"
          />
        </div>
      </div>

      <PixelPortraitCanvas
        src={HERO_CONFIG.portraitImageSrc}
        secondarySrcs={HERO_CONFIG.secondaryPhotos}
        revealed={isRevealed}
        onReady={handlePortraitReady}
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      />

      <div
        ref={bottomBandRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 sm:px-8 lg:px-10 pb-4 sm:pb-4 lg:pb-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-8 mb-1.5 sm:mb-2 lg:mb-2">
          <p
            className={cn(
              "pointer-events-auto max-w-[355px] sm:max-w-[430px] text-[12px] sm:text-[13px] leading-[1.46] text-[#D4D4D4] font-body font-normal transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:delay-0",
              isRevealed
                ? "opacity-100 translate-y-0 delay-150"
                : "opacity-0 translate-y-3"
            )}
          >
            {HERO_CONFIG.bioText}
          </p>

          <a
            href={HERO_CONFIG.ctaHref}
            onClick={handleExploreClick}
            className={cn(
              "pointer-events-auto self-start sm:self-end group inline-flex items-center gap-3 rounded-full border border-white/25 bg-[#0A0A0A]/70 backdrop-blur-sm pl-4 sm:pl-5 pr-1.5 py-1.5 text-[12px] font-normal text-[#F2F2F2] hover:border-white/60 hover:bg-white/[0.06] transition-all duration-[950ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:delay-0 cursor-pointer touch-manipulation",
              isRevealed
                ? "opacity-100 translate-y-0 delay-200"
                : "opacity-0 translate-y-3"
            )}
          >
            <span>{HERO_CONFIG.ctaLabel}</span>
            <span className="w-7 h-7 rounded-full border border-white/25 flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-white/60 group-hover:translate-y-0.5">
              <ArrowDown size={13} strokeWidth={1.6} />
            </span>
          </a>
        </div>

        <h1
          className={cn(
            "font-editorial italic font-normal text-[#F2F2F2] text-center sm:text-left tracking-[-0.025em] leading-[0.82] text-[clamp(1.75rem,8.3vw,8.6rem)] whitespace-nowrap select-none w-full transition-all duration-[1050ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:delay-0",
            isRevealed
              ? "opacity-100 translate-y-0 delay-75"
              : "opacity-0 translate-y-4"
          )}
        >
          {HERO_CONFIG.displayName}
        </h1>
      </div>

      {preloaderMounted && (
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 z-40 flex items-center justify-center pointer-events-none transition-colors duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            isHandoff ? "bg-transparent" : "bg-[#0A0A0A]"
          )}
        >
          <div
            className={cn(
              "transition-all duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              isHandoff
                ? "opacity-0 scale-[0.92] translate-y-1.5 blur-[2px]"
                : "opacity-100 scale-100 translate-y-0"
            )}
          >
            <PreloaderLogoDraw
              reducedMotion={reducedMotion}
              className="w-[min(52vw,196px)] sm:w-[224px] md:w-[252px] lg:w-[268px] h-auto aspect-[496/490]"
            />
          </div>
        </div>
      )}
    </section>
  );
}
