"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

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

  return (
    <section
      className={cn(
        "w-full min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-black overflow-hidden",
        className
      )}
    >
      <div className="max-w-[1400px] mx-auto w-full flex flex-col items-center text-center my-auto">
        {/* Large blurred numerals */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative select-none px-10 sm:px-[120px] md:px-[140px] py-10 sm:py-20 -mt-8 sm:-mt-16 -mb-12 sm:-mb-24"
        >
          {/* Blurred numeral background */}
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

          {/* Crisp masked numeral foreground */}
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

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          className="mt-4 sm:mt-6 text-xl sm:text-2xl md:text-3xl font-bold text-white tracking-tight font-display max-w-lg"
        >
          {title}
        </motion.h1>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="mt-3 text-sm sm:text-base text-neutral-400 leading-relaxed max-w-sm"
        >
          {description}
        </motion.p>

        {/* Action button */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Link
            href={homeUrl}
            prefetch={true}
            onClick={() => setIsNavigating(true)}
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
