import type { PillNavItem } from "@/components/PillNav";

/**
 * Navigation entries displayed in the global floating PillNav bar,
 * mapped to actual App Router pages and homepage section anchors.
 */
export const PILL_NAV_ITEMS: PillNavItem[] = [
  { label: "Home", href: "/" },
  { label: "Skills", href: "/#skills" },
  { label: "Projects", href: "/#projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
];

export const HERO_SECTION_ID = "top";
const HERO_NAVBAR_YIELD_RATIO = 0.34;
const HERO_PILLNAV_ENTER_RATIO = 0.14;
const HERO_PILLNAV_MAX_REMAINING_PX = 104;

export interface HeroNavTransitionState {
  navbarShouldYield: boolean;
  pillNavShouldShow: boolean;
}

/**
 * Evaluates where the homepage Hero (`#top`) sits in the viewport to drive a
 * staggered, non-overlapping cross-transition: the initial Hero Navbar fades
 * out around ~66% Hero scroll, and PillNav enters once the Hero bottom band
 * clears the top header zone (~86%+ Hero exit).
 */
export function getHeroNavTransitionState(): HeroNavTransitionState {
  if (typeof window === "undefined") {
    return { navbarShouldYield: false, pillNavShouldShow: false };
  }

  const hero = document.getElementById(HERO_SECTION_ID);
  if (!hero) {
    const heroH = Math.max(500, window.innerHeight);
    const remaining = heroH - window.scrollY;
    const enterLimit = Math.min(HERO_PILLNAV_MAX_REMAINING_PX, heroH * HERO_PILLNAV_ENTER_RATIO);
    return {
      navbarShouldYield: remaining <= heroH * HERO_NAVBAR_YIELD_RATIO,
      pillNavShouldShow: remaining <= enterLimit,
    };
  }

  const rect = hero.getBoundingClientRect();
  const heroH = Math.max(1, rect.height || hero.offsetHeight || window.innerHeight);
  const enterLimit = Math.min(HERO_PILLNAV_MAX_REMAINING_PX, heroH * HERO_PILLNAV_ENTER_RATIO);

  return {
    navbarShouldYield: rect.bottom <= heroH * HERO_NAVBAR_YIELD_RATIO,
    pillNavShouldShow: rect.bottom <= enterLimit,
  };
}

const OBSERVER_THRESHOLDS = [0, 0.05, 0.1, 0.14, 0.25, 0.34, 0.5, 0.75, 1];

/**
 * Subscribes to Hero intersection and scroll progress changes, invoking
 * `onChange` only when the discrete visibility states change.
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
