"use client";

import { useEffect } from "react";
import ScrollMask from "@/components/scroll-mask";
import FourZeroFour3 from "@/components/404-3";

export default function AboutPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="w-full bg-transparent text-white min-h-screen">
      <ScrollMask
        variant="iris"
        introTitle="Scroll to Explore"
        introSubtitle="About Muhammad Abhiraffa Hamizan"
        background="transparent"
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
    </div>
  );
}
