"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { FaDiscord, FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa6";
import { HERO_CONFIG, type HeroSocialLink } from "@/lib/hero.config";
import {
  applyPendingRouteScrollSnap,
  markInternalRouteNavigation,
  shouldSkipHeroPreloader,
  useIsomorphicLayoutEffect,
} from "@/lib/preloader-state";
import { subscribeHeroNavTransition } from "@/lib/scroll-nav";
import { cn } from "@/lib/utils";

function formatLocalTime(timezone: string, hour24: boolean): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: !hour24,
    }).format(new Date());
  } catch {
    return "";
  }
}

function SocialIcon({ platform }: { platform: HeroSocialLink["platform"] }) {
  switch (platform) {
    case "github":
      return <FaGithub size={21} aria-hidden="true" />;
    case "instagram":
      return <FaInstagram size={21} aria-hidden="true" />;
    case "discord":
      return <FaDiscord size={22} aria-hidden="true" />;
    case "linkedin":
      return <FaLinkedin size={21} aria-hidden="true" />;
  }
}

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [scrolled, setScrolled] = useState(false);
  const [hiddenForPillNav, setHiddenForPillNav] = useState(false);
  const [localTime, setLocalTime] = useState("");
  const [heroRevealed, setHeroRevealed] = useState(!isHome);

  useEffect(() => {
    const updateClock = () => {
      setLocalTime(formatLocalTime(HERO_CONFIG.timezone, HERO_CONFIG.clockFormat24h));
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!isHome) {
      setHeroRevealed(true);
      return;
    }

    applyPendingRouteScrollSnap();

    if (shouldSkipHeroPreloader()) {
      setHeroRevealed(true);
      return;
    }

    const onReveal = () => setHeroRevealed(true);
    window.addEventListener("portfolio:hero-revealed", onReveal);
    const fallback = window.setTimeout(() => setHeroRevealed(true), 4200);

    return () => {
      window.removeEventListener("portfolio:hero-revealed", onReveal);
      window.clearTimeout(fallback);
    };
  }, [isHome]);

  const handleLogoClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!isHome) {
        markInternalRouteNavigation();
        return;
      }
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.pushState(null, "", "#top");
    },
    [isHome]
  );

  useIsomorphicLayoutEffect(() => {
    if (!isHome) return;

    let rafId = 0;

    const evaluateScroll = () => {
      rafId = 0;
      setScrolled(window.scrollY > 36);
    };

    const scheduleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(evaluateScroll);
    };

    evaluateScroll();
    window.addEventListener("scroll", scheduleScroll, { passive: true });

    const unsubscribeHero = subscribeHeroNavTransition(({ navbarShouldYield }) => {
      setHiddenForPillNav(navbarShouldYield);
    });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleScroll);
      unsubscribeHero();
    };
  }, [isHome]);

  const showNavbar = heroRevealed && !hiddenForPillNav;

  return (
    <header
      aria-hidden={!showNavbar}
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:delay-0",
        showNavbar
          ? "opacity-100 translate-y-0 duration-[480ms] delay-[90ms]"
          : "opacity-0 -translate-y-2.5 duration-[360ms] delay-0 pointer-events-none",
        scrolled
          ? "bg-[#0A0A0A]/85 backdrop-blur-md border-b border-white/[0.06]"
          : "bg-transparent"
      )}
    >
      <div className="w-full px-5 sm:px-8 lg:px-10 py-4 sm:py-5 lg:py-6 flex items-center md:items-start justify-between gap-6">
        <Link
          href={isHome ? "#top" : "/#top"}
          onClick={handleLogoClick}
          aria-label={HERO_CONFIG.logoAlt}
          className="shrink-0 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-sm"
        >
          <Image
            src={HERO_CONFIG.logoSrc}
            alt={HERO_CONFIG.logoAlt}
            width={496}
            height={490}
            priority
            unoptimized
            className="h-7 sm:h-8 w-auto object-contain select-none transition-opacity duration-200 hover:opacity-80"
          />
        </Link>

        {/* Desktop & Tablet editorial metadata + top-right social links */}
        <div className="hidden md:grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-8 lg:gap-14 flex-1 max-w-[78%] lg:max-w-[76%] ml-auto text-[11px] lg:text-[12px] leading-[1.4]">
          <div className="min-w-0">
            <p className="text-[#787878] font-normal">{HERO_CONFIG.roleLabel}</p>
            <p className="text-[#EDEDED] font-normal truncate select-text cursor-default">
              {HERO_CONFIG.roleValue} {HERO_CONFIG.roleAffiliation}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[#787878] font-normal">{HERO_CONFIG.locationLabel}</p>
            <p className="text-[#EDEDED] font-normal truncate">
              {HERO_CONFIG.locationText}
              {localTime ? ` (${localTime})` : ""}
            </p>
          </div>

          <nav aria-label="Social Media Links" className="flex items-center gap-5 pt-0.5">
            {HERO_CONFIG.socialLinks.map((social) => (
              <a
                key={social.platform}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.label}
                className="text-[#CFCFCF] hover:text-white transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-sm"
              >
                <SocialIcon platform={social.platform} />
              </a>
            ))}
          </nav>
        </div>

        {/* Mobile compact clock + social icons */}
        <div className="flex md:hidden items-center gap-4">
          {localTime && (
            <span className="text-[11px] text-[#8A8A8A] tabular-nums">
              {localTime}
            </span>
          )}
          <nav aria-label="Social Media Links" className="flex items-center gap-3.5">
            {HERO_CONFIG.socialLinks.map((social) => (
              <a
                key={social.platform}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="text-[#D4D4D4] hover:text-white transition-colors duration-200 p-1 touch-manipulation"
              >
                <SocialIcon platform={social.platform} />
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
