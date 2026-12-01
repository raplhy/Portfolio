"use client";

import { useEffect, useRef } from "react";

interface MosaicTile {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  vx: number;
  vy: number;
  restAlpha: number;
  baseSize: number;
  color: string;
  delay: number;
  duration: number;
  twinklePhase: number;
  twinkleAmp: number;
  depth: number;
}

interface AmbientSpeck {
  x: number;
  y: number;
  size: number;
  alpha: number;
  phase: number;
  speed: number;
  driftX: number;
  driftY: number;
  color: string;
}

interface PixelPortraitCanvasProps {
  src: string;
  revealed: boolean;
  className?: string;
}

const JEWEL_ACCENTS = [
  "#FFFFFF",
  "#E2E8F0",
  "#93C5FD",
  "#60A5FA",
  "#A78BFA",
  "#F472B6",
  "#34D399",
  "#FBBF24",
] as const;

const AMBIENT_COLORS = [
  "#F5F5F5",
  "#CBD5E1",
  "#93C5FD",
  "#A78BFA",
  "#737373",
] as const;

function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function easeOutQuart(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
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

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let reducedMotion = mq?.matches ?? false;

    let disposed = false;
    let inView = true;
    let rafId = 0;
    let animStartTime = 0;
    let enterProgress = revealedRef.current ? 1 : 0;

    let loadedImg: HTMLImageElement | null = null;
    let silhouetteCanvas: HTMLCanvasElement | null = null;
    let tiles: MosaicTile[] = [];
    let specks: AmbientSpeck[] = [];
    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let drawRect = { x: 0, y: 0, w: 0, h: 0 };

    let scrollProgress = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let pointerX = 0;
    let pointerY = 0;

    const buildPortraitSamples = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!loadedImg || !loadedImg.naturalWidth || !loadedImg.naturalHeight) {
        ctx.clearRect(0, 0, width, height);
        return;
      }

      const isMobile = width < 640;
      const isTablet = width >= 640 && width < 1024;
      const imgAspect = loadedImg.naturalWidth / loadedImg.naturalHeight;

      const topPad = isMobile ? 60 : isTablet ? 70 : 72;
      const maxH = isMobile
        ? height * 0.54
        : isTablet
          ? height * 0.72
          : Math.min(height * 0.86, 820);
      const maxW = width * (isMobile ? 0.88 : isTablet ? 0.72 : 0.56);

      let drawH = maxH;
      let drawW = drawH * imgAspect;
      if (drawW > maxW) {
        drawW = maxW;
        drawH = drawW / imgAspect;
      }

      const startX = (width - drawW) * 0.5;
      const startY = Math.max(
        topPad,
        isMobile ? height * 0.095 : isTablet ? height * 0.105 : height * 0.085
      );
      drawRect = { x: startX, y: startY, w: drawW, h: drawH };

      const centerX = startX + drawW * 0.5;
      const centerY = startY + drawH * 0.44;

      const cell = isMobile
        ? Math.max(5, Math.min(6.5, drawH / 92))
        : Math.max(5, Math.min(6.2, drawH / 132));
      const cols = Math.max(24, Math.floor(drawW / cell));
      const rows = Math.max(28, Math.floor(drawH / cell));

      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;

      octx.clearRect(0, 0, cols, rows);
      octx.drawImage(loadedImg, 0, 0, cols, rows);
      const { data } = octx.getImageData(0, 0, cols, rows);

      // Soft dark silhouette mask placed behind bright mosaic tiles so signature sweeps behind head cleanly
      const silOff = document.createElement("canvas");
      silOff.width = cols;
      silOff.height = rows;
      const sctx = silOff.getContext("2d");
      if (sctx) {
        const silImg = sctx.createImageData(cols, rows);
        for (let i = 0; i < cols * rows; i++) {
          const rIdx = Math.floor(i / cols);
          const yn = rIdx / Math.max(1, rows - 1);
          const srcAlpha = data[i * 4 + 3];
          const crown = yn < 0.12 ? clamp((yn - 0.045) / 0.075, 0, 1) : 1;
          const torso = yn > 0.72 ? clamp(1 - (yn - 0.72) / 0.28, 0, 1) : 1;
          silImg.data[i * 4] = 10;
          silImg.data[i * 4 + 1] = 10;
          silImg.data[i * 4 + 2] = 10;
          silImg.data[i * 4 + 3] = Math.round(srcAlpha * 0.88 * crown * torso);
        }
        sctx.putImageData(silImg, 0, 0);
        silhouetteCanvas = silOff;
      }

      const nextTiles: MosaicTile[] = [];
      for (let r = 0; r < rows; r++) {
        const yn = r / Math.max(1, rows - 1);
        for (let c = 0; c < cols; c++) {
          const xn = c / Math.max(1, cols - 1);
          const idx = (r * cols + c) * 4;
          const cr = data[idx];
          const cg = data[idx + 1];
          const cb = data[idx + 2];
          let ca = data[idx + 3] / 255;
          if (ca < 0.08) continue;

          if (yn < 0.12) {
            ca *= clamp((yn - 0.045) / 0.075, 0, 1);
            if (ca < 0.06) continue;
          }

          const rawLuma = (0.299 * cr + 0.587 * cg + 0.114 * cb) / 255;
          const rnd = hash2d(c, r);

          // Radial spotlight focused on face/features + subtle directional chiaroscuro lighting
          const dx = (xn - 0.53) / 0.34;
          const dy = (yn - 0.45) / 0.34;
          const faceSpot = Math.exp(-(dx * dx * 0.85 + dy * dy * 0.62));
          const sideKey = 0.56 + 0.58 * (1 / (1 + Math.exp(-(xn - 0.44) * 6.0)));

          let liftedLuma = Math.pow(rawLuma, 0.66);
          if (rawLuma < 0.18) liftedLuma *= 0.55;

          const perimeter = 0.44 + 0.56 * faceSpot;
          let toned = Math.min(1, liftedLuma * (0.68 + 0.84 * faceSpot) * sideKey * perimeter) * ca;

          if (yn > 0.72) {
            toned *= Math.max(0.06, 1 - (yn - 0.72) / 0.28);
          }

          if (toned < 0.05 && rnd > 0.36) continue;

          const baseSize = Math.max(1.3, (cell - 1.35) * (0.24 + 0.76 * Math.pow(toned, 0.72)));
          const restAlpha = Math.min(0.98, 0.22 + 0.76 * Math.pow(toned, 0.75));

          let color: string;
          if (toned > 0.38 && rnd < 0.21) {
            color = JEWEL_ACCENTS[Math.floor(rnd * 1000) % JEWEL_ACCENTS.length];
          } else {
            const satKeep = 0.52 + 0.38 * Math.min(1, toned * 1.2);
            const gray = 0.299 * cr + 0.587 * cg + 0.114 * cb;
            const brightBoost = 0.52 + 0.9 * toned;
            const whitePull = Math.max(0, (toned - 0.55) * 0.55);
            const fr = Math.min(255, Math.round((gray + (cr - gray) * satKeep) * brightBoost * (1 - whitePull) + 250 * whitePull));
            const fg = Math.min(255, Math.round((gray + (cg - gray) * satKeep) * brightBoost * (1 - whitePull) + 250 * whitePull));
            const fb = Math.min(255, Math.round((gray + (cb - gray) * satKeep) * brightBoost * (1 - whitePull) + 255 * whitePull));
            color = `rgb(${fr},${fg},${fb})`;
          }

          const tx = startX + c * cell;
          const ty = startY + r * cell;
          const angle = Math.atan2(ty - centerY, tx - centerX) + (rnd - 0.5) * 2.4;
          const scatterDist = 110 + rnd * Math.min(width, height) * 0.52;
          const sx = tx + Math.cos(angle) * scatterDist;
          const sy = ty + Math.sin(angle) * scatterDist * 0.72;
          const distNorm = Math.min(1, Math.hypot(tx - centerX, ty - centerY) / (height * 0.48));

          nextTiles.push({
            tx,
            ty,
            sx,
            sy,
            vx: Math.cos(angle) * (80 + rnd * 220),
            vy: Math.sin(angle) * (70 + rnd * 180) - (35 + rnd * 85),
            restAlpha,
            baseSize,
            color,
            delay: distNorm * 0.24 + rnd * 0.22,
            duration: 0.92 + rnd * 0.48,
            twinklePhase: rnd * Math.PI * 2,
            twinkleAmp: rnd < 0.24 ? 0.14 + rnd * 0.2 : 0.04,
            depth: 0.4 + toned * 0.6,
          });
        }
      }

      tiles = nextTiles;

      // Sparse floating ambient square dust around the canvas
      const speckCount = isMobile ? 55 : 115;
      const nextSpecks: AmbientSpeck[] = [];
      for (let i = 0; i < speckCount; i++) {
        const r1 = hash2d(i, 13.7);
        const r2 = hash2d(i, 71.3);
        const r3 = hash2d(i, 41.9);
        nextSpecks.push({
          x: r1 * width,
          y: r2 * height,
          size: 1.1 + r3 * 1.9,
          alpha: 0.14 + r3 * 0.34,
          phase: r1 * Math.PI * 2,
          speed: 0.6 + r2 * 1.1,
          driftX: (r1 - 0.5) * 14,
          driftY: (r2 - 0.5) * 12,
          color: AMBIENT_COLORS[i % AMBIENT_COLORS.length],
        });
      }
      specks = nextSpecks;
    };

    const renderFrame = (nowSec: number) => {
      ctx.clearRect(0, 0, width, height);

      const elapsed = animStartTime > 0 ? Math.max(0, nowSec - animStartTime) : 0;
      const scatter = scrollProgress;
      const scatterEased = scatter * scatter;

      // Ambient background micro-specks
      const ambientOpacity = revealedRef.current ? clamp(enterProgress * 1.4, 0.25, 1) : 0.25;
      for (let i = 0; i < specks.length; i++) {
        const sp = specks[i];
        const wave = reducedMotion ? 0 : Math.sin(nowSec * sp.speed + sp.phase);
        const sx = sp.x + (reducedMotion ? 0 : sp.driftX * Math.sin(nowSec * 0.18 + sp.phase) + pointerX * 8);
        const sy = sp.y + (reducedMotion ? 0 : sp.driftY * Math.cos(nowSec * 0.16 + sp.phase) + pointerY * 6 - scatterEased * 48);
        const a = sp.alpha * ambientOpacity * (1 - scatter * 0.75) * (0.72 + 0.28 * wave);
        if (a <= 0.015) continue;
        ctx.globalAlpha = a;
        ctx.fillStyle = sp.color;
        ctx.fillRect(Math.round(sx), Math.round(sy), sp.size, sp.size);
      }

      if (!revealedRef.current && !reducedMotion) {
        ctx.globalAlpha = 1;
        return;
      }

      // Soft dark bust silhouette behind bright tiles so SignatureOverlay weaves cleanly behind the head
      if (silhouetteCanvas && drawRect.w > 0 && drawRect.h > 0) {
        const silProgress = reducedMotion ? 1 : clamp((elapsed - 0.38) / 0.85, 0, 1);
        const silAlpha = silProgress * (1 - clamp(scatter * 1.4, 0, 1));
        if (silAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = silAlpha;
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(
            silhouetteCanvas,
            drawRect.x + pointerX * 5,
            drawRect.y + pointerY * 4,
            drawRect.w,
            drawRect.h
          );
          ctx.restore();
        }
      }

      let allSettled = true;
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        let progress = 1;
        if (!reducedMotion) {
          const local = clamp((elapsed - t.delay) / t.duration, 0, 1);
          if (local < 1) allSettled = false;
          progress = easeOutQuart(local);
        }

        const pxParallax = reducedMotion ? 0 : pointerX * 9 * t.depth;
        const pyParallax = reducedMotion ? 0 : pointerY * 7 * t.depth;

        const baseX = reducedMotion ? t.tx : t.sx + (t.tx - t.sx) * progress;
        const baseY = reducedMotion ? t.ty : t.sy + (t.ty - t.sy) * progress;

        const x = baseX + pxParallax + t.vx * scatterEased;
        const y = baseY + pyParallax + t.vy * scatterEased;

        const twinkle = reducedMotion
          ? 1
          : 1 - t.twinkleAmp * (0.5 + 0.5 * Math.sin(nowSec * 2.1 + t.twinklePhase));

        const a = t.restAlpha * progress * twinkle * (1 - scatter * 0.92);
        if (a <= 0.012) continue;

        const sz = t.baseSize * (reducedMotion ? 1 : 0.42 + 0.58 * progress) * (1 - scatter * 0.22);
        if (sz <= 0.2) continue;

        ctx.globalAlpha = a;
        ctx.fillStyle = t.color;
        ctx.fillRect(Math.round(x - sz * 0.5), Math.round(y - sz * 0.5), sz, sz);
      }

      enterProgress = allSettled ? 1 : Math.min(1, elapsed / 1.5);
      ctx.globalAlpha = 1;
    };

    const tick = (nowMs: number) => {
      if (disposed || !inView) {
        rafId = 0;
        return;
      }

      pointerX += (targetPointerX - pointerX) * 0.08;
      pointerY += (targetPointerY - pointerY) * 0.08;

      renderFrame(nowMs / 1000);

      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const ensureRunning = () => {
      if (disposed || !inView) return;
      if (reducedMotion) {
        renderFrame(performance.now() / 1000);
        return;
      }
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const triggerEnter = () => {
      if (!loadedImg || disposed) return;
      animStartTime = performance.now() / 1000;
      enterProgress = reducedMotion ? 1 : 0;
      ensureRunning();
    };

    startEnterRef.current = triggerEnter;

    const updateScroll = () => {
      const heroH = Math.max(400, canvas.clientHeight || window.innerHeight);
      scrollProgress = clamp(window.scrollY / (heroH * 0.72), 0, 1);
      if (reducedMotion) {
        renderFrame(performance.now() / 1000);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      targetPointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetPointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      ensureRunning();
    };

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (disposed) return;
      loadedImg = img;
      buildPortraitSamples();
      if (revealedRef.current) {
        hasEnteredRef.current = true;
        animStartTime = performance.now() / 1000;
      }
      ensureRunning();
    };
    img.src = src;

    const resizeObserver = new ResizeObserver(() => {
      buildPortraitSamples();
      ensureRunning();
    });
    resizeObserver.observe(canvas);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        inView = visible;
        if (visible) {
          ensureRunning();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(canvas);

    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    mq?.addEventListener("change", onReducedMotionChange);
    updateScroll();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("pointermove", onPointerMove);
      mq?.removeEventListener("change", onReducedMotionChange);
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
