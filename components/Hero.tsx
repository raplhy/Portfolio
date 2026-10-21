"use client";

import HeroVisual from "./HeroVisual";
import Landscape from "./landscape";
import MeshLettering from "./mesh-lettering";
import ThreeDLetterSwap from "./3d-letter-swap";

export default function Hero() {
  return (
    <section
      id="top"
      aria-label="Hero"
      className="relative h-[100dvh] min-h-[560px] w-full overflow-hidden bg-bg"
    >
      <Landscape
        speed={0.85}
        altitude={5.5}
        focal={1.2}
        pitch={-0.04}
        elevation={3.2}
        scale={0.15}
        detail={1}
        steps={72}
        samples={1}
        distance={42}
        fogStart={22}
        rampDistance={35}
        color="#3D040D"
        midColor="#080103"
        farColor="#C8102E"
        rimColor="#FF4D6D"
        rimPower={3.8}
        rimStrength={1.35}
        ringColor="#E21B3C"
        ringSpacing={0.5}
        ringSpeed={2.2}
        ringWidth={0.04}
        ringStrength={0.45}
        gain={1.05}
        grain={0.04}
        grainRate={24}
        vignette={0.25}
        backgroundColor="#030001"
        opacity={1}
        cursorInteraction={true}
        cursorSteer={0.45}
        adaptiveQuality={true}
        targetFps={60}
        dpr={1.5}
        className="h-full w-full"
      >
        <div className="relative h-full w-full mx-auto pointer-events-none">
          {/* Main layout: On mobile, stacked column with sun at top; on desktop, image strictly centered, name on left, and title on right */}
          <div className="relative flex flex-col items-center justify-start pt-14 sm:pt-16 md:pt-0 w-full h-full pointer-events-none">
            {/* Center: Celestial Sun profile photo (strictly centered in the hero section) */}
            <div className="pointer-events-auto shrink-0 flex items-center justify-center md:absolute md:left-1/2 md:-translate-x-1/2 md:top-14 lg:top-18 md:z-10">
              <HeroVisual />
            </div>

            {/* Left: 3-line silk Mesh Lettering headline (vertically aligned with the photo, centered between photo and left edge) */}
            <div className="pointer-events-auto mt-4 sm:mt-6 md:mt-0 w-full md:w-auto md:absolute md:left-0 md:right-[calc(50%+125px)] lg:right-[calc(50%+135px)] md:top-14 lg:top-18 md:h-[245px] lg:h-[260px] md:z-20 flex items-center justify-center">
              <div className="w-full max-w-[320px] sm:max-w-[350px] md:w-[340px] lg:w-[380px] xl:w-[410px] h-[140px] sm:h-[170px] md:h-full">
                <MeshLettering
                  text={"Muhammad\nAbhiraffa\nHamizan"}
                  colors={["#FFFFFF", "#FF4D6D"]}
                  fontSize={54}
                  fontWeight={800}
                  lineHeight={1.08}
                  letterSpacing={-0.02}
                  sheen={1.25}
                  gloss={0.7}
                  iridescence={0.6}
                  wind={1.1}
                  flow={1.0}
                  turbulence={0.5}
                  softness={0.65}
                  className="w-full h-full"
                />
              </div>
            </div>

            {/* Right: 2-line 3D Letter Swap "Backend Developer" (vertically aligned with the photo and left text, centered between photo and right edge) */}
            <div className="pointer-events-auto mt-3 sm:mt-4 md:mt-0 w-full md:w-auto md:absolute md:right-0 md:left-[calc(50%+125px)] lg:left-[calc(50%+135px)] md:top-14 lg:top-18 md:h-[245px] lg:h-[260px] md:z-20 flex items-center justify-center">
              <div className="w-full max-w-[320px] sm:max-w-[350px] md:w-[340px] lg:w-[380px] xl:w-[410px] h-auto md:h-full flex flex-col items-center justify-center text-center px-4">
                <ThreeDLetterSwap
                  staggerInterval={0.035}
                  staggerOrigin="first"
                  duration={0.65}
                  blur={true}
                  blurAmount={4}
                  autoLoop={true}
                  delay={1000}
                  loopDelay={1000}
                  className="text-center font-display leading-[1.12] tracking-tight cursor-pointer"
                  frontFaceClassName="text-2xl sm:text-3xl md:text-4xl lg:text-[42px] xl:text-[46px] font-extrabold text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)]"
                  backFaceClassName="text-2xl sm:text-3xl md:text-4xl lg:text-[42px] xl:text-[46px] font-extrabold text-[#FF4D6D] drop-shadow-[0_0_20px_rgba(255,77,109,0.85)]"
                >
                  {"Backend\nDeveloper"}
                </ThreeDLetterSwap>
              </div>
            </div>
          </div>
        </div>
      </Landscape>

      {/* Seamless bottom blend into the next section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-b from-transparent to-[var(--bg)]"
      />
    </section>
  );
}
