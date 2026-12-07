"use client";

import type { ReactNode } from "react";
import {
  applyPendingRouteScrollSnap,
  useIsomorphicLayoutEffect,
} from "@/lib/preloader-state";

interface HeroAboutStageProps {
  children: ReactNode;
}

export default function HeroAboutStage({ children }: HeroAboutStageProps) {
  useIsomorphicLayoutEffect(() => {
    applyPendingRouteScrollSnap();
  }, []);

  return (
    <div data-galaxy-stage className="relative bg-transparent">
      <div className="relative z-10">{children}</div>
    </div>
  );
}
