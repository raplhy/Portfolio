"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { HERO_CONFIG } from "@/lib/hero.config";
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

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [active, setActive] = useState("#top");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [localTime, setLocalTime] = useState("");
  const [heroRevealed, setHeroRevealed] = useState(!isHome);

  const isClickLocked = useRef(false);
  const clickLockTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const updateClock = () => {
      setLocalTime(formatLocalTime(HERO_CONFIG.timezone, HERO_CONFIG.clockFormat24h));
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isHome) {
      setHeroRevealed(true);
      return;
    }

    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reducedMotion || window.scrollY > 40 || (window.location.hash && window.location.hash !== "#top")) {
      setHeroRevealed(true);
      return;
    }

    const onReveal = () => setHeroRevealed(true);
    window.addEventListener("portfolio:hero-revealed", onReveal);
    const fallback = window.setTimeout(() => setHeroRevealed(true), 2400);

    return () => {
      window.removeEventListener("portfolio:hero-revealed", onReveal);
      window.clearTimeout(fallback);
    };
  }, [isHome]);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      setIsMobileMenuOpen(false);
      if (!isHome) return;

      e.preventDefault();
      setActive(href);
      isClickLocked.current = true;

      if (clickLockTimeout.current) {
        clearTimeout(clickLockTimeout.current);
      }

      if (href === "#top") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        window.history.pushState(null, "", "#top");
      } else {
        const targetEl = document.querySelector(href);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth" });
          window.history.pushState(null, "", href);
        }
      }

      clickLockTimeout.current = setTimeout(() => {
        isClickLocked.current = false;
      }, 800);
    },
    [isHome]
  );

  useEffect(() => {
    if (!isHome) return;

    let ticking = false;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 36);

      if (isClickLocked.current || ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;
        const docHeight = document.documentElement.scrollHeight;

        if (scrollY + windowHeight >= docHeight - 120) {
          setActive("#contact");
          ticking = false;
          return;
        }

        if (scrollY < 90) {
          setActive("#top");
          ticking = false;
          return;
        }

        const reversed = [...HERO_CONFIG.navLinks].reverse();
        for (const link of reversed) {
          const el = document.querySelector(link.href);
          if (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top <= windowHeight * 0.45) {
              setActive(link.href);
              break;
            }
          }
        }
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (clickLockTimeout.current) clearTimeout(clickLockTimeout.current);
    };
  }, [isHome]);

  return (
    <header
      className={cn(
        "fixed top-0 inset-x-0 z-50 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
        heroRevealed ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none",
        scrolled
          ? "bg-[#0A0A0A]/85 backdrop-blur-md border-b border-white/[0.06]"
          : "bg-transparent"
      )}
    >
      <div className="w-full px-5 sm:px-8 lg:px-10 py-4 sm:py-5 lg:py-6 flex items-start justify-between gap-6">
        <Link
          href={isHome ? "#top" : "/#top"}
          onClick={(e) => handleNavClick(e, "#top")}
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

        {/* Desktop & Tablet 3-column editorial metadata + inline navigation */}
        <div className="hidden md:grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-start gap-8 lg:gap-14 flex-1 max-w-[78%] lg:max-w-[76%] ml-auto text-[11px] lg:text-[12px] leading-[1.4]">
          <div className="min-w-0">
            <p className="text-[#787878] font-normal">{HERO_CONFIG.roleLabel}</p>
            <p className="text-[#EDEDED] font-normal truncate">
              {HERO_CONFIG.roleValue}{" "}
              <a
                href={HERO_CONFIG.roleAffiliationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/35 underline-offset-[3px] hover:decoration-white transition-colors"
              >
                {HERO_CONFIG.roleAffiliation}
              </a>
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[#787878] font-normal">{HERO_CONFIG.locationLabel}</p>
            <p className="text-[#EDEDED] font-normal truncate">
              {HERO_CONFIG.locationText}
              {localTime ? ` (${localTime})` : ""}
            </p>
          </div>

          <nav aria-label="Main Navigation" className="text-left">
            <p className="text-[#787878] font-normal">{HERO_CONFIG.navLabel}</p>
            <div className="flex items-center flex-wrap text-[#EDEDED]">
              {HERO_CONFIG.navLinks.map((link, idx) => {
                const isActive = isHome && active === link.href;
                return (
                  <span key={link.href} className="inline-flex items-center">
                    <Link
                      href={isHome ? link.href : `/${link.href}`}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className={cn(
                        "transition-colors duration-200 hover:text-white",
                        isActive
                          ? "text-white underline decoration-white/50 underline-offset-[3px]"
                          : "text-[#D4D4D4]"
                      )}
                    >
                      {link.label}
                    </Link>
                    {idx < HERO_CONFIG.navLinks.length - 1 && (
                      <span aria-hidden="true" className="text-[#787878] mr-1">
                        ,
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-3">
          {localTime && (
            <span className="text-[11px] text-[#8A8A8A] tabular-nums">
              {localTime}
            </span>
          )}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            className="px-3 py-1.5 rounded-full border border-white/20 text-[11px] font-medium text-[#EDEDED] hover:border-white/50 transition-colors cursor-pointer touch-manipulation"
          >
            {isMobileMenuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="md:hidden px-5 pb-4">
          <div className="rounded-xl border border-white/10 bg-[#0A0A0A]/95 backdrop-blur-xl p-5 flex flex-col gap-4 shadow-2xl">
            <div className="space-y-1 text-xs">
              <p className="text-[#787878]">{HERO_CONFIG.roleLabel}</p>
              <p className="text-[#EDEDED]">
                {HERO_CONFIG.roleValue} {HERO_CONFIG.roleAffiliation}
              </p>
            </div>
            <div className="space-y-1 text-xs">
              <p className="text-[#787878]">{HERO_CONFIG.locationLabel}</p>
              <p className="text-[#EDEDED]">
                {HERO_CONFIG.locationText}
                {localTime ? ` (${localTime})` : ""}
              </p>
            </div>
            <nav aria-label="Mobile Navigation" className="pt-2 border-t border-white/10 flex flex-col gap-1">
              {HERO_CONFIG.navLinks.map((link) => {
                const isActive = isHome && active === link.href;
                return (
                  <Link
                    key={link.href}
                    href={isHome ? link.href : `/${link.href}`}
                    onClick={(e) => handleNavClick(e, link.href)}
                    className={cn(
                      "py-2 text-sm transition-colors flex items-center justify-between",
                      isActive ? "text-white font-medium" : "text-[#A3A3A3] hover:text-white"
                    )}
                  >
                    <span>{link.label}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
