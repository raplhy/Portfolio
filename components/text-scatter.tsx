"use client";

import React, { ElementType } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

export interface TextScatterProps {
  text?: string;
  className?: string;
  as?: ElementType;
  velocity?: number;
  rotation?: number;
  scale?: number;
  returnAfter?: number;
  duration?: number;
  letterClassName?: string;
  children?: React.ReactNode;
}

export function TextScatter({
  text = "Bounce Back.",
  className = "",
  as: Component = "h1",
  velocity = 200,
  rotation = 90,
  scale = 1,
  returnAfter = 1,
  duration = 2,
  letterClassName = "",
  children,
}: TextScatterProps) {
  const handleScatter = (
    e: React.MouseEvent<HTMLSpanElement> | React.TouchEvent<HTMLSpanElement>
  ) => {
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let clientX = 0;
    let clientY = 0;

    if ("touches" in e) {
      if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else {
        clientX = centerX;
        clientY = centerY;
      }
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const angle = Math.atan2(centerY - clientY, centerX - clientX);
    const speed = velocity * (0.8 + 0.4 * Math.random());
    const targetX = Math.cos(angle) * speed;
    const targetY = Math.sin(angle) * speed;
    const targetRotation = (Math.random() - 0.5) * rotation * 2;

    gsap.to(target, {
      x: targetX,
      y: targetY,
      rotation: targetRotation,
      scale,
      duration,
      ease: "power4.out",
      overwrite: "auto",
      onComplete: () => {
        gsap.to(target, {
          x: 0,
          y: 0,
          rotation: 0,
          scale: 1,
          duration,
          delay: returnAfter,
          ease: "elastic.out(1, 0.3)",
          overwrite: "auto",
        });
      },
    });
  };

  const content = typeof children === "string" ? children : text;
  const characters = content.split("");

  return (
    <Component className={cn("text-scatter select-none", className)}>
      {characters.map((char, index) => (
        <span
          key={index}
          className={cn(
            "text-scatter__letter inline-block cursor-pointer select-none",
            letterClassName
          )}
          onMouseEnter={handleScatter}
          onTouchStart={handleScatter}
          style={{ willChange: "transform" }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </Component>
  );
}

export default TextScatter;
