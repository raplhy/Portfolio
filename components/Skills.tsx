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
      <g transform="translate(60, 55)">
        ${icon}
      </g>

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
      className="relative bg-transparent overflow-hidden py-12 sm:py-16 lg:py-0 lg:h-screen lg:min-h-[580px] flex flex-col justify-center items-center"
    >
      <div className="relative z-10 max-w-content mx-auto px-4 sm:px-6 md:px-7 max-w-full w-full my-auto flex flex-col items-center">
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
              radius={0}
              shadow={0}
              tilt={14}
              roll={-22}
              distance={3.4}
              scale={1.05}
              cluster={1}
              spread={0.65}
              speed={0.9}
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

      {/* Seamless fade from shared starfield into lower dark sections */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-20 bg-gradient-to-b from-transparent to-[var(--bg)]"
      />
    </section>
  );
}