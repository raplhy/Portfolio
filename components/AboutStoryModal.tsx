"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X, ArrowLeft, ArrowRight, MapPin, GraduationCap, Trophy, Code2 } from "lucide-react";
import { profile } from "@/lib/data";

interface StoryMilestone {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
}

const STORY_MOMENTS: readonly StoryMilestone[] = [
  {
    src: "/passage/passage-12.jpg",
    alt: "Muhammad Abhiraffa Hamizan — Junior Chess Achievement",
    title: "Juara 3 Liga Catur Junior Kota Batu",
    subtitle: "Learning patience, calculation under time pressure, and strategic discipline on the 64 squares.",
  },
  {
    src: "/passage/passage-11.jpg",
    alt: "Muhammad Abhiraffa Hamizan — Tournament Certificate & Trophy",
    title: "Tournament Recognition",
    subtitle: "Carrying competitive focus from regional chess boards into structured problem-solving in code.",
  },
  {
    src: "/passage/passage-16.jpg",
    alt: "Muhammad Abhiraffa Hamizan — Community & Service at Masjid ASA",
    title: "Community & Values",
    subtitle: "Active participation in local youth and Ramadhan community activities around Malang & Karangploso.",
  },
  {
    src: "/passage/passage-14.jpg",
    alt: "Muhammad Abhiraffa Hamizan — Vocational Software Engineering Student",
    title: "IT Student Journey",
    subtitle: "Studying Software Engineering fundamentals at SMKS PGRI 3 Malang through daily hands-on practice.",
  },
  {
    src: "/passage/passage-19.jpg",
    alt: "Muhammad Abhiraffa Hamizan — Nature & Clear Focus",
    title: "Perspective & Curiosity",
    subtitle: "Recharging outdoors and staying curious while exploring how modern web software works.",
  },
];

interface AboutStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const EASE_EXPO = [0.22, 1, 0.36, 1] as const;

export default function AboutStoryModal({ isOpen, onClose }: AboutStoryModalProps) {
  const reducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowRight") {
        setActiveIndex((i) => (i + 1) % STORY_MOMENTS.length);
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((i) => (i - 1 + STORY_MOMENTS.length) % STORY_MOMENTS.length);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  const currentMoment = STORY_MOMENTS[activeIndex];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="about-story-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="story-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.35, ease: EASE_EXPO }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-4 sm:p-6 md:p-10 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: reducedMotion ? 0.15 : 0.4, ease: EASE_EXPO }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl rounded-2xl border border-white/10 bg-[#070707] text-[#F5F5F5] shadow-[0_24px_90px_rgba(0,0,0,0.85)] overflow-hidden my-auto"
          >
            <div className="flex items-center justify-between px-6 sm:px-8 py-5 border-b border-white/10">
              <div className="flex items-center gap-3">
                <span className="inline-block w-2 h-2 rounded-full bg-white/80" />
                <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-neutral-400">
                  Personal Story
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close story modal"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2 text-xs font-medium text-neutral-300 hover:bg-white hover:text-black hover:border-white transition-all cursor-pointer touch-manipulation min-h-[40px]"
              >
                <span className="hidden sm:inline">Close</span>
                <X size={15} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 p-6 sm:p-8 lg:p-10 items-center">
              <div className="lg:col-span-6 space-y-5">
                <h3
                  id="story-modal-title"
                  className="font-display font-semibold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-white leading-[1.12]"
                >
                  {profile.name}
                </h3>

                <div className="space-y-3.5 text-sm sm:text-[15px] leading-relaxed text-neutral-300">
                  <p>
                    I am an IT student majoring in Software Engineering at{" "}
                    <span className="text-white font-medium">SMKS PGRI 3 Malang</span>,
                    currently focusing on mastering programming fundamentals and learning web development through practical projects.
                  </p>
                  <p>
                    Rather than rushing past the basics, I enjoy understanding how applications work under the hood—writing clean TypeScript, practicing structured API logic, and iterating directly by building.
                  </p>
                  <p>
                    Outside of school and coding, I play competitive chess in East Java. Calculating variations at the board has taught me to stay calm under pressure and think methodically about every decision.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 flex items-start gap-3">
                    <GraduationCap size={17} className="text-white/80 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-white">SMKS PGRI 3 Malang</p>
                      <p className="text-[11px] text-neutral-400">Software Engineering (RPL)</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 flex items-start gap-3">
                    <MapPin size={17} className="text-white/80 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-white">Malang, East Java</p>
                      <p className="text-[11px] text-neutral-400">Karangploso, Indonesia</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 flex items-start gap-3">
                    <Code2 size={17} className="text-white/80 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-white">Current Focus</p>
                      <p className="text-[11px] text-neutral-400">Web Fundamentals &amp; Backend</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3.5 flex items-start gap-3">
                    <Trophy size={17} className="text-white/80 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-white">Competitive Chess</p>
                      <p className="text-[11px] text-neutral-400">Juara 3 Liga Junior Kota Batu</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden border border-white/10 bg-black">
                  <Image
                    src={currentMoment.src}
                    alt={currentMoment.alt}
                    fill
                    unoptimized
                    priority
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-4 sm:p-5">
                    <p className="text-xs sm:text-sm font-semibold text-white">
                      {currentMoment.title}
                    </p>
                    <p className="text-[11px] sm:text-xs text-neutral-300 mt-1 leading-snug">
                      {currentMoment.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5">
                    {STORY_MOMENTS.map((item, idx) => (
                      <button
                        key={item.src}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`View moment ${idx + 1}: ${item.title}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === activeIndex ? "w-7 bg-white" : "w-2 bg-white/25 hover:bg-white/50"
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((i) => (i - 1 + STORY_MOMENTS.length) % STORY_MOMENTS.length)
                      }
                      aria-label="Previous moment"
                      className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
                    >
                      <ArrowLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveIndex((i) => (i + 1) % STORY_MOMENTS.length)}
                      aria-label="Next moment"
                      className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
                    >
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
