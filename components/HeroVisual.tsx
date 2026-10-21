"use client";

import React, { useRef } from "react";
import Image from "next/image";
import FrameBorder, { FrameBorderRef } from "./frame-border";

export default function HeroVisual() {
  const frameBorderRef = useRef<FrameBorderRef>(null);

  return (
    <div className="reveal relative flex items-center justify-center select-none pointer-events-auto">
      {/* Outer atmospheric solar bloom illuminating the sky & horizon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-16 sm:-inset-24 md:-inset-32 rounded-full blur-3xl opacity-80"
        style={{
          background:
            "radial-gradient(circle, rgba(226,27,60,0.55) 0%, rgba(200,16,46,0.3) 40%, rgba(78,5,15,0.12) 65%, transparent 78%)",
        }}
      />

      {/* Mid solar corona glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 sm:-inset-8 rounded-full blur-2xl opacity-85"
        style={{
          background:
            "radial-gradient(circle, rgba(255,77,109,0.65) 0%, rgba(200,16,46,0.45) 55%, transparent 75%)",
        }}
      />

      {/* Subtle horizontal solar horizon flare */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[180%] sm:w-[220%] h-[2px] bg-gradient-to-r from-transparent via-[#FF4D6D]/55 to-transparent blur-[1px]"
      />

      {/* Outer concentric solar corona ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 sm:-inset-4 rounded-full border border-[#FF4D6D]/20 shadow-[0_0_55px_rgba(200,16,46,0.45)]"
      />

      {/* Fixed circular Sun profile container with FrameBorder corona */}
      <div
        onClick={() => frameBorderRef.current?.pulse()}
        className="relative aspect-square shrink-0 w-[180px] h-[180px] sm:w-[210px] sm:h-[210px] md:w-[245px] md:h-[245px] lg:w-[260px] lg:h-[260px] rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(200,16,46,0.7),0_0_100px_rgba(226,27,60,0.4)] transition-transform duration-300 hover:scale-[1.03] cursor-pointer"
      >
        <div className="relative w-full h-full rounded-full overflow-hidden bg-[#1A0508]">
          <Image
            src="/projects/profile.jpg"
            alt="Muhammad Abhiraffa Hamizan"
            fill
            priority
            sizes="(max-width: 640px) 180px, (max-width: 1024px) 245px, 260px"
            className="object-cover object-center rounded-full"
          />
          {/* Inner solar rim luminescence */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_28px_rgba(255,77,109,0.5),inset_0_0_12px_rgba(200,16,46,0.65)]"
            style={{
              background:
                "radial-gradient(circle, transparent 60%, rgba(200,16,46,0.25) 86%, rgba(255,77,109,0.45) 100%)",
            }}
          />
        </div>

        <FrameBorder
          ref={frameBorderRef}
          colors={["#C8102E", "#FF4D6D"]}
          width="100%"
          height="100%"
          radius={999}
          lineWidth={2.5}
          inset={0}
          glow={0.85}
          glowWidth={26}
          noise={0.65}
          noiseScale={3.2}
          flowSpeed={1.2}
          pulseSpeed={1.2}
          idlePulses={4}
          idleSpeed={1.1}
          idleStrength={1.3}
          intensity={1.35}
          dpr={1.5}
          backgroundColor="transparent"
          className="pointer-events-none absolute inset-0 z-20 overflow-visible rounded-full aspect-square w-full h-full"
        />
      </div>
    </div>
  );
}