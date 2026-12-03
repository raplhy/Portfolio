import { useEffect, useLayoutEffect } from "react";

const SKIP_KEY = "portfolio:skip-preloader";
const SCROLL_TARGET_KEY = "portfolio:scroll-target";

let runtimeIntroCompleted = false;
let navigationChecked = false;
let isHardReload = false;

export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function detectHardReloadOnce(): boolean {
  if (typeof window === "undefined") return false;
  if (navigationChecked) return isHardReload;
  navigationChecked = true;
  try {
    const entries = performance.getEntriesByType?.("navigation") as
      | PerformanceNavigationTiming[]
      | undefined;
    if (entries?.[0]?.type === "reload") {
      isHardReload = true;
    }
  } catch {
    isHardReload = false;
  }
  return isHardReload;
}

/**
 * Records that the initial preloader finished in this browser runtime/session.
 */
export function markPreloaderCompleted(): void {
  runtimeIntroCompleted = true;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SKIP_KEY, "1");
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

/**
 * Records an internal navigation action so returning to `/` bypasses the
 * loading screen even if a missing/404 page triggered a document navigation,
 * and optionally queues an immediate anchor scroll snap on arrival.
 */
export function markInternalRouteNavigation(scrollTargetId?: string): void {
  runtimeIntroCompleted = true;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SKIP_KEY, "1");
    if (scrollTargetId) {
      window.sessionStorage.setItem(SCROLL_TARGET_KEY, scrollTargetId);
    } else {
      window.sessionStorage.removeItem(SCROLL_TARGET_KEY);
    }
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

/**
 * Returns whether the loading screen on `/` should be skipped cleanly.
 * Plays on a fresh initial visit or hard browser reload at `#top`, and skips on
 * internal navigation, reduced-motion, pre-scrolled positions, or deep hashes.
 */
export function shouldSkipHeroPreloader(): boolean {
  if (typeof window === "undefined") return false;
  if (runtimeIntroCompleted) return true;

  const reducedMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const hasSectionHash =
    Boolean(window.location.hash) && window.location.hash !== "#top";

  if (reducedMotion || hasSectionHash || window.scrollY > 40) {
    return true;
  }

  try {
    if (window.sessionStorage.getItem(SCROLL_TARGET_KEY)) {
      return true;
    }

    if (detectHardReloadOnce()) {
      window.sessionStorage.removeItem(SKIP_KEY);
      return false;
    }

    return window.sessionStorage.getItem(SKIP_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Synchronously snaps directly to any queued section target or deep URL hash
 * (such as `#about` when returning from `/story`) before first paint so the top
 * of the homepage never flashes.
 */
export function applyPendingRouteScrollSnap(): string | null {
  if (typeof window === "undefined") return null;

  let queued: string | null = null;
  try {
    queued = window.sessionStorage.getItem(SCROLL_TARGET_KEY);
    if (queued) {
      window.sessionStorage.removeItem(SCROLL_TARGET_KEY);
    }
  } catch {
    queued = null;
  }

  const hashTarget =
    window.location.hash && window.location.hash !== "#top"
      ? window.location.hash.slice(1)
      : null;

  const targetId = queued || hashTarget;
  if (!targetId) return null;

  const targetEl = document.getElementById(targetId);
  if (targetEl) {
    const docEl = document.documentElement;
    const prevBehavior = docEl.style.scrollBehavior;
    docEl.style.scrollBehavior = "auto";
    targetEl.scrollIntoView({ behavior: "auto", block: "start" });
    docEl.style.scrollBehavior = prevBehavior;
    runtimeIntroCompleted = true;
  }

  return targetId;
}
