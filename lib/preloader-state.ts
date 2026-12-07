import { useEffect, useLayoutEffect } from "react";

const SKIP_KEY = "portfolio:skip-preloader";
const SCROLL_TARGET_KEY = "portfolio:scroll-target";

let runtimeIntroCompleted = false;
let navigationChecked = false;
let isHardReload = false;
let initialShaderReady = false;

export const MAX_PRELOADER_FALLBACK_MS = 2000;

export function markInitialShaderReady(): void {
  if (initialShaderReady) return;
  initialShaderReady = true;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("portfolio:shader-ready"));
  }
}

export function isInitialShaderReady(): boolean {
  return initialShaderReady;
}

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

export function markPreloaderCompleted(): void {
  runtimeIntroCompleted = true;
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SKIP_KEY, "1");
  } catch {
  }
}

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
  }
}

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
