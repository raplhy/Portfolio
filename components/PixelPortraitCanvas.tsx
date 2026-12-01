"use client";

import { useEffect, useRef } from "react";

interface PixelParticle {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  x: number;
  y: number;
  alpha: number;
  restAlpha: number;
  curSize: number;
  baseSize: number;
  color: string;
  delay: number;
  duration: number;
  rnd: number;
}

interface PixelPortraitCanvasProps {
  src: string;
  revealed: boolean;
  className?: string;
}

const ACCENT_PALETTE = [
  "#FFFFFF",
  "#E5E7EB",
  "#93C5FD",
  "#60A5FA",
  "#818CF8",
  "#C084FC",
  "#F472B6",
  "#34D399",
  "#FBBF24",
];

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

export default function PixelPortraitCanvas({
  src,
  revealed,
  className = "",
}: PixelPortraitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const revealedRef = useRef(revealed);
  const startEnterRef = useRef<(() => void) | null>(null);
  const hasEnteredRef = useRef(false);

  revealedRef.current = revealed;

  useEffect(() => {
    if (!revealed || hasEnteredRef.current) return;
    hasEnteredRef.current = true;
    startEnterRef.current?.();
  }, [revealed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reducedMotion =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    let disposed = false;
    let rafId = 0;
    let isAnimating = false;
    let animStartTime = 0;
    let settleBlend = revealedRef.current ? 1 : 0;

    let loadedImg: HTMLImageElement | null = null;
    let particles: PixelParticle[] = [];
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    let drawRect = { x: 0, y: 0, w: 0, h: 0 };

    const drawPortraitFrame = (mosaicOpacity: number, photoOpacity: number) => {
      ctx.clearRect(0, 0, width, height);

      if (mosaicOpacity > 0.004 && particles.length > 0) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const a = p.alpha * mosaicOpacity;
          if (a <= 0.004 || p.curSize <= 0.1) continue;
          ctx.globalAlpha = Math.min(0.98, a);
          ctx.fillStyle = p.color;
          ctx.fillRect(
            Math.round(p.x - p.curSize * 0.5),
            Math.round(p.y - p.curSize * 0.5),
            p.curSize,
            p.curSize
          );
        }
      }

      if (photoOpacity > 0.004 && loadedImg && drawRect.w > 0 && drawRect.h > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, photoOpacity);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(loadedImg, drawRect.x, drawRect.y, drawRect.w, drawRect.h);
        ctx.restore();
      }

      ctx.globalAlpha = 1;
    };

    const samplePortrait = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!loadedImg || !loadedImg.naturalWidth || !loadedImg.naturalHeight) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      const isMobile = width < 640;
      const imgAspect = loadedImg.naturalWidth / loadedImg.naturalHeight;
      const topPad = isMobile ? height * 0.14 : Math.max(92, height * 0.1);
      const maxH = height - topPad + (isMobile ? -height * 0.24 : 10);
      const maxW = width * (isMobile ? 0.92 : 0.62);

      let drawH = maxH;
      let drawW = drawH * imgAspect;
      if (drawW > maxW) {
        drawW = maxW;
        drawH = drawW / imgAspect;
      }

      const startX = (width - drawW) / 2;
      const startY = Math.max(topPad, height * (isMobile ? 0.43 : 0.51) - drawH * 0.48);
      drawRect = { x: startX, y: startY, w: drawW, h: drawH };

      const centerX = startX + drawW / 2;
      const centerY = startY + drawH * 0.42;

      if (reducedMotion) {
        particles = [];
        settleBlend = 1;
        drawPortraitFrame(0, revealedRef.current ? 1 : 0);
        return;
      }

      const cell = isMobile
        ? Math.max(5, Math.min(7, Math.round(drawH / 76)))
        : Math.max(4, Math.min(6, Math.round(drawH / 120)));
      const cols = Math.max(24, Math.floor(drawW / cell));
      const rows = Math.max(24, Math.floor(drawH / cell));

      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;

      octx.clearRect(0, 0, cols, rows);
      octx.drawImage(loadedImg, 0, 0, cols, rows);
      const { data } = octx.getImageData(0, 0, cols, rows);

      const alreadySettled = hasEnteredRef.current && !isAnimating && settleBlend >= 0.99;
      const nextParticles: PixelParticle[] = [];

      for (let r = 0; r < rows; r++) {
        const yNorm = r / Math.max(1, rows - 1);
        for (let c = 0; c < cols; c++) {
          const idx = (r * cols + c) * 4;
          const cr = data[idx];
          const cg = data[idx + 1];
          const cb = data[idx + 2];
          const ca = data[idx + 3] / 255;
          if (ca < 0.08) continue;

          const rawLuma = (0.299 * cr + 0.587 * cg + 0.114 * cb) / 255;
          const rnd = hash2d(c, r);
          const isHeadRegion = yNorm < 0.68;
          const faceLift = isHeadRegion ? 1.55 : 0.95;
          const toned = Math.min(1, Math.pow(rawLuma, 0.72) * faceLift) * ca;

          if (toned < 0.08 && rnd > 0.35) continue;

          const tx = startX + c * cell;
          const ty = startY + r * cell;

          let finalColor: string;
          if (rnd < 0.18 && toned > 0.2) {
            finalColor = ACCENT_PALETTE[Math.floor(rnd * 100) % ACCENT_PALETTE.length];
          } else {
            const liftMult = isHeadRegion ? 1.48 + rnd * 0.25 : 0.98 + rnd * 0.18;
            const mr = Math.min(255, Math.round(cr * liftMult + (isHeadRegion ? 18 : 0)));
            const mg = Math.min(255, Math.round(cg * liftMult + (isHeadRegion ? 16 : 0)));
            const mb = Math.min(255, Math.round(cb * liftMult + (isHeadRegion ? 14 : 0)));
            finalColor = `rgb(${mr},${mg},${mb})`;
          }

          const angle = Math.atan2(ty - centerY, tx - centerX) + (rnd - 0.5) * 2.2;
          const scatterDist = 90 + rnd * Math.min(width, height) * 0.48;
          const sx = tx + Math.cos(angle) * scatterDist;
          const sy = ty + Math.sin(angle) * scatterDist * 0.65;

          const restAlpha = Math.min(0.95, 0.35 + toned * 0.6);
          const baseSize = Math.max(1.8, cell * (0.42 + toned * 0.5));
          const distNorm = Math.min(1, Math.hypot(tx - centerX, ty - centerY) / (height * 0.46));

          nextParticles.push({
            tx,
            ty,
            sx,
            sy,
            x: alreadySettled ? tx : sx,
            y: alreadySettled ? ty : sy,
            alpha: alreadySettled ? 0 : 0,
            restAlpha,
            curSize: alreadySettled ? baseSize : baseSize * 0.45,
            baseSize,
            color: finalColor,
            delay: distNorm * 0.18 + rnd * 0.16,
            duration: 0.72 + rnd * 0.34,
            rnd,
          });
        }
      }

      particles = nextParticles;
      if (alreadySettled) {
        drawPortraitFrame(0, 1);
      } else {
        drawPortraitFrame(0, 0);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isAnimating = false;
    };

    const tick = (now: number) => {
      if (disposed) return;

      const elapsed = (now - animStartTime) / 1000;
      const totalMosaicWindow = 1.15;
      const photoFadeStart = 0.68;
      const photoFadeDuration = 0.78;

      let particlesDone = true;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const localT = Math.max(0, Math.min(1, (elapsed - p.delay) / p.duration));
        const eased = easeOutQuart(localT);
        p.x = p.sx + (p.tx - p.sx) * eased;
        p.y = p.sy + (p.ty - p.sy) * eased;
        p.alpha = p.restAlpha * eased;
        p.curSize = p.baseSize * (0.45 + 0.55 * eased);
        if (localT < 1) particlesDone = false;
      }

      const blendT = Math.max(
        0,
        Math.min(1, (elapsed - photoFadeStart) / photoFadeDuration)
      );
      settleBlend = easeOutCubic(blendT);
      const mosaicVisibility = 1 - settleBlend;

      drawPortraitFrame(mosaicVisibility, settleBlend);

      if (particlesDone && blendT >= 1 && elapsed >= totalMosaicWindow) {
        settleBlend = 1;
        drawPortraitFrame(0, 1);
        stopLoop();
        return;
      }

      if (isAnimating) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const triggerEnter = () => {
      if (!loadedImg || isAnimating || disposed) return;
      if (reducedMotion) {
        settleBlend = 1;
        drawPortraitFrame(0, 1);
        return;
      }
      settleBlend = 0;
      animStartTime = performance.now();
      isAnimating = true;
      rafId = requestAnimationFrame(tick);
    };

    startEnterRef.current = triggerEnter;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (disposed) return;
      loadedImg = img;
      samplePortrait();
      if (revealedRef.current) {
        hasEnteredRef.current = true;
        triggerEnter();
      }
    };
    img.src = src;

    const resizeObserver = new ResizeObserver(() => {
      const wasAnimating = isAnimating;
      samplePortrait();
      if (!wasAnimating && revealedRef.current && settleBlend >= 0.99) {
        drawPortraitFrame(0, 1);
      }
    });
    resizeObserver.observe(canvas);

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver.disconnect();
    };
  }, [src]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
