"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import PillNav, { type PillNavItem } from "@/components/PillNav";
import { HERO_CONFIG } from "@/lib/hero.config";
import {
  applyPendingRouteScrollSnap,
  markInternalRouteNavigation,
  useIsomorphicLayoutEffect,
} from "@/lib/preloader-state";
import {
  getActiveHomeSectionHref,
  getHeroNavTransitionState,
  PILL_NAV_ITEMS,
  subscribeHeroNavTransition,
  subscribeHomeActiveHref,
} from "@/lib/scroll-nav";
import { cn } from "@/lib/utils";

type RouterLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href?: string;
};

/**
 * Adapter around Next.js `<Link>` so `<PillNav>` navigates client-side
 * without full page reloads across `/` and `/about` or `/story`.
 */
const PillNavRouterLink = forwardRef<HTMLAnchorElement, RouterLinkProps>(
  function PillNavRouterLink({ href = "/", onClick, ...rest }, ref) {
    const handleClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
      if (href === "/") {
        markInternalRouteNavigation();
      } else if (href.startsWith("/#")) {
        markInternalRouteNavigation(href.slice(2));
      }
      onClick?.(event);
    };

    return <Link ref={ref} href={href} onClick={handleClick} {...rest} />;
  }
);

export default function FloatingPillNav() {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";

  const [visible, setVisible] = useState(!isHome);
  const [instantSync, setInstantSync] = useState(false);
  const [homeActiveHref, setHomeActiveHref] = useState("/");
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const syncReduced = () => setReducedMotion(mq?.matches ?? false);
    syncReduced();
    mq?.addEventListener?.("change", syncReduced);
    return () => mq?.removeEventListener?.("change", syncReduced);
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (!isHome) {
      setInstantSync(false);
      setVisible(true);
      return;
    }

    const snappedId = applyPendingRouteScrollSnap();
    const { pillNavShouldShow } = getHeroNavTransitionState();
    const initialHref = getActiveHomeSectionHref();

    if (snappedId || pillNavShouldShow) {
      setInstantSync(true);
      setVisible(true);
      setHomeActiveHref(snappedId ? `/#${snappedId}` : initialHref);
    } else {
      setInstantSync(false);
      setVisible(false);
      setHomeActiveHref(initialHref);
    }

    const releaseFrame = window.requestAnimationFrame(() => {
      setInstantSync(false);
    });

    const unsubNav = subscribeHeroNavTransition(({ pillNavShouldShow: next }) => {
      setVisible(next);
    });
    const unsubSection = subscribeHomeActiveHref((nextHref) => {
      setHomeActiveHref(nextHref);
    });

    return () => {
      window.cancelAnimationFrame(releaseFrame);
      unsubNav();
      unsubSection();
    };
  }, [isHome]);

  const handleItemClick = useCallback(
    (
      item: PillNavItem,
      _index: number,
      event: ReactMouseEvent<HTMLElement>
    ) => {
      if (!item.href) return;

      if (!isHome) {
        if (item.href === "/") {
          markInternalRouteNavigation();
        } else if (item.href.startsWith("/#")) {
          markInternalRouteNavigation(item.href.slice(2));
        }
        return;
      }

      const behavior: ScrollBehavior = reducedMotion ? "auto" : "smooth";

      if (item.href === "/") {
        event.preventDefault();
        markInternalRouteNavigation();
        setHomeActiveHref("/");
        window.scrollTo({ top: 0, behavior });
        if (window.location.hash) {
          window.history.replaceState(null, "", "/");
        }
        return;
      }

      if (item.href.startsWith("/#")) {
        const targetId = item.href.slice(2);
        const target = document.getElementById(targetId);
        if (target) {
          event.preventDefault();
          markInternalRouteNavigation(targetId);
          setHomeActiveHref(item.href);
          target.scrollIntoView({ behavior, block: "start" });
          window.history.replaceState(null, "", item.href);
        }
      }
    },
    [isHome, reducedMotion]
  );

  const disableTransition = reducedMotion || instantSync;
  const visibilityDelay = disableTransition
    ? "0ms, 0ms, 0ms"
    : !isHome
      ? "0ms, 0ms, 0ms"
      : visible
        ? "80ms, 80ms, 0ms"
        : "0ms, 0ms, 400ms";

  const currentActiveHref = isHome ? homeActiveHref : pathname;

  return (
    <div
      aria-hidden={!visible}
      style={{
        visibility: visible ? "visible" : "hidden",
        transitionProperty: "opacity, transform, visibility",
        transitionDuration: disableTransition
          ? "0ms, 0ms, 0ms"
          : visible
            ? "520ms, 520ms, 0ms"
            : "380ms, 380ms, 0ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transitionDelay: visibilityDelay,
      }}
      className={cn(
        "fixed inset-x-0 top-4 sm:top-5 z-[60] flex justify-center px-4 sm:px-6 pointer-events-none",
        visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-3"
      )}
    >
      <PillNav
        logo={HERO_CONFIG.logoSvgSrc}
        logoAlt={HERO_CONFIG.logoAlt}
        logoHref="/"
        items={PILL_NAV_ITEMS}
        activeHref={currentActiveHref}
        onItemClick={handleItemClick}
        linkComponent={PillNavRouterLink}
        theme="dark"
        layout="split"
        size="md"
        surface="glass"
        itemStyle="pill"
        hoverEffect="fill"
        indicator="dot"
        collapse="auto"
        intro={false}
        barColor="rgba(14, 14, 16, 0.76)"
        textColor="#F5F5F5"
        highlightColor="#F5F5F5"
        highlightTextColor="#0A0A0A"
        ariaLabel="Primary navigation"
        className={visible ? "pointer-events-auto" : "pointer-events-none"}
        style={
          {
            "--pn-tile":
              "linear-gradient(180deg, rgba(36, 36, 40, 0.88) 0%, rgba(22, 22, 25, 0.92) 100%)",
          } as CSSProperties
        }
      />
    </div>
  );
}
