"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

interface PageTransitionProps {
  children: ReactNode;
}

export default function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname() || "/";
  const shouldReduceMotion = useReducedMotion();
  const hasMountedRef = useRef(false);

  useEffect(() => {
    hasMountedRef.current = true;
  }, []);

  const animateEntry = hasMountedRef.current && !shouldReduceMotion;

  return (
    <motion.div
      key={pathname}
      initial={animateEntry ? { opacity: 0, y: 10 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={
        animateEntry
          ? { duration: 0.36, ease: EASE_EDITORIAL }
          : { duration: 0 }
      }
      className="relative z-[1] min-h-screen w-full"
    >
      {children}
    </motion.div>
  );
}
