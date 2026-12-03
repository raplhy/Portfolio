import type { PillNavItem } from "@/components/PillNav";

/**
 * Navigation entries displayed in the global floating PillNav bar.
 * Note: "About" scrolls smoothly to the homepage `#about` section (`/#about`);
 * "Story" is intentionally omitted from the top navbar while in preparation.
 */
export const PILL_NAV_ITEMS: PillNavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Projects", href: "/#projects" },
  { label: "Contact", href: "/#contact" },
];

export const HERO_SECTION_ID = "top";
const HERO_NAVBAR_YIELD_RATIO = 0.42; // Yield Hero Navbar cleanly around ~58% scrolled
const HERO_PILLNAV_ENTER_RATIO = 0.25; // Reveal PillNav past 75% of Hero height

export interface HeroNavTransitionState {
  navbarShouldYield: boolean;
  pillNavShouldShow: boolean;
}

/**
 * Evaluates how far `#top` (Hero) has scrolled past the viewport top edge so
 * `Navbar` gracefully yields before `PillNav` enters right past 75% Hero height.
 */
export function getHeroNavTransitionState(): HeroNavTransitionState {
  if (typeof window === "undefined") {
    return { navbarShouldYield: false, pillNavShouldShow: false };
  }

  const hero = document.getElementById(HERO_SECTION_ID);
  if (!hero) {
    const heroH = Math.max(500, window.innerHeight);
    const remaining = heroH - window.scrollY;
    return {
      navbarShouldYield: remaining <= heroH * HERO_NAVBAR_YIELD_RATIO,
      pillNavShouldShow: remaining < heroH * HERO_PILLNAV_ENTER_RATIO,
    };
  }

  const rect = hero.getBoundingClientRect();
  const heroH = Math.max(1, rect.height || hero.offsetHeight || window.innerHeight);

  return {
    navbarShouldYield: rect.bottom <= heroH * HERO_NAVBAR_YIELD_RATIO,
    pillNavShouldShow: rect.bottom < heroH * HERO_PILLNAV_ENTER_RATIO,
  };
}

const OBSERVER_THRESHOLDS = [0, 0.1, 0.2, 0.25, 0.35, 0.42, 0.55, 0.75, 1];

/**
 * Subscribes to Hero intersection and scroll progress changes, invoking
 * `onChange` only when discrete visibility states flip.
 */
export function subscribeHeroNavTransition(
  onChange: (state: HeroNavTransitionState) => void
): () => void {
  if (typeof window === "undefined") return () => {};

  let rafId = 0;
  let lastYield: boolean | null = null;
  let lastShow: boolean | null = null;

  const evaluate = () => {
    rafId = 0;
    const next = getHeroNavTransitionState();
    if (next.navbarShouldYield !== lastYield || next.pillNavShouldShow !== lastShow) {
      lastYield = next.navbarShouldYield;
      lastShow = next.pillNavShouldShow;
      onChange(next);
    }
  };

  const scheduleEvaluate = () => {
    if (rafId) return;
    rafId = window.requestAnimationFrame(evaluate);
  };

  evaluate();

  const hero = document.getElementById(HERO_SECTION_ID);
  let io: IntersectionObserver | null = null;
  let ro: ResizeObserver | null = null;

  if (hero && "IntersectionObserver" in window) {
    io = new IntersectionObserver(scheduleEvaluate, {
      threshold: OBSERVER_THRESHOLDS,
    });
    io.observe(hero);
  }

  if (hero && "ResizeObserver" in window) {
    ro = new ResizeObserver(scheduleEvaluate);
    ro.observe(hero);
  }

  window.addEventListener("scroll", scheduleEvaluate, { passive: true });
  window.addEventListener("resize", scheduleEvaluate, { passive: true });

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    io?.disconnect();
    ro?.disconnect();
    window.removeEventListener("scroll", scheduleEvaluate);
    window.removeEventListener("resize", scheduleEvaluate);
  };
}

const HOME_SECTION_ORDER: { id: string; href: string }[] = [
  { id: "contact", href: "/#contact" },
  { id: "projects", href: "/#projects" },
  { id: "skills", href: "/#skills" },
  { id: "about", href: "/#about" },
  { id: "top", href: "/" },
];

/**
 * Determines which PillNav href corresponds to the section currently occupying
 * the primary reading focal band of `/` (using viewport upper-middle trigger).
 */
export function getActiveHomeSectionHref(): string {
  if (typeof window === "undefined") return "/";
  const focalY = Math.min(340, window.innerHeight * 0.42);

  for (const section of HOME_SECTION_ORDER) {
    const el = document.getElementById(section.id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= focalY && rect.bottom > focalY * 0.5) {
      return section.href;
    }
  }

  return "/";
}

/**
 * Subscribes to homepage section focus changes so the PillNav active indicator
 * glides cleanly between Home, About, Skills, Projects, and Contact while scrolling.
 */
export function subscribeHomeActiveHref(
  onHrefChange: (href: string) => void
): () => void {
  if (typeof window === "undefined") return () => {};

  let rafId = 0;
  let lastHref = "";

  const evaluate = () => {
    rafId = 0;
    const nextHref = getActiveHomeSectionHref();
    if (nextHref !== lastHref) {
      lastHref = nextHref;
      onHrefChange(nextHref);
    }
  };

  const scheduleEvaluate = () => {
    if (rafId) return;
    rafId = window.requestAnimationFrame(evaluate);
  };

  evaluate();
  window.addEventListener("scroll", scheduleEvaluate, { passive: true });
  window.addEventListener("resize", scheduleEvaluate, { passive: true });

  return () => {
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener("scroll", scheduleEvaluate);
    window.removeEventListener("resize", scheduleEvaluate);
  };
}
