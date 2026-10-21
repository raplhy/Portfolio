"use client";

import React, {
  ElementType,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAnimate, ValueAnimationTransition, AnimationOptions } from "framer-motion";
import { cn } from "@/lib/utils";

export interface ThreeDLetterSwapProps {
  children: React.ReactNode;
  as?: ElementType;
  className?: string;
  frontFaceClassName?: string;
  backFaceClassName?: string;
  staggerInterval?: number;
  staggerOrigin?: "first" | "last" | "center" | "random" | number;
  animation?: ValueAnimationTransition | AnimationOptions;
  flipDirection?: "top" | "bottom";
  playOnScroll?: boolean;
  scrollThreshold?: number;
  blur?: boolean;
  blurAmount?: number;
  duration?: number;
  delay?: number;
  initialDelay?: number;
  onAnimationStart?: () => void;
  onAnimationComplete?: () => void;
  respectReducedMotion?: boolean;
  autoLoop?: boolean;
  loopDelay?: number;
}

interface LetterCharProps {
  char: string;
  frontFaceClassName?: string;
  backFaceClassName?: string;
  flipDirection?: "top" | "bottom";
  blur?: boolean;
}

const extractText = (node: React.ReactNode): string => {
  if (node == null) return "";
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (React.isValidElement(node)) {
    const children = (node.props as { children?: React.ReactNode }).children;
    return children != null ? extractText(children) : "";
  }
  return "";
};

const LetterChar = ({
  char,
  frontFaceClassName,
  backFaceClassName,
  flipDirection = "top",
  blur = false,
}: LetterCharProps) => {
  return (
    <span
      className="letter-3d-swap-char-box-item inline-block relative"
      style={{
        transformStyle: "preserve-3d",
        transform: "translateZ(-0.5lh)",
        transformOrigin: "center center",
        willChange: "transform",
        WebkitFontSmoothing: "antialiased",
        MozOsxFontSmoothing: "grayscale",
      }}
    >
      <span
        className={cn("letter-3d-swap-front-face relative h-lh inline-block", frontFaceClassName)}
        style={{
          transform: "translateZ(0.5lh)",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
          color: "inherit",
          filter: blur ? "blur(0px)" : undefined,
          opacity: blur ? 1 : undefined,
        }}
      >
        {char}
      </span>
      <span
        className={cn("letter-3d-swap-back-face absolute h-lh top-0 left-0 inline-block", backFaceClassName)}
        style={{
          transform:
            flipDirection === "top"
              ? "rotateX(-90deg) translateZ(0.5lh)"
              : "rotateX(90deg) translateZ(0.5lh)",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          WebkitFontSmoothing: "antialiased",
          MozOsxFontSmoothing: "grayscale",
          color: "inherit",
          filter: blur ? "blur(0px)" : undefined,
          opacity: blur ? 0 : undefined,
        }}
      >
        {char}
      </span>
    </span>
  );
};

export const ThreeDLetterSwap = ({
  children,
  as: Component = "p",
  className,
  frontFaceClassName,
  backFaceClassName,
  staggerInterval = 0.05,
  staggerOrigin = "first",
  animation = { type: "spring", damping: 30, stiffness: 300 },
  flipDirection = "top",
  playOnScroll = false,
  scrollThreshold = 0.1,
  blur = false,
  blurAmount = 4,
  duration,
  delay,
  initialDelay,
  onAnimationStart,
  onAnimationComplete,
  respectReducedMotion = true,
  autoLoop = false,
  loopDelay = 1000,
}: ThreeDLetterSwapProps) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [hasScrolled, setHasScrolled] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [scope, animate] = useAnimate();
  const containerRef = useRef<HTMLElement | null>(null);
  const isMountedRef = useRef(true);
  const isAnimatingRef = useRef(false);
  const loopTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Normalize seconds (e.g. 1 or 2) or milliseconds (e.g. 1000 or 2000)
  const normalizeMs = (val?: number): number | undefined => {
    if (val === undefined) return undefined;
    return val <= 10 ? val * 1000 : val;
  };

  const parsedDelay = normalizeMs(delay);
  const parsedLoopDelay = normalizeMs(loopDelay) ?? parsedDelay ?? 1000;
  const parsedInitialDelay = normalizeMs(initialDelay) ?? parsedDelay ?? parsedLoopDelay;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      setPrefersReducedMotion(mediaQuery.matches);
      const listener = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      mediaQuery.addEventListener("change", listener);
      return () => mediaQuery.removeEventListener("change", listener);
    }
  }, []);

  const shouldAnimate = !respectReducedMotion || !prefersReducedMotion;
  const targetRotate = flipDirection === "top" ? "rotateX(90deg)" : "rotateX(-90deg)";

  const rawText = useMemo(() => {
    try {
      return extractText(children);
    } catch (e) {
      console.error(e);
      return "";
    }
  }, [children]);

  // Support multiline text (lines split by \n)
  const lines = useMemo(() => {
    const rawLines = rawText.split("\n");
    return rawLines.map((line) => {
      const words = line.trim().length > 0 ? line.split(" ") : [];
      return words.map((word, wordIdx) => ({
        characters:
          typeof Intl !== "undefined" && "Segmenter" in Intl
            ? Array.from(
                new Intl.Segmenter("en", { granularity: "grapheme" }).segment(word),
                ({ segment }) => segment
              )
            : Array.from(word),
        needsSpace: wordIdx !== words.length - 1,
      }));
    });
  }, [rawText]);

  const totalChars = useMemo(() => {
    return lines.reduce(
      (acc, words) => acc + words.reduce((wAcc, w) => wAcc + w.characters.length, 0),
      0
    );
  }, [lines]);

  const getStaggerDelay = useCallback(
    (index: number, total: number) => {
      if (staggerOrigin === "first") return index * staggerInterval;
      if (staggerOrigin === "last") return (total - 1 - index) * staggerInterval;
      if (staggerOrigin === "center") return Math.abs(Math.floor(total / 2) - index) * staggerInterval;
      if (staggerOrigin === "random") return Math.abs(Math.floor(Math.random() * total) - index) * staggerInterval;
      if (typeof staggerOrigin === "number") return Math.abs(staggerOrigin - index) * staggerInterval;
      return index * staggerInterval;
    },
    [staggerOrigin, staggerInterval]
  );

  const triggerAnimation = useCallback(async () => {
    if (isAnimatingRef.current || !shouldAnimate || !scope.current) return;
    isAnimatingRef.current = true;
    setIsAnimating(true);
    onAnimationStart?.();

    const delays = Array.from({ length: totalChars }, (_, i) => getStaggerDelay(i, totalChars));
    const animDuration =
      duration !== undefined
        ? duration
        : typeof animation === "object" && "duration" in animation && typeof animation.duration === "number"
        ? animation.duration
        : 0.6;
    const blurDelayOffset = Math.min(0.1 * animDuration, 0.15);

    try {
      if (blur) {
        await Promise.all([
          animate(
            ".letter-3d-swap-char-box-item",
            { transform: targetRotate },
            { ...animation, delay: (i: number) => delays[i] }
          ),
          animate(
            ".letter-3d-swap-front-face",
            { filter: `blur(${blurAmount}px)`, opacity: 0 },
            { duration: 0.2, ease: "easeOut", delay: (i: number) => delays[i] }
          ),
          animate(
            ".letter-3d-swap-back-face",
            { filter: "blur(0px)", opacity: 1 },
            { duration: 0.1, ease: "easeIn", delay: (i: number) => delays[i] + blurDelayOffset }
          ),
        ]);
      } else {
        await animate(
          ".letter-3d-swap-char-box-item",
          { transform: targetRotate },
          { ...animation, delay: (i: number) => delays[i] }
        );
      }

      await animate(".letter-3d-swap-char-box-item", { transform: "rotateX(0deg)" }, { duration: 0 });

      if (blur) {
        await Promise.all([
          animate(".letter-3d-swap-front-face", { filter: "blur(0px)", opacity: 1 }, { duration: 0 }),
          animate(".letter-3d-swap-back-face", { filter: "blur(0px)", opacity: 0 }, { duration: 0 }),
        ]);
      }
    } catch {
      // animation canceled on unmount
    } finally {
      if (isMountedRef.current) {
        isAnimatingRef.current = false;
        setIsAnimating(false);
        onAnimationComplete?.();
      }
    }
  }, [
    shouldAnimate,
    scope,
    totalChars,
    getStaggerDelay,
    duration,
    animation,
    blur,
    animate,
    targetRotate,
    blurAmount,
    onAnimationStart,
    onAnimationComplete,
  ]);

  // Handle continuous auto-looping with loopDelay & initialDelay / delay
  useEffect(() => {
    if (!autoLoop || !shouldAnimate) return;

    let isCancelled = false;
    let isFirstRun = true;

    const runLoop = () => {
      if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
      const currentDelay = isFirstRun ? parsedInitialDelay : parsedLoopDelay;
      isFirstRun = false;

      loopTimerRef.current = setTimeout(async () => {
        if (isCancelled || !isMountedRef.current) return;
        await triggerAnimation();
        if (!isCancelled && isMountedRef.current) {
          runLoop();
        }
      }, currentDelay);
    };

    runLoop();

    return () => {
      isCancelled = true;
      if (loopTimerRef.current) clearTimeout(loopTimerRef.current);
    };
  }, [autoLoop, parsedInitialDelay, parsedLoopDelay, shouldAnimate, triggerAnimation]);

  const handleMouseEnter = useCallback(async () => {
    if (!isAnimatingRef.current && !playOnScroll) {
      await triggerAnimation();
    }
  }, [playOnScroll, triggerAnimation]);

  // Handle scroll trigger
  useEffect(() => {
    if (!playOnScroll || hasScrolled || !shouldAnimate) return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasScrolled) {
            setHasScrolled(true);
            triggerAnimation();
          }
        });
      },
      { threshold: scrollThreshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [playOnScroll, hasScrolled, shouldAnimate, scrollThreshold, triggerAnimation]);

  const setRefs = useCallback(
    (el: HTMLElement | null) => {
      (scope as unknown as React.MutableRefObject<HTMLElement | null>).current = el;
      containerRef.current = el;
    },
    [scope]
  );

  const containerStyle: React.CSSProperties = {
    perspective: "1000px",
    WebkitFontSmoothing: "antialiased",
    MozOsxFontSmoothing: "grayscale",
  };

  let globalCharIndex = 0;

  const content = (
    <>
      <span className="sr-only">{rawText}</span>
      {lines.map((words, lineIdx) => (
        <span
          key={`line-${lineIdx}`}
          className="block"
          style={{
            transformStyle: "preserve-3d",
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
          }}
        >
          {words.map((word, wordIdx) => {
            const startIdx = globalCharIndex;
            globalCharIndex += word.characters.length;

            return (
              <span
                key={`word-${wordIdx}`}
                style={{
                  display: "inline-block",
                  transformStyle: "preserve-3d",
                  WebkitFontSmoothing: "antialiased",
                  MozOsxFontSmoothing: "grayscale",
                }}
              >
                {word.characters.map((char, charIdx) => (
                  <LetterChar
                    key={startIdx + charIdx}
                    char={char}
                    frontFaceClassName={frontFaceClassName}
                    backFaceClassName={backFaceClassName}
                    flipDirection={flipDirection}
                    blur={blur}
                  />
                ))}
                {word.needsSpace && (
                  <span
                    style={{
                      display: "inline-block",
                      width: "0.5ch",
                      minWidth: "0.5ch",
                    }}
                  >
                    {" "}
                  </span>
                )}
              </span>
            );
          })}
        </span>
      ))}
    </>
  );

  return (
    <Component
      ref={setRefs}
      className={cn("relative inline-block cursor-pointer select-none", className)}
      onMouseEnter={handleMouseEnter}
      style={containerStyle}
    >
      {content}
    </Component>
  );
};

ThreeDLetterSwap.displayName = "ThreeDLetterSwap";

export default ThreeDLetterSwap;
