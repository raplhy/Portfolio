"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { HERO_CONFIG } from "@/lib/hero.config";
import PixelPortraitCanvas from "./PixelPortraitCanvas";
import SignatureOverlay from "./SignatureOverlay";
import { cn } from "@/lib/utils";

type IntroPhase = "preloader-enter" | "preloader-exit" | "revealed";

export default function Hero() {
  const [phase, setPhase] = useState<IntroPhase>("preloader-enter");
  const [preloaderLogoVisible, setPreloaderLogoVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const signatureWrapRef = useRef<HTMLDivElement | null>(null);
  const bottomBandRef = useRef<HTMLDivElement | null>(null);

  const isRevealed = phase === "revealed";

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const prefersReduced = mq?.matches ?? false;
    setReducedMotion(prefersReduced);

    const hasSectionHash =
      Boolean(window.location.hash) && window.location.hash !== "#top";

    if (prefersReduced || hasSectionHash || window.scrollY > 40) {
      setPhase("revealed");
      window.dispatchEvent(new CustomEvent("portfolio:hero-revealed"));
      return;
    }

    const enterRaf = window.requestAnimationFrame(() => {
      setPreloaderLogoVisible(true);
    });

    const exitTimer = window.setTimeout(() => {
      setPhase("preloader-exit");
    }, 1150);

    const revealTimer = window.setTimeout(() => {
      setPhase("revealed");
      window.dispatchEvent(new CustomEvent("portfolio:hero-revealed"));
    }, 1600);

    return () => {
      window.cancelAnimationFrame(enterRaf);
      window.clearTimeout(exitTimer);
      window.clearTimeout(revealTimer);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      rafId = 0;
      const heroH = Math.max(500, window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / (heroH * 0.65)));

      if (signatureWrapRef.current) {
        const sigOpacity = Math.max(0, 1 - progress * 2.4);
        signatureWrapRef.current.style.opacity = `${sigOpacity}`;
        signatureWrapRef.current.style.transform = reducedMotion
          ? "none"
          : `translate3d(0, ${-progress * 18}px, 0)`;
      }

      if (bottomBandRef.current) {
        const bandOpacity = Math.max(0.12, 1 - progress * 1.15);
        bottomBandRef.current.style.opacity = `${bandOpacity}`;
        bottomBandRef.current.style.transform = reducedMotion
          ? "none"
          : `translate3d(0, ${-progress * 16}px, 0)`;
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    updateScroll();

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
      className="relative h-[100dvh] min-h-[600px] w-full overflow-hidden bg-[#0A0A0A] text-[#F2F2F2]"
    >
      {/* Centered Brand Preloader Mark */}
      {!isRevealed && (
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 z-40 flex items-center justify-center bg-[#0A0A0A] pointer-events-none transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
            phase === "preloader-exit" ? "opacity-0" : "opacity-100"
          )}
        >
          <Image
            src={HERO_CONFIG.logoSrc}
            alt=""
            width={496}
            height={490}
            priority
            unoptimized
            className={cn(
              "w-10 sm:w-12 h-auto object-contain select-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              phase === "preloader-exit"
                ? "opacity-20 scale-95"
                : preloaderLogoVisible
                  ? "opacity-100 scale-100"
                  : "opacity-0 scale-95"
            )}
          />
        </div>
      )}

      {/* Handwritten Signature Layer (sweeps behind portrait mosaic center) */}
      <div
        ref={signatureWrapRef}
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-3 sm:px-8"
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

      {/* Sculpted Chiaroscuro Pixel Mosaic Portrait */}
      <PixelPortraitCanvas
        src={HERO_CONFIG.portraitImageSrc}
        revealed={isRevealed}
        className="absolute inset-0 z-20 h-full w-full"
      />

      {/* Bottom Editorial Band: Bio + Pill CTA + Monumental Italic Serif Name */}
      <div
        ref={bottomBandRef}
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 sm:px-8 lg:px-10 pb-5 sm:pb-4 lg:pb-5 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isRevealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
        )}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-8 mb-3.5 sm:mb-4 lg:mb-5">
          <p className="pointer-events-auto max-w-[355px] sm:max-w-[430px] text-[12px] sm:text-[13px] leading-[1.46] text-[#C8C8C8] font-body font-normal">
            {HERO_CONFIG.bioText}
          </p>

          <a
            href={HERO_CONFIG.ctaHref}
            onClick={handleExploreClick}
            className="pointer-events-auto self-start sm:self-end group inline-flex items-center gap-3 rounded-full border border-white/25 bg-[#0A0A0A]/65 backdrop-blur-sm pl-4 sm:pl-5 pr-1.5 py-1.5 text-[12px] font-normal text-[#F2F2F2] hover:border-white/60 hover:bg-white/[0.06] transition-all duration-300 cursor-pointer touch-manipulation"
          >
            <span>{HERO_CONFIG.ctaLabel}</span>
            <span className="w-7 h-7 rounded-full border border-white/25 flex items-center justify-center transition-all duration-300 group-hover:border-white/60 group-hover:translate-y-0.5">
              <ArrowDown size={13} strokeWidth={1.6} />
            </span>
          </a>
        </div>

        <h1 className="font-editorial italic font-normal text-[#F2F2F2] text-center sm:text-left tracking-[-0.025em] leading-[0.86] text-[clamp(1.75rem,8.3vw,8.6rem)] whitespace-nowrap select-none w-full">
          {HERO_CONFIG.displayName}
        </h1>
      </div>

      {/* Seamless transition into below-the-fold sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[25] h-16 bg-gradient-to-b from-transparent to-[var(--bg)]"
      />
    </section>
  );
}
