"use client";

import { useMemo } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { IconType } from "react-icons";
import Reveal from "./Reveal";
import SpinShutter, { type SpinShutterItem } from "./SpinShutter";
import { rowOne } from "@/lib/skillsData";

const toDataUri = (svg: string) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

function buildLogo(Icon: IconType, color: string, label: string) {
  const icon = renderToStaticMarkup(<Icon size={140} color={color} />);

  return toDataUri(`
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="260"
      height="320"
      viewBox="0 0 260 320"
    >
      <defs>
        <linearGradient id="cardGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#141416" />
          <stop offset="100%" stop-color="#050506" />
        </linearGradient>
      </defs>

      <!-- Card Base -->
      <rect
        width="260"
        height="320"
        rx="32"
        fill="url(#cardGrad)"
        stroke="#27272a"
        stroke-width="2"
      />

      <!-- Subtle glow accent behind icon -->
      <circle
        cx="130"
        cy="125"
        r="75"
        fill="${color}"
        opacity="0.12"
      />

      <!-- Center Icon -->
      <g transform="translate(60, 55)">
        ${icon}
      </g>

      <!-- Label -->
      <text
        x="130"
        y="255"
        text-anchor="middle"
        fill="#f4f4f5"
        font-family="system-ui, -apple-system, sans-serif"
        font-size="20"
        font-weight="700"
        letter-spacing="1.5"
      >
        ${label.toUpperCase()}
      </text>
    </svg>
  `);
}

export default function Skills() {
  const items = useMemo<SpinShutterItem[]>(
    () =>
      rowOne.map((skill) => ({
        src: buildLogo(skill.icon, skill.color, skill.label),
        alt: skill.label,
        title: skill.label,
        href: skill.url,
      })),
    []
  );

  return (
    <section
      id="skills"
      className="relative border-t border-hairline overflow-hidden py-12 sm:py-16 lg:py-0 lg:h-screen lg:min-h-[580px] flex flex-col justify-center items-center"
    >
      <div className="max-w-content mx-auto px-4 sm:px-6 md:px-7 max-w-full w-full my-auto flex flex-col items-center">
        <Reveal delay={0.05} className="w-full">
          <div
            className="relative w-full max-w-full h-[420px] xs:h-[480px] md:h-[520px] lg:h-[580px] overflow-hidden flex items-center justify-center select-none"
            role="group"
            aria-label="Skills and technologies orbit"
          >
            <SpinShutter
              items={items}
              aspect={0.8125}
              size={0.4}
              radius={24}
              tilt={14}
              roll={-22}
              distance={3.4}
              scale={1.05}
              cluster={1}
              spread={0.65}
              speed={0.7}
              draggable={true}
              wheel={false}
              pauseOnHover={true}
              captions={false}
              backgroundColor="transparent"
              className="w-full h-full"
              onSelect={(item) => {
                if (item.href) {
                  window.open(item.href, "_blank", "noopener,noreferrer");
                }
              }}
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}