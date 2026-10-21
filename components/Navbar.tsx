"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { navLinks } from "@/lib/data";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const [active, setActive] = useState("#top");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isClickLocked = useRef(false);
  const clickLockTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      setIsMobileMenuOpen(false);

      if (!isHome) return; // Allow normal Next.js Link navigation to /#section if on subpage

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

      // Lock active state for 800ms during smooth scroll to prevent intermediate jitter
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
      if (isClickLocked.current) return;

      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const windowHeight = window.innerHeight;
          const docHeight = document.documentElement.scrollHeight;

          // 1. Bottom of page threshold -> Lock to #contact
          if (scrollY + windowHeight >= docHeight - 120) {
            setActive("#contact");
            ticking = false;
            return;
          }

          // 2. Top of page threshold -> Lock to #top
          if (scrollY < 90) {
            setActive("#top");
            ticking = false;
            return;
          }

          // 3. Reverse scan: iterate from bottom-most section upwards
          const reversed = [...navLinks].reverse();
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

        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (clickLockTimeout.current) clearTimeout(clickLockTimeout.current);
    };
  }, [isHome]);

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-transparent transition-all duration-300">
      <div className="max-w-content mx-auto px-4 sm:px-6 md:px-8 py-4 sm:py-5 flex items-center justify-center">
        {/* Desktop Nav Links - Clean, centered, transparent */}
        <nav
          aria-label="Main Navigation"
          className="hidden md:flex items-center gap-1 sm:gap-2 lg:gap-4"
        >
          {navLinks.map((link) => {
            const isActive = isHome ? active === link.href : false;
            return (
              <Link
                key={link.href}
                href={isHome ? link.href : `/${link.href}`}
                onClick={(e) => handleNavClick(e, link.href)}
                className={cn(
                  "relative px-3.5 py-1.5 text-xs lg:text-sm font-medium transition-colors select-none rounded-full",
                  isActive
                    ? "text-ink font-semibold"
                    : "text-muted hover:text-ink"
                )}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-accent" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center justify-end w-full">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            className="p-2 rounded-lg text-ink hover:text-accent hover:bg-white/5 transition-colors focus:outline-none"
          >
            {isMobileMenuOpen ? (
              // Close Icon
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              // Hamburger Icon
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden px-4 pb-4">
          <div className="rounded-2xl border border-white/10 bg-black/85 backdrop-blur-xl p-4 shadow-2xl flex flex-col gap-2">
            {navLinks.map((link) => {
              const isActive = isHome ? active === link.href : false;
              return (
                <Link
                  key={link.href}
                  href={isHome ? link.href : `/${link.href}`}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={cn(
                    "px-4 py-2.5 rounded-xl text-sm font-medium transition-colors flex items-center justify-between",
                    isActive
                      ? "text-accent bg-white/5 font-semibold"
                      : "text-muted hover:text-ink hover:bg-white/5"
                  )}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}