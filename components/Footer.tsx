"use client";

import { useCallback, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaDiscord, FaGithub, FaInstagram, FaLinkedin } from "react-icons/fa6";
import Grainient from "@/components/Grainient";
import { navLinks, profile } from "@/lib/data";
import { HERO_CONFIG, type HeroSocialLink } from "@/lib/hero.config";
import { markInternalRouteNavigation } from "@/lib/preloader-state";

const FIRE_PALETTE = [
  "#0b0a0d",
  "#151011",
  "#3b1509",
  "#9a3412",
  "#ea580c",
  "#f5a87a",
];

function FooterSocialIcon({ platform }: { platform: HeroSocialLink["platform"] }) {
  switch (platform) {
    case "github":
      return <FaGithub size={20} aria-hidden="true" />;
    case "instagram":
      return <FaInstagram size={20} aria-hidden="true" />;
    case "discord":
      return <FaDiscord size={21} aria-hidden="true" />;
    case "linkedin":
      return <FaLinkedin size={20} aria-hidden="true" />;
  }
}

export default function Footer() {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";

  const handleNavClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, hash: string) => {
      const targetId = hash.replace(/^#/, "");
      if (!isHome) {
        markInternalRouteNavigation(targetId === "top" ? undefined : targetId);
        return;
      }

      e.preventDefault();
      const reducedMotion =
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      const behavior: ScrollBehavior = reducedMotion ? "auto" : "smooth";

      if (targetId === "top") {
        window.scrollTo({ top: 0, behavior });
        window.history.replaceState(null, "", "/");
        return;
      }

      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior, block: "start" });
        window.history.replaceState(null, "", `/#${targetId}`);
      }
    },
    [isHome]
  );

  return (
    <footer className="relative z-10 w-full bg-black px-3 sm:px-5 md:px-7 pt-6 sm:pt-10 pb-5 sm:pb-7">
      <div className="relative mx-auto w-full max-w-[1440px] min-h-[380px] sm:min-h-[460px] lg:min-h-[540px] overflow-hidden rounded-[22px] sm:rounded-[28px] lg:rounded-[34px] border border-white/[0.08] bg-[#0b0a0d] shadow-[0_24px_80px_-24px_rgba(0,0,0,0.92)] flex flex-col justify-between">
        <div aria-hidden="true" className="absolute inset-0 z-0">
          <Grainient
            colors={FIRE_PALETTE}
            type="linear"
            angle={152}
            bands={1}
            softness={1}
            flow={0.62}
            scale={1.35}
            speed={0.55}
            silk={0.4}
            grainAmount={0.075}
            grainSize={1.15}
            grainAnimated={true}
            contrast={1.04}
            saturation={1.06}
            interactive={true}
            stir={0.75}
            clickSwirl={true}
            intro={false}
            dpr={1.5}
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(9,8,10,0.52)_0%,rgba(9,8,10,0.16)_48%,rgba(9,8,10,0)_100%)]"
        />

        <div className="relative z-10 flex flex-col sm:flex-row items-start justify-between gap-10 px-6 sm:px-10 lg:px-14 pt-8 sm:pt-11 lg:pt-14">
          <nav aria-label="Footer navigation" className="flex flex-col items-start gap-2.5 sm:gap-3.5">
            {navLinks.map((item) => {
              const targetHref =
                item.href === "#top" ? "/" : isHome ? item.href : `/${item.href}`;
              return (
                <Link
                  key={item.href}
                  href={targetHref}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="font-display text-[17px] sm:text-[19px] font-medium tracking-[-0.015em] text-white/95 hover:text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-sm"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex flex-col items-start sm:items-end text-left sm:text-right">
            <div aria-label="Social profiles" className="flex items-center gap-4 sm:gap-5">
              {HERO_CONFIG.socialLinks.map((social) => (
                <a
                  key={social.platform}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  title={social.label}
                  className="text-white/95 hover:text-white transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-sm"
                >
                  <FooterSocialIcon platform={social.platform} />
                </a>
              ))}
            </div>

            <div className="mt-5 sm:mt-6 flex flex-col items-start sm:items-end gap-1.5 text-[13px] sm:text-[14px] leading-snug tracking-[-0.005em]">
              <a
                href={`mailto:${profile.email}`}
                className="text-white/95 hover:text-white transition-colors duration-200"
              >
                E-mail: {profile.email}
              </a>
              <p className="text-white/80">
                {HERO_CONFIG.roleValue} {HERO_CONFIG.roleAffiliation}
              </p>
              <p className="text-white/65">{HERO_CONFIG.locationText}</p>
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="relative z-10 w-full px-3 sm:px-6 lg:px-10 pt-10 sm:pt-14 lg:pt-16 pb-2 sm:pb-4 select-none pointer-events-none overflow-hidden"
        >
          <div className="relative flex justify-center">
            <span className="absolute inset-0 flex items-end justify-center font-display font-medium tracking-[-0.04em] leading-[0.84] text-[clamp(2.5rem,16.5vw,16rem)] whitespace-nowrap text-[#ffd8be]/25 blur-[8px]">
              Abhiraffa
            </span>
            <span className="relative block font-display font-medium tracking-[-0.04em] leading-[0.84] text-[clamp(2.5rem,16.5vw,16rem)] whitespace-nowrap bg-gradient-to-b from-white/[0.18] via-[#ffe2cc]/[0.32] to-[#fff1e6]/[0.5] bg-clip-text text-transparent blur-[0.8px]">
              Abhiraffa
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
