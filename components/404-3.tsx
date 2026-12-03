"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { markInternalRouteNavigation } from "@/lib/preloader-state";
import { cn } from "@/lib/utils";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export interface FourZeroFour3Props {
  title?: string;
  description?: string;
  homeUrl?: string;
  homeText?: string;
  className?: string;
}

export function FourZeroFour3({
  title = "The page you requested cannot be found.",
  description = "The link may be broken, or the page could have been taken down or renamed.",
  homeUrl = "/",
  homeText = "Go back to homepage",
  className,
}: FourZeroFour3Props) {
  const [isNavigating, setIsNavigating] = React.useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      className={cn(
        "w-full min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-black overflow-hidden",
        className
      )}
    >
      <div className="max-w-[1400px] mx-auto w-full flex flex-col items-center text-center my-auto">
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.85, ease: EASE_EDITORIAL }}
          className="relative select-none px-10 sm:px-[120px] md:px-[140px] py-10 sm:py-20 -mt-8 sm:-mt-16 -mb-12 sm:-mb-24"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center text-[110px] sm:text-[220px] md:text-[280px] lg:text-[340px] font-bold text-white leading-none tracking-tight font-display"
            style={{
              filter: "blur(14px)",
              WebkitMaskImage:
                "linear-gradient(to top, rgba(0,0,0,0) 25%, rgba(0,0,0,1) 60%, rgba(0,0,0,1) 82%, rgba(0,0,0,0) 100%)",
              maskImage:
                "linear-gradient(to top, rgba(0,0,0,0) 25%, rgba(0,0,0,1) 60%, rgba(0,0,0,1) 82%, rgba(0,0,0,0) 100%)",
            }}
          >
            404
          </span>

          <span
            className="relative flex items-center justify-center text-[110px] sm:text-[220px] md:text-[280px] lg:text-[340px] font-bold text-white leading-none tracking-tight font-display"
            style={{
              WebkitMaskImage:
                "linear-gradient(to top, rgba(0,0,0,1) 15%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 65%)",
              maskImage:
                "linear-gradient(to top, rgba(0,0,0,1) 15%, rgba(0,0,0,1) 35%, rgba(0,0,0,0) 65%)",
            }}
          >
            404
          </span>
        </motion.div>

        <motion.h1
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.65, delay: 0.14, ease: EASE_EDITORIAL }}
          className="mt-4 sm:mt-6 text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight font-display max-w-lg"
        >
          {title}
        </motion.h1>

        <motion.p
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.65, delay: 0.22, ease: EASE_EDITORIAL }}
          className="mt-3 text-sm sm:text-base text-neutral-400 leading-relaxed max-w-sm"
        >
          {description}
        </motion.p>

        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.65, delay: 0.3, ease: EASE_EDITORIAL }}
          whileHover={shouldReduceMotion ? undefined : { scale: 1.02 }}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
        >
          <Link
            href={homeUrl}
            prefetch={true}
            onClick={() => {
              const targetId = homeUrl.startsWith("/#")
                ? homeUrl.slice(2)
                : undefined;
              markInternalRouteNavigation(targetId);
              setIsNavigating(true);
            }}
            className="mt-6 sm:mt-8 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white text-neutral-900 font-semibold text-sm hover:bg-neutral-200 transition-colors duration-200 shadow-lg hover:shadow-white/10 min-h-[44px] touch-manipulation cursor-pointer"
          >
            {isNavigating ? (
              <span className="w-4 h-4 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin" />
            ) : (
              <ArrowLeft className="w-4 h-4" />
            )}
            <span>{homeText}</span>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

export default FourZeroFour3;
