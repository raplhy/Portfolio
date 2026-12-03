"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

// --- Types & Interfaces ---

export type ScrollMaskVariant =
  | "iris"
  | "wipe"
  | "curtain"
  | "slats"
  | "grid"
  | "type";

export interface ScrollMaskProps {
  /** Which mask geometry drives the reveal: 'iris' | 'wipe' | 'curtain' | 'slats' | 'grid' | 'type' */
  variant?: ScrollMaskVariant;
  /** Image revealed through the mask */
  src?: string;
  /** Alternative text for the image */
  alt?: string;
  /** Word carved out of the frame in the 'type' variant */
  word?: string;
  /** Scroll runway beyond the pinned viewport, in viewport heights (default: 1.3) */
  scrollLength?: number;
  /** Fraction of runway after which reveal has fully opened (default: 0.75) */
  settle?: number;
  /** Follow damping applied to scroll position. 0 snaps instantly (default: 0.12) */
  smooth?: number;
  /** Edge softness of mask, as a percentage of the frame (default: 14) */
  feather?: number;
  /** Delay spread across pieces in slats/grid. 0 fires them together (default: 0.55) */
  stagger?: number;
  /** Strip count for slats, column count for grid (default: 9) */
  columns?: number;
  /** Horizontal anchor of reveal, as a percentage (default: 50) */
  originX?: number;
  /** Vertical anchor of reveal, as a percentage (default: 50) */
  originY?: number;
  /** Sweep direction of the wipe variant, in degrees (default: 108) */
  angle?: number;
  /** Scale the image starts at before settling back to 1 (default: 1.08) */
  zoom?: number;
  /** How the image fills the frame: 'cover' | 'contain' (default: 'cover') */
  fit?: "cover" | "contain";
  /** Corner radius of the frame in pixels (default: 16) */
  radius?: number;
  /** Scrim overlay opacity over the image (default: 0.4) */
  overlay?: number;
  /** Colour behind the frame (default: '#000000') */
  background?: string;
  /** Fade children in as reveal completes (default: true) */
  revealContent?: boolean;
  /** Hold reveal steady instead of damping toward it (default: false) */
  calm?: boolean;
  /** Intro text or title displayed in large font centered before scrolling (default: 'Scroll to Explore') */
  introTitle?: React.ReactNode;
  /** Optional secondary subtitle or hint below intro title */
  introSubtitle?: React.ReactNode;
  /** Whether to show the intro overlay (default: true) */
  showIntro?: boolean;
  /** Content layered inside the frame that is revealed upon scrolling */
  children?: React.ReactNode;
  /** Optional extra classes for the outer section */
  className?: string;
}

// --- Math & Physics Helpers ---

function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

function smoothstep(val: number): number {
  const c = clamp(val, 0, 1);
  return c * c * (3 - 2 * c);
}

function remap(val: number, min: number, max: number): number {
  return clamp((val - min) / Math.max(1e-6, max - min), 0, 1);
}

function staggerProgress(val: number, delay: number, stagger: number): number {
  const safeStagger = clamp(stagger, 0, 0.92);
  return smoothstep(
    clamp((val - delay * safeStagger) / Math.max(1e-6, 1 - safeStagger), 0, 1)
  );
}

const EMPTY_MASK = {
  image: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0))",
  size: "100% 100%",
  position: "0% 0%",
};

function formatLayers(layers: [string, string, string][]) {
  return {
    image: layers.map((l) => l[0]).join(", "),
    size: layers.map((l) => l[1]).join(", "),
    position: layers.map((l) => l[2]).join(", "),
  };
}

function quintic(t: number): number {
  return t * t * t * (t * (6 * t - 15) + 10);
}

function generateGradientStops(progress: number, feather: number): string | null {
  const safeFeather = Math.max(0.8, feather);
  const r = -safeFeather + progress * (100 + 2 * safeFeather);
  const n = r - safeFeather;
  if (r <= 0) return null;
  const span = r - n;
  const s = clamp(-n / span, 0, 1);
  const stops: string[] = [];
  for (let i = 0; i <= 14; i += 1) {
    const t = s + (i / 14) * (1 - s);
    stops.push(
      `rgba(0,0,0,${(1 - quintic(t)).toFixed(4)}) ${(n + span * t).toFixed(2)}%`
    );
  }
  return stops.join(", ");
}

interface Piece {
  left: number;
  top: number;
  width: number;
  height: number;
  delay: number;
  lift: number;
}

// --- Component ---

export default function ScrollMask({
  variant = "iris",
  src = "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=2000&auto=format&fit=crop",
  alt = "",
  word = "SCROLL",
  scrollLength = 1.3,
  settle = 0.75,
  smooth = 0.12,
  feather = 16,
  stagger = 0.55,
  columns = 9,
  originX = 50,
  originY = 50,
  angle = 108,
  zoom = 1.08,
  fit = "cover",
  radius = 16,
  overlay = 0.45,
  background = "#000000",
  revealContent = true,
  calm = false,
  introTitle = "Scroll to Explore",
  introSubtitle,
  showIntro = true,
  children,
  className,
}: ScrollMaskProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const pieceRefs = useRef<(HTMLDivElement | null)[]>([]);

  const animFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const isLoopingRef = useRef<boolean>(false);
  const currentProgressRef = useRef<number>(0);

  const [frameSize, setFrameSize] = useState<{ w: number; h: number }>({
    w: 0,
    h: 0,
  });
  const [imageSize, setImageSize] = useState<{ w: number; h: number }>({
    w: 0,
    h: 0,
  });

  const isSlices = variant === "slats" || variant === "grid";
  const safeScrollLength = Math.max(0.25, scrollLength);
  const safeSettle = clamp(settle, 0.35, 1);
  const safeFeather = clamp(feather, 0, 45);
  const safeOriginX = clamp(originX, 0, 100);
  const safeOriginY = clamp(originY, 0, 100);
  const safeOverlay = clamp(overlay, 0, 1);
  const overlayGradient =
    safeOverlay > 0
      ? `linear-gradient(rgba(0,0,0,${safeOverlay}), rgba(0,0,0,${safeOverlay})), `
      : "";

  // SVG text mask for the 'type' variant
  const typeSvgMask = useMemo(() => {
    const text = (word || "SCROLL").trim() || "SCROLL";
    const width = Math.max(260, 200 * text.length * 0.6 + 48);
    const escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width.toFixed(
      0
    )} 268"><text x="${(width / 2).toFixed(
      0
    )}" y="198" text-anchor="middle" font-family="system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif" font-size="200" font-weight="800" letter-spacing="-7.0" fill="#000">${escaped}</text></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }, [word]);

  // Slices generation for 'slats' and 'grid'
  const pieces = useMemo<Piece[]>(() => {
    if (!isSlices || !frameSize.w || !frameSize.h) return [];
    const cols = clamp(Math.round(columns), 2, 26);
    const rows =
      variant === "slats"
        ? 1
        : clamp(Math.round(cols * (frameSize.h / frameSize.w) * 0.92), 1, 18);
    const pieceWidth = frameSize.w / cols;
    const pieceHeight = frameSize.h / rows;
    const list: Piece[] = [];
    let maxDist = 1e-6;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const u = ((r + 0.5) / rows) * 100;
        const dist = Math.hypot(
          ((c + 0.5) / cols) * 100 - safeOriginX,
          variant === "slats" ? 0 : (u - safeOriginY) / 100
        );
        if (dist > maxDist) maxDist = dist;
        list.push({
          left: c * pieceWidth,
          top: r * pieceHeight,
          width: pieceWidth + 1.6,
          height: pieceHeight + 1.6,
          delay: dist,
          lift: c % 2 === 0 ? -1 : 1,
        });
      }
    }

    for (const piece of list) {
      piece.delay /= maxDist;
    }
    return list;
  }, [isSlices, variant, frameSize, columns, safeOriginX, safeOriginY]);

  // Image metrics for tile sizing in slices
  const imageMetrics = useMemo(() => {
    if (!frameSize.w || !frameSize.h) return null;
    const iw = imageSize.w || frameSize.w;
    const ih = imageSize.h || frameSize.h;
    const scale =
      fit === "contain"
        ? Math.min(frameSize.w / iw, frameSize.h / ih)
        : Math.max(frameSize.w / iw, frameSize.h / ih);
    const rw = iw * scale;
    const rh = ih * scale;
    return {
      size: `${rw.toFixed(2)}px ${rh.toFixed(2)}px`,
      x: (frameSize.w - rw) / 2,
      y: (frameSize.h - rh) / 2,
    };
  }, [frameSize, imageSize, fit]);

  // Apply frame updates based on scroll progress
  const applyScrollProgress = useCallback(
    (rawProgress: number) => {
      const p = smoothstep(clamp(rawProgress / safeSettle, 0, 1));
      let baseScale = 1;

      // 1. Mask styles for non-sliced variants
      if (!isSlices && maskRef.current) {
        let maskLayer = EMPTY_MASK;
        const el = maskRef.current;

        if (p >= 0.99) {
          // Fully opened: clear mask properties for maximum clarity & performance
          el.style.removeProperty("-webkit-mask-image");
          el.style.removeProperty("mask-image");
          el.style.removeProperty("-webkit-mask-size");
          el.style.removeProperty("mask-size");
          el.style.removeProperty("-webkit-mask-position");
          el.style.removeProperty("mask-position");
        } else {
          if (variant === "wipe") {
            const stops = generateGradientStops(p, safeFeather);
            maskLayer = stops
              ? formatLayers([
                  [`linear-gradient(${angle}deg, ${stops})`, "100% 100%", "0% 0%"],
                ])
              : EMPTY_MASK;
          } else if (variant === "curtain") {
            const stops = generateGradientStops(p, safeFeather);
            maskLayer = stops
              ? formatLayers([
                  [`linear-gradient(to left, ${stops})`, "50.3% 100%", "0% 0%"],
                  [`linear-gradient(to right, ${stops})`, "50.3% 100%", "100% 0%"],
                ])
              : EMPTY_MASK;
          } else if (variant === "type") {
            const layers: [string, string, string][] = [
              [typeSvgMask, "contain", "50% 50%"],
            ];
            const fade = remap(p, 0.54, 1);
            if (fade > 0) {
              layers.push([
                `linear-gradient(rgba(0,0,0,${fade.toFixed(3)}), rgba(0,0,0,${fade.toFixed(3)}))`,
                "100% 100%",
                "0% 0%",
              ]);
            }
            maskLayer = formatLayers(layers);
          } else {
            // 'iris'
            const stops = generateGradientStops(p, safeFeather);
            maskLayer = stops
              ? formatLayers([
                  [
                    `radial-gradient(circle at ${safeOriginX}% ${safeOriginY}%, ${stops})`,
                    "100% 100%",
                    "0% 0%",
                  ],
                ])
              : EMPTY_MASK;
          }

          el.style.setProperty("-webkit-mask-image", maskLayer.image);
          el.style.setProperty("mask-image", maskLayer.image);
          el.style.setProperty("-webkit-mask-size", maskLayer.size);
          el.style.setProperty("mask-size", maskLayer.size);
          el.style.setProperty("-webkit-mask-position", maskLayer.position);
          el.style.setProperty("mask-position", maskLayer.position);
        }

        if (variant === "type") {
          baseScale = 0.42 + 0.58 * p;
          el.style.transform = `scale(${baseScale.toFixed(4)})`;
        }
      }

      // 2. Image zoom effect
      if (imgRef.current) {
        const zoomScale = (1 + (zoom - 1) * (1 - p)) / baseScale;
        imgRef.current.style.transform = `scale(${zoomScale.toFixed(4)})`;
      }

      // 3. Slices (slats / grid)
      if (isSlices) {
        const pieceEls = pieceRefs.current;
        for (let i = 0; i < pieces.length; i += 1) {
          const el = pieceEls[i];
          if (!el) continue;
          const piece = pieces[i];
          const stagP = staggerProgress(p, piece.delay, stagger);
          if (variant === "slats") {
            const transY = (1 - stagP) * 62 * piece.lift;
            el.style.transform = `translate3d(0, ${transY.toFixed(2)}%, 0)`;
            el.style.opacity = clamp(1.9 * stagP, 0, 1).toFixed(3);
          } else {
            el.style.transform = `scale(${(0.9 + 0.1 * stagP).toFixed(4)})`;
            el.style.opacity = stagP.toFixed(3);
          }
        }
      }

      // 4. Centered intro text ("Scroll to Explore") - disappears smoothly as user scrolls
      if (introRef.current) {
        const introFade = clamp(1 - rawProgress / 0.18, 0, 1);
        const introSmooth = smoothstep(introFade);
        introRef.current.style.opacity = introSmooth.toFixed(3);
        introRef.current.style.transform = `translate3d(0, ${(-(1 - introSmooth) * 32).toFixed(2)}px, 0)`;
        introRef.current.style.pointerEvents = introSmooth > 0.05 ? "auto" : "none";
      }

      // 5. Revealed placeholder section (`children`) - emerges immediately as mask expands
      if (contentRef.current) {
        const contentFade = revealContent ? smoothstep(remap(rawProgress, 0.04, 0.65)) : 1;
        contentRef.current.style.opacity = contentFade.toFixed(3);
        contentRef.current.style.pointerEvents = contentFade > 0.2 ? "auto" : "none";
      }
    },
    [
      angle,
      safeSettle,
      safeOriginX,
      safeOriginY,
      pieces,
      revealContent,
      safeFeather,
      stagger,
      typeSvgMask,
      isSlices,
      variant,
      zoom,
    ]
  );

  // Compute scroll ratio (0 -> 1)
  const getScrollProgress = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return 0;
    const win = section.ownerDocument.defaultView;
    const innerHeight = win ? win.innerHeight : 0;
    const rect = section.getBoundingClientRect();
    const maxScroll = rect.height - innerHeight;
    return maxScroll <= 0 ? 0 : clamp(-rect.top / maxScroll, 0, 1);
  }, []);

  // Set up animation loop & listeners
  useEffect(() => {
    const section = sectionRef.current;
    const frame = frameRef.current;
    if (!section || !frame) return;

    const doc = section.ownerDocument;
    const win = doc.defaultView;
    if (!win) return;

    const damping = calm ? 0 : clamp(smooth, 0, 0.95);

    const loop = (timestamp: number) => {
      const last = lastTimeRef.current || timestamp;
      const delta = Math.min(0.05, Math.max(0, (timestamp - last) / 1000));
      lastTimeRef.current = timestamp;

      const targetProgress = getScrollProgress();
      const factor = damping > 0 ? 1 - Math.pow(1 - damping, 60 * delta) : 1;
      const nextProgress =
        currentProgressRef.current +
        (targetProgress - currentProgressRef.current) * factor;

      currentProgressRef.current = nextProgress;
      applyScrollProgress(nextProgress);

      if (Math.abs(targetProgress - nextProgress) > 0.00025) {
        animFrameRef.current = win.requestAnimationFrame(loop);
      } else {
        currentProgressRef.current = targetProgress;
        applyScrollProgress(targetProgress);
        isLoopingRef.current = false;
      }
    };

    const onScroll = () => {
      if (!isLoopingRef.current) {
        isLoopingRef.current = true;
        lastTimeRef.current = 0;
        animFrameRef.current = win.requestAnimationFrame(loop);
      }
    };

    const onResize = () => {
      const rect = frame.getBoundingClientRect();
      setFrameSize((prev) =>
        Math.abs(prev.w - rect.width) > 0.5 || Math.abs(prev.h - rect.height) > 0.5
          ? { w: rect.width, h: rect.height }
          : prev
      );
      onScroll();
    };

    currentProgressRef.current = getScrollProgress();
    applyScrollProgress(currentProgressRef.current);

    win.addEventListener("scroll", onScroll, { passive: true });
    doc.addEventListener("scroll", onScroll, { passive: true, capture: true });
    win.addEventListener("resize", onResize);

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(frame);

    return () => {
      win.cancelAnimationFrame(animFrameRef.current);
      isLoopingRef.current = false;
      win.removeEventListener("scroll", onScroll);
      doc.removeEventListener("scroll", onScroll, { capture: true });
      win.removeEventListener("resize", onResize);
      resizeObserver.disconnect();
    };
  }, [calm, getScrollProgress, applyScrollProgress, smooth]);

  // Preload image for natural dimensions
  useEffect(() => {
    if (!src) return;
    let active = true;
    const img = new Image();
    img.onload = () => {
      if (active) {
        setImageSize({ w: img.naturalWidth, h: img.naturalHeight });
      }
    };
    img.src = src;
    return () => {
      active = false;
    };
  }, [src]);

  const maskBaseStyle: React.CSSProperties = isSlices
    ? {}
    : {
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskImage: EMPTY_MASK.image,
        maskImage: EMPTY_MASK.image,
        transformOrigin: "50% 50%",
        willChange: "transform",
      };

  return (
    <section
      ref={sectionRef}
      className={cn("relative w-full", className)}
      style={{
        height: `${((1 + safeScrollLength) * 100).toFixed(2)}vh`,
        background,
      }}
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center p-3 sm:p-6 lg:p-8 overflow-hidden">
        <div
          ref={frameRef}
          className="relative h-full w-full overflow-hidden border border-white/10 shadow-2xl bg-black"
          style={{
            borderRadius: `${radius}px`,
          }}
        >
          {/* Mask / Visual Layer */}
          {isSlices ? (
            <div className="absolute inset-0">
              {pieces.map((piece, i) => (
                <div
                  key={i}
                  ref={(el) => {
                    pieceRefs.current[i] = el;
                  }}
                  className="absolute will-change-transform"
                  style={{
                    left: `${piece.left.toFixed(2)}px`,
                    top: `${piece.top.toFixed(2)}px`,
                    width: `${piece.width.toFixed(2)}px`,
                    height: `${piece.height.toFixed(2)}px`,
                    opacity: 0,
                    backgroundImage: src ? `${overlayGradient}url("${src}")` : undefined,
                    backgroundRepeat: overlayGradient ? "no-repeat, no-repeat" : "no-repeat",
                    backgroundSize: `${overlayGradient ? "auto, " : ""}${
                      imageMetrics ? imageMetrics.size : "cover"
                    }`,
                    backgroundPosition: `${overlayGradient ? "0 0, " : ""}${
                      imageMetrics
                        ? `${(imageMetrics.x - piece.left).toFixed(2)}px ${(
                            imageMetrics.y - piece.top
                          ).toFixed(2)}px`
                        : "center"
                    }`,
                  }}
                />
              ))}

              {children && (
                <div
                  ref={contentRef}
                  className="absolute inset-0 z-10 flex items-center justify-center p-2 sm:p-6 lg:p-8 will-change-transform pointer-events-none"
                  style={{ opacity: revealContent ? 0 : 1 }}
                >
                  <div className="w-full h-full flex items-center justify-center">
                    {children}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div
              ref={maskRef}
              className="absolute inset-0 overflow-hidden"
              style={maskBaseStyle}
            >
              {src && (
                // Imperative DOM ref needed by scroll mask zoom calculations
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  ref={imgRef}
                  src={src}
                  alt={alt}
                  draggable={false}
                  className="absolute inset-0 h-full w-full select-none will-change-transform"
                  style={{ objectFit: fit }}
                />
              )}
              {safeOverlay > 0 && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ background: `rgba(0,0,0,${safeOverlay})` }}
                />
              )}
              {children && (
                <div
                  ref={contentRef}
                  className="relative z-10 w-full h-full flex items-center justify-center p-2 sm:p-6 lg:p-8 will-change-transform pointer-events-auto"
                  style={{ opacity: revealContent ? 0 : 1 }}
                >
                  <div className="w-full h-full flex items-center justify-center">
                    {children}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Centered Intro Title ("Scroll to Explore") - Visible initially on top, fades on scroll */}
          {showIntro && introTitle && (
            <div
              ref={introRef}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 text-center select-none will-change-transform pointer-events-auto"
            >
              {typeof introTitle === "string" ? (
                <h1 className="font-display font-black text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight text-white drop-shadow-[0_4px_32px_rgba(0,0,0,0.95)] max-w-4xl">
                  {introTitle}
                </h1>
              ) : (
                introTitle
              )}

              {introSubtitle && (
                <p className="mt-4 text-xs sm:text-sm font-semibold tracking-[0.24em] uppercase text-neutral-400 drop-shadow">
                  {introSubtitle}
                </p>
              )}

              {/* Animated Scroll Down Indicator */}
              <div className="mt-8 flex flex-col items-center gap-2.5 opacity-80">
                <span className="text-[10px] uppercase font-mono tracking-[0.32em] text-neutral-400">
                  Scroll
                </span>
                <div className="w-5 h-9 rounded-full border-2 border-white/25 flex items-start justify-center p-1 bg-black/30 backdrop-blur-sm">
                  <span className="w-1.5 h-2 bg-accent rounded-full animate-bounce" />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
