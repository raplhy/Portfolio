"use client";

import { useEffect } from "react";
import ScrollMask from "@/components/scroll-mask";
import FourZeroFour3 from "@/components/404-3";
import GyroscopeCursor from "@/components/gyroscope-cursor";

export default function AboutPage() {
  useEffect(() => {
    // Reset window scroll to top when opening the page
    window.scrollTo(0, 0);
  }, []);

  return (
    <GyroscopeCursor
      color="#C8102E"
      outlineColor="#FFFFFF"
      size={24}
      outlineWidth={2.5}
      shadow={0.6}
      turn={1}
      turnSpeed={1.2}
      overshoot={0.4}
      stretch={0.4}
      settle={0.45}
      restAngle={-45}
      className="w-full bg-black text-white min-h-screen"
    >
      <style dangerouslySetInnerHTML={{ __html: `body { padding-bottom: 0 !important; }` }} />
      <ScrollMask
        variant="iris"
        introTitle="Scroll to Explore"
        introSubtitle="About Muhammad Abhiraffa Hamizan"
        scrollLength={1.3}
        settle={0.72}
        smooth={0.12}
        feather={16}
        zoom={1.08}
        radius={16}
        overlay={0.45}
        revealContent={true}
      >
        <FourZeroFour3 className="bg-transparent min-h-0 py-2 sm:py-6" />
      </ScrollMask>
    </GyroscopeCursor>
  );
}
