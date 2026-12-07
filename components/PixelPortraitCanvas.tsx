"use client";

import { useEffect, useRef } from "react";
import { SECONDARY_MOSAIC_PHOTOS } from "@/lib/hero.config";

interface MosaicTile {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  sz: number;
  hasAtlasTile: boolean;
  restAlpha: number;
  color: string;
  delay: number;
  duration: number;
  twinklePhase: number;
  twinkleAmp: number;
  depth: number;
}

interface SecondaryPatch {
  size: number;
  lumaMod: Float32Array;
  colorDev: Float32Array;
}

interface PixelPortraitCanvasProps {
  src: string;
  secondarySrcs?: readonly string[];
  revealed: boolean;
  onReady?: () => void;
  className?: string;
}

const PATCH_RES = 10;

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

function extractSquarePatch(img: HTMLImageElement): SecondaryPatch | null {
  const w0 = img.naturalWidth;
  const h0 = img.naturalHeight;
  if (!w0 || !h0) return null;

  const side = Math.min(w0, h0);
  const sx = Math.floor((w0 - side) * 0.5);
  const sy = Math.floor((h0 - side) * 0.5);

  const c = document.createElement("canvas");
  c.width = PATCH_RES;
  c.height = PATCH_RES;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "medium";
  ctx.drawImage(img, sx, sy, side, side, 0, 0, PATCH_RES, PATCH_RES);

  const { data } = ctx.getImageData(0, 0, PATCH_RES, PATCH_RES);
  const count = PATCH_RES * PATCH_RES;
  const luma = new Float32Array(count);
  let sumLuma = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;

  for (let i = 0; i < count; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    luma[i] = l;
    sumLuma += l;
    sumR += r;
    sumG += g;
    sumB += b;
  }

  const meanLuma = Math.max(0.08, sumLuma / count);
  const meanR = sumR / count;
  const meanG = sumG / count;
  const meanB = sumB / count;

  const lumaMod = new Float32Array(count);
  const colorDev = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    lumaMod[i] = clamp(luma[i] / meanLuma, 0.55, 1.55);
    colorDev[i * 3] = data[i * 4] - meanR;
    colorDev[i * 3 + 1] = data[i * 4 + 1] - meanG;
    colorDev[i * 3 + 2] = data[i * 4 + 2] - meanB;
  }

  return { size: PATCH_RES, lumaMod, colorDev };
}

export default function PixelPortraitCanvas({
  src,
  secondarySrcs = SECONDARY_MOSAIC_PHOTOS,
  revealed,
  onReady,
  className = "",
}: PixelPortraitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const revealedRef = useRef(revealed);
  const onReadyRef = useRef(onReady);
  const startEnterRef = useRef<(() => void) | null>(null);
  const hasEnteredRef = useRef(false);

  revealedRef.current = revealed;
  onReadyRef.current = onReady;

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

    let loadedImg: HTMLImageElement | null = null;
    let secondaryPatches: SecondaryPatch[] = [];
    let silhouetteCanvas: HTMLCanvasElement | null = null;
    let atlasCanvas: HTMLCanvasElement | null = null;
    let tiles: MosaicTile[] = [];
    let width = canvas.clientWidth || window.innerWidth;
    let height = canvas.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let drawRect = { x: 0, y: 0, w: 0, h: 0 };

    let targetScroll = 0;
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

      const topPad = isMobile ? 54 : isTablet ? 64 : 52;
      const maxH = isMobile
        ? height * 0.57
        : isTablet
          ? height * 0.78
          : Math.min(height * 0.93, 940);
      const maxW = width * (isMobile ? 0.9 : isTablet ? 0.76 : 0.62);

      let drawH = maxH;
      let drawW = drawH * imgAspect;
      if (drawW > maxW) {
        drawW = maxW;
        drawH = drawW / imgAspect;
      }

      const startX = (width - drawW) * 0.5;
      const startY = Math.max(
        topPad,
        isMobile ? height * 0.08 : isTablet ? height * 0.085 : height * 0.05
      );
      drawRect = { x: startX, y: startY, w: drawW, h: drawH };

      const centerX = startX + drawW * 0.5;
      const centerY = startY + drawH * 0.42;

      const cell = isMobile ? 6 : 7;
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
          const torso = yn > 0.72 ? clamp(1 - (yn - 0.72) / 0.28, 0, 1) : 1;
          silImg.data[i * 4] = 10;
          silImg.data[i * 4 + 1] = 10;
          silImg.data[i * 4 + 2] = 10;
          silImg.data[i * 4 + 3] = Math.round(srcAlpha * 0.9 * torso);
        }
        sctx.putImageData(silImg, 0, 0);
        silhouetteCanvas = silOff;
      }

      interface Candidate {
        r: number;
        c: number;
        cr: number;
        cg: number;
        cb: number;
        toned: number;
        rnd: number;
      }

      const candidates: Candidate[] = [];
      for (let r = 0; r < rows; r++) {
        const yn = r / Math.max(1, rows - 1);
        for (let c = 0; c < cols; c++) {
          const xn = c / Math.max(1, cols - 1);
          const idx = (r * cols + c) * 4;
          const cr = data[idx];
          const cg = data[idx + 1];
          const cb = data[idx + 2];
          const ca = data[idx + 3] / 255;
          if (ca < 0.08) continue;

          const rawLuma = (0.299 * cr + 0.587 * cg + 0.114 * cb) / 255;
          const rnd = hash2d(c, r);

          const dx = (xn - 0.51) / 0.38;
          const dy = (yn - 0.42) / 0.38;
          const faceSpot = Math.exp(-(dx * dx * 0.7 + dy * dy * 0.52));
          const sideKey = 0.6 + 0.36 * (1 / (1 + Math.exp(-(xn - 0.45) * 4.8)));

          const isPeci = yn < 0.3;
          let lifted: number;
          if (isPeci) {
            lifted = Math.max(0.11, Math.pow(rawLuma, 0.56) * (0.8 + 0.55 * sideKey));
          } else {
            lifted = Math.pow(rawLuma, 0.78);
            if (rawLuma < 0.25) lifted *= 0.44;
          }

          const perimeter = 0.5 + 0.5 * faceSpot;
          const rawToned = lifted * (0.68 + 0.66 * faceSpot) * sideKey * perimeter;
          let toned = (rawToned / (0.94 + rawToned * 0.46)) * ca;

          if (yn > 0.72) {
            toned *= Math.max(0.06, 1 - (yn - 0.72) / 0.28);
          }

          if (toned < 0.045 && rnd > 0.35) continue;

          candidates.push({ r, c, cr, cg, cb, toned: clamp(toned, 0, 1), rnd });
        }
      }

      const patchCount = secondaryPatches.length;
      const photoAssign = new Int32Array(candidates.length);
      if (patchCount > 0) {
        const order = Array.from({ length: candidates.length }, (_, i) => i).sort(
          (a, b) =>
            hash2d(candidates[a].c, candidates[a].r + 17) -
            hash2d(candidates[b].c, candidates[b].r + 17)
        );
        for (let rank = 0; rank < order.length; rank++) {
          photoAssign[order[rank]] = rank % patchCount;
        }
      }

      const maxTilePx = Math.max(3, cell - 2);
      const slotPitch = maxTilePx + 1;
      const atlasCols = Math.max(1, Math.ceil(Math.sqrt(candidates.length)));
      const atlasRows = Math.max(1, Math.ceil(candidates.length / atlasCols));

      let nextAtlas: HTMLCanvasElement | null = null;
      let atlasData: ImageData | null = null;
      let actx: CanvasRenderingContext2D | null = null;

      if (patchCount > 0) {
        nextAtlas = document.createElement("canvas");
        nextAtlas.width = atlasCols * slotPitch;
        nextAtlas.height = atlasRows * slotPitch;
        actx = nextAtlas.getContext("2d");
        if (actx) {
          atlasData = actx.createImageData(nextAtlas.width, nextAtlas.height);
        }
      }

      const nextTiles: MosaicTile[] = [];
      for (let i = 0; i < candidates.length; i++) {
        const item = candidates[i];
        const { r, c, cr, cg, cb, toned, rnd } = item;

        const sz = Math.max(2, Math.round(maxTilePx * (0.28 + 0.72 * Math.pow(toned, 0.72))));
        const restAlpha = Math.min(0.98, 0.26 + 0.72 * Math.pow(toned, 0.72));

        const gray = 0.299 * cr + 0.587 * cg + 0.114 * cb;
        const satKeep = 0.62 + 0.34 * Math.min(1, toned * 1.2);
        const brightBoost = 0.52 + 0.72 * toned;

        const tr = Math.min(234, (gray + (cr - gray) * satKeep) * brightBoost);
        const tg = Math.min(234, (gray + (cg - gray) * satKeep) * brightBoost);
        const tb = Math.min(238, (gray + (cb - gray) * satKeep) * brightBoost);

        const gridSlotX = (i % atlasCols) * slotPitch;
        const gridSlotY = Math.floor(i / atlasCols) * slotPitch;
        let hasAtlasTile = false;

        if (atlasData && patchCount > 0 && sz >= 3) {
          const patch = secondaryPatches[photoAssign[i]];
          const detailStrength = toned > 0.26 ? 0.36 : 0.14;
          const atlasW = atlasData.width;
          const buf = atlasData.data;

          for (let py = 0; py < sz; py++) {
            const syIdx = Math.min(PATCH_RES - 1, Math.floor(((py + 0.5) * PATCH_RES) / sz));
            for (let px = 0; px < sz; px++) {
              const sxIdx = Math.min(PATCH_RES - 1, Math.floor(((px + 0.5) * PATCH_RES) / sz));
              const pIdx = syIdx * PATCH_RES + sxIdx;

              const mod = 0.72 + 0.28 * patch.lumaMod[pIdx];
              const pr = clamp(tr * mod + patch.colorDev[pIdx * 3] * detailStrength, 0, 255);
              const pg = clamp(tg * mod + patch.colorDev[pIdx * 3 + 1] * detailStrength, 0, 255);
              const pb = clamp(tb * mod + patch.colorDev[pIdx * 3 + 2] * detailStrength, 0, 255);

              const outIdx = ((gridSlotY + py) * atlasW + (gridSlotX + px)) * 4;
              buf[outIdx] = Math.round(pr);
              buf[outIdx + 1] = Math.round(pg);
              buf[outIdx + 2] = Math.round(pb);
              buf[outIdx + 3] = Math.round(restAlpha * 255);
            }
          }
          hasAtlasTile = true;
        }

        const tx = Math.round(startX + c * cell + (cell - sz) * 0.5);
        const ty = Math.round(startY + r * cell + (cell - sz) * 0.5);
        const angle = Math.atan2(ty - centerY, tx - centerX) + (rnd - 0.5) * 2.4;
        const scatterDist = 110 + rnd * Math.min(width, height) * 0.5;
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
          ax: gridSlotX,
          ay: gridSlotY,
          sz,
          hasAtlasTile,
          restAlpha,
          color: `rgb(${Math.round(tr)},${Math.round(tg)},${Math.round(tb)})`,
          delay: distNorm * 0.26 + rnd * 0.22,
          duration: 1.0 + rnd * 0.48,
          twinklePhase: rnd * Math.PI * 2,
          twinkleAmp: rnd < 0.22 ? 0.12 + rnd * 0.16 : 0.03,
          depth: 0.4 + toned * 0.6,
        });
      }

      if (actx && atlasData && nextAtlas) {
        actx.putImageData(atlasData, 0, 0);
        atlasCanvas = nextAtlas;
      } else {
        atlasCanvas = null;
      }

      tiles = nextTiles;
    };

    const renderFrame = (nowSec: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingEnabled = false;

      if (!revealedRef.current && !reducedMotion) {
        ctx.globalAlpha = 1;
        return;
      }

      const elapsed = animStartTime > 0 ? Math.max(0, nowSec - animStartTime) : 0;
      const scatter = scrollProgress;
      const scatterEased = scatter * scatter;

      if (silhouetteCanvas && drawRect.w > 0 && drawRect.h > 0) {
        const silProgress = reducedMotion ? 1 : clamp((elapsed - 0.35) / 0.9, 0, 1);
        const silAlpha = silProgress * (1 - clamp(scatter * 1.45, 0, 1));
        if (silAlpha > 0.01) {
          ctx.save();
          ctx.globalAlpha = silAlpha;
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(
            silhouetteCanvas,
            Math.round(drawRect.x + pointerX * 5),
            Math.round(drawRect.y + pointerY * 4),
            Math.round(drawRect.w),
            Math.round(drawRect.h)
          );
          ctx.restore();
          ctx.imageSmoothingEnabled = false;
        }
      }

      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        let progress = 1;
        if (!reducedMotion) {
          const local = clamp((elapsed - t.delay) / t.duration, 0, 1);
          progress = easeOutQuart(local);
        }

        const pxParallax = reducedMotion ? 0 : pointerX * 8 * t.depth;
        const pyParallax = reducedMotion ? 0 : pointerY * 6 * t.depth;

        const baseX = reducedMotion ? t.tx : t.sx + (t.tx - t.sx) * progress;
        const baseY = reducedMotion ? t.ty : t.sy + (t.ty - t.sy) * progress;

        const x = Math.round(baseX + pxParallax + t.vx * scatterEased);
        const y = Math.round(baseY + pyParallax + t.vy * scatterEased);

        const twinkle = reducedMotion
          ? 1
          : 1 - t.twinkleAmp * (0.5 + 0.5 * Math.sin(nowSec * 1.9 + t.twinklePhase));

        const fadeScale = progress * twinkle * (1 - scatter * 0.92);
        if (fadeScale <= 0.015) continue;

        if (t.hasAtlasTile && atlasCanvas) {
          ctx.globalAlpha = fadeScale;
          ctx.drawImage(atlasCanvas, t.ax, t.ay, t.sz, t.sz, x, y, t.sz, t.sz);
        } else {
          ctx.globalAlpha = t.restAlpha * fadeScale;
          ctx.fillStyle = t.color;
          ctx.fillRect(x, y, t.sz, t.sz);
        }
      }

      ctx.globalAlpha = 1;
    };

    const tick = (nowMs: number) => {
      if (disposed || !inView) {
        rafId = 0;
        return;
      }

      pointerX += (targetPointerX - pointerX) * 0.08;
      pointerY += (targetPointerY - pointerY) * 0.08;
      scrollProgress += (targetScroll - scrollProgress) * 0.16;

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
        scrollProgress = targetScroll;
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
      ensureRunning();
    };

    startEnterRef.current = triggerEnter;

    const updateScroll = () => {
      const heroH = Math.max(400, canvas.clientHeight || window.innerHeight);
      targetScroll = clamp(window.scrollY / (heroH * 0.72), 0, 1);
      if (reducedMotion) {
        scrollProgress = targetScroll;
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

    let idleHandle: number | null = null;
    let fallbackTimeout: number | null = null;
    let secondaryStarted = false;

    const loadSecondaryPlaceholders = () => {
      if (disposed || secondaryStarted || secondarySrcs.length === 0) return;
      secondaryStarted = true;
      Promise.allSettled(
        secondarySrcs.map(
          (photoSrc) =>
            new Promise<SecondaryPatch | null>((resolve) => {
              const pImg = new Image();
              pImg.crossOrigin = "anonymous";
              pImg.decoding = "async";
              pImg.loading = "lazy";
              pImg.onload = () => resolve(extractSquarePatch(pImg));
              pImg.onerror = () => resolve(null);
              pImg.src = photoSrc;
            })
        )
      ).then((results) => {
        if (disposed) return;
        const patches = results
          .map((r) => (r.status === "fulfilled" ? r.value : null))
          .filter((p): p is SecondaryPatch => p !== null);
        if (patches.length > 0) {
          secondaryPatches = patches;
          if (loadedImg) {
            buildPortraitSamples();
            ensureRunning();
          }
        }
      });
    };

    const scheduleSecondaryLoad = () => {
      if (disposed || secondaryStarted || secondarySrcs.length === 0) return;
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (typeof win.requestIdleCallback === "function") {
        idleHandle = win.requestIdleCallback(loadSecondaryPlaceholders, { timeout: 600 });
      } else {
        fallbackTimeout = window.setTimeout(loadSecondaryPlaceholders, 150);
      }
    };

    let notifiedReady = false;
    const notifyReady = () => {
      if (notifiedReady || disposed) return;
      notifiedReady = true;
      onReadyRef.current?.();
    };

    const mainImg = new Image();
    mainImg.crossOrigin = "anonymous";
    mainImg.decoding = "async";
    mainImg.onload = () => {
      if (disposed) return;
      loadedImg = mainImg;
      buildPortraitSamples();
      notifyReady();
      scheduleSecondaryLoad();
      if (revealedRef.current) {
        hasEnteredRef.current = true;
        animStartTime = performance.now() / 1000;
      }
      ensureRunning();
    };
    mainImg.onerror = () => {
      notifyReady();
    };
    mainImg.src = src;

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
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleHandle !== null && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleHandle);
      }
      if (fallbackTimeout !== null) window.clearTimeout(fallbackTimeout);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("pointermove", onPointerMove);
      mq?.removeEventListener("change", onReducedMotionChange);
    };
  }, [src, secondarySrcs]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
