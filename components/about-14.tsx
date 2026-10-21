'use client';

import * as React from 'react';
import * as THREE from 'three';
import { motion, type Variants } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface About14Item {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
}

const DEFAULT_ITEMS: About14Item[] = [
  {
    src: '/passage/passage-1.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Backend Engineering & System Architecture',
    title: 'Architectural Vision',
    subtitle: 'System Design & Distributed Backends',
  },
  {
    src: '/passage/passage-4.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Tournament Chess Competitor',
    title: 'Strategic Chess Mindset',
    subtitle: 'High-Throughput Services & Calculated Tactics',
  },
  {
    src: '/passage/passage-2.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Cognitive Intelligence & AI',
    title: 'Cognitive Systems',
    subtitle: 'Machine Learning & Generative Engineering',
  },
  {
    src: '/passage/passage-3.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Rapid Prototyping & Flow State',
    title: 'Vibe Coding',
    subtitle: 'Rapid Prototyping & Fluid Shipping',
  },
  {
    src: '/passage/passage-12.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Liga Catur Junior Kota Batu Trophy',
    title: 'Algorithmic Mastery',
    subtitle: 'Strategic Logic & Complexity Theory',
  },
  {
    src: '/passage/passage-5.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Interactive 3D Web Experiences',
    title: 'Interactive WebGL',
    subtitle: 'Dynamic Shaders & Modern Aesthetics',
  },
  {
    src: '/passage/passage-16.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Community Values & Engagement',
    title: 'Community & Purpose',
    subtitle: 'Values, Dedication & Meaningful Impact',
  },
  {
    src: '/passage/passage-20.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Continuous Innovation & Vision',
    title: 'Continuous Innovation',
    subtitle: 'Dissecting Modern Tech From Ground Up',
  },
];

const TAU = 2 * Math.PI;
const clamp = (val: number, min: number, max: number) => Math.min(max, Math.max(min, val));
const smoothstep = (min: number, max: number, val: number) => {
  const t = clamp((val - min) / (max - min), 0, 1);
  return t * t * (3 - 2 * t);
};

const vertexShader = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
precision highp float;

uniform sampler2D uImage;
uniform float uImageAspect;
uniform vec2 uSize;
uniform float uMargin;
uniform float uRadius;
uniform float uBorder;
uniform vec3 uBorderColor;
uniform float uRim;
uniform float uReveal;
uniform float uDevelop;
uniform float uAlpha;
uniform float uShadow;
uniform float uLift;
uniform vec3 uBackground;
uniform vec2 uResolution;
uniform float uEdge;
varying vec2 vUv;

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 full = uSize + 2.0 * uMargin;
  vec2 p = (vUv - 0.5) * full;
  float radius = min(uRadius, 0.5 * min(uSize.x, uSize.y));
  float d = roundBox(p, 0.5 * uSize, radius);
  float px = max(fwidth(d), 1e-4);
  float card = 1.0 - smoothstep(-0.7 * px, 0.7 * px, d);

  vec2 frag = gl_FragCoord.xy;
  float edgeDistance = min(min(frag.x, uResolution.x - frag.x), min(frag.y, uResolution.y - frag.y));
  float edge = uEdge > 0.5 ? smoothstep(0.0, uEdge, edgeDistance) : 1.0;

  float height = uSize.y;
  float sd = roundBox(p - vec2(0.0, -height * (0.03 + 0.03 * uLift)), 0.5 * uSize * 0.96, radius);
  float blur = height * (0.08 + 0.06 * uLift);
  float shade = (1.0 - smoothstep(-blur * 0.6, blur, sd)) * uShadow * (0.42 + 0.22 * uLift);

  float inner = min(uBorder, 0.45 * min(uSize.x, uSize.y));
  vec2 box = max(uSize - 2.0 * inner, vec2(1.0));
  float di = roundBox(p, 0.5 * box, max(radius - inner * 0.6, 0.0));
  float photo = 1.0 - smoothstep(-0.7 * px, 0.7 * px, di);
  float boxAspect = box.x / box.y;
  vec2 uv = p / box;
  if (boxAspect > uImageAspect) {
    uv.y *= uImageAspect / boxAspect;
  } else {
    uv.x *= boxAspect / uImageAspect;
  }
  uv += 0.5;
  vec3 image = texture2D(uImage, uv).rgb;

  float luma = dot(image, vec3(0.2126, 0.7152, 0.0722));
  float print = step(0.5, uBorder);
  vec3 ground = mix(uBackground, uBorderColor, print);
  float base = dot(ground, vec3(0.2126, 0.7152, 0.0722));
  float dark = step(base, 0.5);
  float contrast = abs(luma - base) / max(max(base, 1.0 - base), 0.25);
  float window = 0.3;
  float threshold = 1.0 - uReveal * (1.0 + window);
  float tonal = smoothstep(threshold, threshold + window, contrast);
  vec3 mono = vec3(luma);
  vec3 tinted = mix(mono, image, smoothstep(0.5, 0.95, uReveal));
  vec3 developedImage = mix(image, tinted, uDevelop);
  vec3 paper = mix(mix(uBackground, vec3(dark), 0.07), uBorderColor, print);
  float develop = mix(smoothstep(0.0, 1.0, uReveal), tonal, uDevelop);
  float paperShown = uDevelop * max(1.0 - dark, print);
  vec3 photoColor = mix(paper, developedImage, develop);
  float paperIn = mix(develop, smoothstep(0.0, 0.18, uReveal), paperShown);
  photoColor = mix(developedImage, photoColor, paperShown);

  vec3 color3 = mix(uBorderColor, photoColor, photo);
  float rimMask = card * (1.0 - smoothstep(0.0, 1.6 * px, -d));
  color3 = mix(color3, mix(vec3(1.0), vec3(0.0), 1.0 - dark), rimMask * uRim * smoothstep(0.3, 1.0, uReveal));
  float amount = mix(mix(smoothstep(0.0, 1.0, uReveal), paperIn, photo), smoothstep(0.0, 0.18, uReveal), print * uDevelop);
  float alpha = card * uAlpha * edge * amount;
  float shadowAlpha = (1.0 - card) * shade * uAlpha * edge * uReveal;
  float total = alpha + shadowAlpha * (1.0 - alpha);
  if (total < 0.002) discard;
  gl_FragColor = vec4(color3 * alpha, total);
}
`;

const containerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
  },
};

export interface About14Props {
  items?: About14Item[];
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  description?: React.ReactNode;
  ctaText?: string;
  onCtaClick?: () => void;
  className?: string;
}

export function About14({
  items = DEFAULT_ITEMS,
  title = 'Portraits & Milestones, Developed By Craft.',
  subtitle = 'Where Foundational Architecture Meets Emerging Intelligence',
  description = 'Dissecting modern technology from the ground up, constructing resilient backend backbones, and expanding into cognitive AI systems.',
  ctaText = 'Explore Journey',
  onCtaClick,
  className,
}: About14Props) {
  const rootRef = React.useRef<HTMLElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const copyRef = React.useRef<HTMLDivElement>(null);
  const captionRef = React.useRef<HTMLDivElement>(null);
  const titleRef = React.useRef<HTMLSpanElement>(null);
  const subtitleRef = React.useRef<HTMLSpanElement>(null);

  const [openedIndex, setOpenedIndex] = React.useState(-1);
  const activeList = items.length ? items : DEFAULT_ITEMS;

  React.useEffect(() => {
    const rootEl = rootRef.current;
    const stageEl = stageRef.current;
    const copyEl = copyRef.current;
    const captionEl = captionRef.current;
    const titleEl = titleRef.current;
    const subtitleEl = subtitleRef.current;

    if (!rootEl || !stageEl || !copyEl || !captionEl || !titleEl || !subtitleEl) return;

    const engineInit = (
      refs: {
        root: HTMLElement;
        stage: HTMLElement;
        copy: HTMLElement;
        caption: HTMLElement;
        title: HTMLElement;
        subtitle: HTMLElement;
      },
      callbacks: {
        onOpen: (idx: number) => void;
        onClose: () => void;
      }
    ) => {
      let renderer: THREE.WebGLRenderer;
      const { root, stage, copy, caption, title: tEl, subtitle: sEl } = refs;
      const doc = root.ownerDocument;
      const win = doc.defaultView ?? window;
      const canvas = doc.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';

      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: false,
          premultipliedAlpha: true,
          powerPreference: 'high-performance',
        });
      } catch {
        return null;
      }
      stage.appendChild(canvas);
      renderer.setClearColor(0, 0);

      const mediaMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
      const colorScheme = win.matchMedia('(prefers-color-scheme: dark)');

      const helperCanvas = doc.createElement('canvas');
      helperCanvas.width = 1;
      helperCanvas.height = 1;
      const helperCtx = helperCanvas.getContext('2d', { willReadFrequently: true });

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
      const quadGeo = new THREE.PlaneGeometry(1, 1);

      const dummyTexture = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
      dummyTexture.needsUpdate = true;

      const resolutionVec = new THREE.Vector2(1, 1);
      const backgroundCol = new THREE.Color().setRGB(0, 0, 0, THREE.SRGBColorSpace);
      const borderCol = new THREE.Color().setHex(0x18181b, THREE.SRGBColorSpace);

      interface CardSlot {
        mesh: THREE.Mesh;
        w: number;
        rho0: number;
        dev: number;
        theta: number;
        scale: number;
        roll: number;
        image: number;
        grip: number;
        x: number;
        y: number;
        sw: number;
        sh: number;
        rot: number;
        alpha: number;
        reveal: number;
        shown: boolean;
      }

      const cardSlots: CardSlot[] = Array.from({ length: 24 }, () => {
        const mat = new THREE.ShaderMaterial({
          uniforms: {
            uImage: { value: dummyTexture },
            uImageAspect: { value: 0.8 },
            uSize: { value: new THREE.Vector2(100, 125) },
            uMargin: { value: 20 },
            uRadius: { value: 6 },
            uBorder: { value: 0 },
            uBorderColor: { value: borderCol },
            uRim: { value: 0.1 },
            uReveal: { value: 0 },
            uDevelop: { value: 0.9 },
            uAlpha: { value: 0 },
            uShadow: { value: 0.6 },
            uLift: { value: 0 },
            uBackground: { value: backgroundCol },
            uResolution: { value: resolutionVec },
            uEdge: { value: 0 },
          },
          vertexShader,
          fragmentShader,
          transparent: true,
          premultipliedAlpha: true,
          depthTest: false,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(quadGeo, mat);
        mesh.frustumCulled = false;
        mesh.visible = false;
        scene.add(mesh);

        return {
          mesh,
          w: 1,
          rho0: 0.2,
          dev: 0.3,
          theta: 0,
          scale: 1,
          roll: 0,
          image: 0,
          grip: 0,
          x: 0,
          y: 0,
          sw: 0,
          sh: 0,
          rot: 0,
          alpha: 0,
          reveal: 0,
          shown: false,
        };
      });

      const copyBounds = { left: -160, right: 160, top: -100, bottom: 100 };
      interface LoadedRecord {
        image: HTMLImageElement;
        texture: THREE.Texture;
        aspect: number;
        fade: number;
      }
      let loadedRecords: LoadedRecord[] = [];
      let width = 0;
      let height = 0;
      let dpr = 1;
      let isReduced = mediaMotion.matches;
      let isPaused = false;
      const activeCount = 6;
      let angleAcc = 0;
      let angularVel = 0;
      let zoomVel = 0;
      let wheelAcc = 0;
      let openProgress = 0;
      let openVelocity = 0;
      let targetOpenProgress = 0;
      let activeOpenedSlot = -1;
      let isPointerOver = false;
      let hoveredSlot = -1;
      let pointerX = 0;
      let pointerY = 0;
      let animFrame = 0;
      let lastTime = 0;
      let isDestroyed = false;
      let activePointerDrag: {
        id: number;
        x: number;
        y: number;
        moved: boolean;
        radius: number;
        angle: number;
        samples: { t: number; zoom: number; angle: number }[];
      } | null = null;

      let seedNum = 42;
      const pseudoRandom = () => {
        seedNum = (seedNum * 16807) % 2147483647;
        return (seedNum - 1) / 2147483646;
      };

      const loadImages = () => {
        loadedRecords = activeList.map(item => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          const rec: LoadedRecord = {
            image: img,
            texture: dummyTexture,
            aspect: 0.8,
            fade: 0,
          };
          img.onload = () => {
            if (isDestroyed) return;
            const tex = new THREE.Texture(img);
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.minFilter = THREE.LinearMipmapLinearFilter;
            tex.magFilter = THREE.LinearFilter;
            tex.generateMipmaps = true;
            tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
            tex.needsUpdate = true;
            rec.texture = tex;
            rec.aspect = img.naturalWidth / img.naturalHeight;
            rec.fade = 1;
            requestFrame();
          };
          img.src = item.src;
          return rec;
        });
      };

      const updateDimensions = () => {
        const rect = stage.getBoundingClientRect();
        dpr = Math.min(win.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(rect.width));
        const h = Math.max(1, Math.round(rect.height));
        if (w !== width || h !== height) {
          width = w;
          height = h;
          renderer.setPixelRatio(dpr);
          renderer.setSize(width, height, false);
          resolutionVec.set(width * dpr, height * dpr);
          camera.left = -width / 2;
          camera.right = width / 2;
          camera.top = height / 2;
          camera.bottom = -height / 2;
          camera.updateProjectionMatrix();

          const cRect = copy.getBoundingClientRect();
          copyBounds.left = cRect.left - rect.left - width / 2;
          copyBounds.right = cRect.right - rect.left - width / 2;
          copyBounds.top = cRect.top - rect.top - height / 2;
          copyBounds.bottom = cRect.bottom - rect.top - height / 2;
          return true;
        }
        return false;
      };

      const initSlotPosition = (slot: CardSlot, initial = false) => {
        slot.scale = 1 + 0.2 * (2 * pseudoRandom() - 1);
        slot.roll = 2 * pseudoRandom() - 1;
        slot.theta = pseudoRandom() * TAU - angleAcc;
        slot.rho0 = initial ? 0.15 + 0.3 * pseudoRandom() : 0.08;
        slot.dev = slot.rho0 * 1.3;
        slot.w = 1;
        slot.grip = 0;
        slot.image = Math.floor(pseudoRandom() * Math.max(loadedRecords.length, 1));
        slot.shown = true;
      };

      for (let i = 0; i < activeCount; i++) {
        initSlotPosition(cardSlots[i], true);
      }

      const requestFrame = () => {
        if (isDestroyed || animFrame) return;
        animFrame = win.requestAnimationFrame(renderStep);
      };

      const openCard = (idx: number) => {
        if (idx < 0 || idx >= activeCount) return;
        activeOpenedSlot = idx;
        targetOpenProgress = 1;
        callbacks.onOpen(cardSlots[idx].image);
        const item = activeList[cardSlots[idx].image];
        if (item) {
          tEl.textContent = item.title;
          sEl.textContent = item.subtitle;
          caption.style.opacity = '1';
        }
        copy.style.pointerEvents = 'none';
        copy.style.opacity = '0';
        requestFrame();
      };

      const closeCard = () => {
        targetOpenProgress = 0;
        callbacks.onClose();
        caption.style.opacity = '0';
        copy.style.pointerEvents = '';
        copy.style.opacity = '';
        requestFrame();
      };

      function renderStep(now: number) {
        animFrame = 0;
        if (isDestroyed) return;

        const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 1 / 60;
        lastTime = now;
        let needsNext = false;

        updateDimensions();

        // Spring animation for openProgress
        const omega = TAU / (isReduced ? 0.06 : 0.62);
        const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
        const sdt = dt / steps;
        for (let s = 0; s < steps; s++) {
          const acc = omega * omega * (targetOpenProgress - openProgress) - 1.76 * omega * openVelocity;
          openVelocity += acc * sdt;
          openProgress += openVelocity * sdt;
        }
        if (Math.abs(targetOpenProgress - openProgress) > 1e-4 || Math.abs(openVelocity) > 1e-4) {
          needsNext = true;
        } else {
          openProgress = targetOpenProgress;
          openVelocity = 0;
          if (targetOpenProgress === 0 && activeOpenedSlot >= 0) {
            activeOpenedSlot = -1;
          }
        }

        const isStreamRunning = !isPaused && !isReduced && targetOpenProgress === 0;
        if (isStreamRunning) {
          angleAcc += 0.04 * dt;
          needsNext = true;
        }

        const centerRadius = Math.min(width, height) * 0.4;
        const diagDim = Math.max(width, height);

        for (let i = 0; i < activeCount; i++) {
          const slot = cardSlots[i];
          if (!slot.shown) continue;

          const isCardOpened = i === activeOpenedSlot;
          const targetGrip = isCardOpened || i === hoveredSlot ? 1 : 0;
          slot.grip += (targetGrip - slot.grip) * (1 - Math.exp(-dt / (targetGrip > slot.grip ? 0.16 : 0.5)));

          if (isStreamRunning && !isCardOpened) {
            slot.w -= 0.03 * (1 - slot.grip) * dt;
            if (slot.w < 0.2) {
              initSlotPosition(slot);
              continue;
            }
          }

          const currentRho = slot.rho0 / Math.max(slot.w, 0.01);
          const theta = slot.theta + angleAcc;
          const cardH = 0.44 * centerRadius * currentRho * slot.scale;
          const cardW = 0.8 * cardH;

          let posX = width / 2 + Math.cos(theta) * currentRho * centerRadius;
          let posY = height / 2 + Math.sin(theta) * currentRho * centerRadius;
          let rotZ = 0.08 * slot.roll;

          if (isCardOpened) {
            const targetX = width / 2;
            const targetY = height / 2;
            const targetH = Math.min(height * 0.74, 520);
            const targetW = targetH * 0.8;

            posX += (targetX - posX) * openProgress;
            posY += (targetY - posY) * openProgress;
            rotZ *= 1 - openProgress;
            slot.sh = cardH + (targetH - cardH) * openProgress;
            slot.sw = cardW + (targetW - cardW) * openProgress;
          } else {
            slot.sh = cardH;
            slot.sw = cardW;
          }

          slot.x = posX;
          slot.y = posY;

          const rec = loadedRecords[slot.image];
          const mesh = slot.mesh;
          const uniforms = (mesh.material as THREE.ShaderMaterial).uniforms;

          if (rec && rec.texture) {
            uniforms.uImage.value = rec.texture;
            uniforms.uImageAspect.value = rec.aspect;
          }
          uniforms.uSize.value.set(slot.sw, slot.sh);
          uniforms.uResolution.value.copy(resolutionVec);
          uniforms.uReveal.value = isReduced ? 1 : isCardOpened ? Math.max(slot.reveal, openProgress) : slot.reveal;
          uniforms.uAlpha.value = rec ? rec.fade * (isCardOpened ? 1 : 1 - 0.72 * openProgress) : 0;
          uniforms.uLift.value = slot.grip;

          mesh.position.set(posX - width / 2, height / 2 - posY, i);
          mesh.rotation.z = -rotZ;
          mesh.scale.set(slot.sw + 40, slot.sh + 40, 1);
          mesh.visible = uniforms.uAlpha.value > 0.01;
        }

        renderer.render(scene, camera);
        if (needsNext) requestFrame();
      }

      const onPointerMove = (e: PointerEvent) => {
        const rect = stage.getBoundingClientRect();
        pointerX = e.clientX - rect.left;
        pointerY = e.clientY - rect.top;
        if (targetOpenProgress > 0) return;

        let found = -1;
        for (let i = activeCount - 1; i >= 0; i--) {
          const slot = cardSlots[i];
          if (!slot.shown) continue;
          const dx = pointerX - slot.x;
          const dy = pointerY - slot.y;
          if (Math.abs(dx) < slot.sw / 2 && Math.abs(dy) < slot.sh / 2) {
            found = i;
            break;
          }
        }
        if (found !== hoveredSlot) {
          hoveredSlot = found;
          stage.style.cursor = found >= 0 ? 'pointer' : '';
          requestFrame();
        }
      };

      const onClick = (e: MouseEvent) => {
        if (targetOpenProgress > 0) {
          closeCard();
          return;
        }
        if (hoveredSlot >= 0) {
          openCard(hoveredSlot);
        }
      };

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && targetOpenProgress > 0) {
          e.preventDefault();
          closeCard();
        } else if (e.key === ' ') {
          e.preventDefault();
          isPaused = !isPaused;
          requestFrame();
        }
      };

      stage.addEventListener('pointermove', onPointerMove);
      stage.addEventListener('click', onClick);
      win.addEventListener('keydown', onKeyDown);

      const resizeObserver = new ResizeObserver(() => {
        if (updateDimensions()) requestFrame();
      });
      resizeObserver.observe(root);
      resizeObserver.observe(stage);

      loadImages();
      updateDimensions();
      requestFrame();

      return () => {
        isDestroyed = true;
        if (animFrame) win.cancelAnimationFrame(animFrame);
        resizeObserver.disconnect();
        stage.removeEventListener('pointermove', onPointerMove);
        stage.removeEventListener('click', onClick);
        win.removeEventListener('keydown', onKeyDown);
        loadedRecords.forEach(r => r.texture.dispose());
        cardSlots.forEach(s => (s.mesh.material as THREE.ShaderMaterial).dispose());
        quadGeo.dispose();
        dummyTexture.dispose();
        renderer.dispose();
        if (!renderer.getContext().isContextLost()) {
          renderer.forceContextLoss();
        }
        canvas.remove();
      };
    };

    const cleanup = engineInit(
      {
        root: rootEl,
        stage: stageEl,
        copy: copyEl,
        caption: captionEl,
        title: titleEl,
        subtitle: subtitleEl,
      },
      {
        onOpen: idx => setOpenedIndex(idx),
        onClose: () => setOpenedIndex(-1),
      }
    );

    return () => cleanup?.();
  }, [activeList]);

  const activeOpened = openedIndex >= 0 ? activeList[openedIndex] : null;

  return (
    <section
      ref={rootRef}
      className={cn(
        'relative isolate h-[44rem] w-full overflow-hidden bg-black text-white lg:h-[52rem] border-t border-hairline',
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-[1400px] justify-center">
          <div ref={copyRef} className="pointer-events-auto w-full max-w-[36rem] text-center transition-opacity duration-300">
            <motion.div variants={containerVariants} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.3 }}>
              <motion.div
                variants={itemVariants}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-hairline bg-neutral-900/80 backdrop-blur-md mb-6 font-mono text-xs text-accent"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                PORTRAIT STUDIO STORY
              </motion.div>

              <motion.h2
                variants={itemVariants}
                className="text-balance text-[2.2rem] sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-[-0.04em] text-white [text-shadow:0_0_28px_rgba(200,16,46,0.35)]"
              >
                {title}
              </motion.h2>

              <motion.p
                variants={itemVariants}
                className="mx-auto mt-5 max-w-[32ch] text-pretty text-base sm:text-lg leading-relaxed text-neutral-400"
              >
                {description}
              </motion.p>

              <motion.button
                variants={itemVariants}
                type="button"
                onClick={onCtaClick}
                className="mt-8 inline-flex h-11 cursor-pointer items-center rounded-full bg-accent px-6 text-sm font-medium text-white transition-all hover:bg-accent/90 hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-accent/20"
              >
                {ctaText}
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>

      <div
        ref={stageRef}
        role="region"
        aria-roledescription="gallery"
        aria-label="Contact sheet of studio portraits. Click a print or press Enter to open it, Escape closes it, Space pauses the stream and the arrow keys move through it."
        tabIndex={0}
        className="absolute inset-0 touch-pan-y touch-pinch-zoom select-none [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-neutral-500"
      >
        <ul className="sr-only">
          {activeList.map(item => (
            <li key={item.src}>{`${item.title}, ${item.subtitle}. ${item.alt}`}</li>
          ))}
        </ul>
      </div>

      <div
        ref={captionRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-12 z-20 flex flex-col items-center gap-1.5 px-4 text-center opacity-0 transition-opacity duration-300 will-change-[transform,opacity]"
      >
        <span ref={titleRef} className="max-w-full truncate text-lg sm:text-xl font-bold leading-tight tracking-tight text-white drop-shadow-md" />
        <span ref={subtitleRef} className="max-w-full truncate text-xs sm:text-sm font-mono tracking-wide text-accent" />
      </div>

      <div aria-live="polite" className="sr-only">
        {activeOpened ? `Opened ${activeOpened.title}, ${activeOpened.subtitle}` : ''}
      </div>
    </section>
  );
}

export default About14;
