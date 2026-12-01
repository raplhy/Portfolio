"use client";

import { useEffect, useState } from "react";
import Particles from "./Particles";

export function EditorialBackground() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener("resize", checkViewport, { passive: true });
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none">
      <Particles
        particleCount={isMobile ? 55 : 110}
        particleSpread={12}
        speed={0.05}
        particleColors={["#f5f5f5", "#a3a3a3", "#525252"]}
        particleBaseSize={60}
        sizeRandomness={0.8}
        cameraDistance={22}
        shape="circle"
        glow={0.15}
        twinkle={0.2}
        opacity={0.5}
        depthOfField={0}
        connections={false}
        moveParticlesOnHover={true}
        hoverEffect="parallax"
        particleHoverFactor={0.35}
        clickBurst={false}
        intro={false}
        pixelRatio={1.5}
      />
    </div>
  );
}
