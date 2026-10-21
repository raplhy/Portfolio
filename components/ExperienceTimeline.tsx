"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Reveal from "./Reveal";
import JourneyCardSwap from "./JourneyCardSwap";
import { journey } from "@/lib/data";

export default function ExperienceTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 60%"],
  });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section
      id="journey"
      className="relative border-t border-hairline overflow-hidden py-10 sm:py-14 lg:py-0 lg:h-screen lg:min-h-[620px] flex flex-col justify-center"
    >
      <div className="max-w-content mx-auto px-4 sm:px-6 md:px-7 max-w-full w-full my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col space-y-4 lg:space-y-5">
            <Reveal>
              <div className="space-y-1.5 sm:space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-hairline bg-bg-raised text-accent font-mono text-[10px] sm:text-[11px] mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                  <span>MILESTONES &amp; BACKGROUND</span>
                </div>
                <h2 className="font-display font-semibold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-ink">
                  Journey<span className="text-accent">.</span>
                </h2>
                <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-[48ch]">
                  A roadmap of my education, backend engineering pursuits, and tournament milestones.
                </p>
              </div>
            </Reveal>

            <div ref={containerRef} className="relative flex flex-col space-y-4 sm:space-y-5 pt-1">
              <div
                aria-hidden="true"
                className="absolute left-[7px] top-2 bottom-2 w-px bg-hairline"
              />
              <motion.div
                aria-hidden="true"
                className="absolute left-[7px] top-2 w-px bg-accent origin-top"
                style={{ height: lineHeight }}
              />

              {journey.map((item, i) => (
                <Reveal key={i} delay={i * 0.08} className="relative pl-7 group">
                  <div className="absolute left-[3px] top-[6px] w-[9px] h-[9px] rounded-full bg-bg border-2 border-accent transition-transform duration-200 group-hover:scale-125 z-10" />

                  <span className="font-mono text-[10px] sm:text-[11px] text-muted block mb-0.5">
                    {item.when}
                  </span>
                  <h3 className="font-display font-semibold text-[0.95rem] sm:text-[1rem] text-ink leading-snug">
                    {item.title}
                  </h3>
                  <span className="text-accent text-[0.8rem] sm:text-[0.84rem] font-medium block mt-0.5">
                    {item.org}
                  </span>
                  <p className="text-muted text-[0.8rem] sm:text-[0.84rem] leading-relaxed mt-1 max-w-[45ch]">
                    {item.body}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col items-center justify-center pt-6 lg:pt-0 w-full">
            <Reveal delay={0.15} className="w-full">
              <JourneyCardSwap />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}