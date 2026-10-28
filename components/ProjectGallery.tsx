"use client";

import React from "react";
import Showcase6 from "./showcase-6";
import { projects } from "@/lib/data";

export default function ProjectGallery() {
  const items = projects.map((p, idx) => ({
    title: p.title,
    image: p.image || "/projects/nusa-quest.jpg",
    liveUrl: p.liveUrl,
    repoUrl: p.repoUrl,
    tilt: idx % 2 === 0 ? -2.5 : 2.5,
    lift: idx % 2 === 0 ? "lg:mt-1" : "lg:mt-3",
  }));

  return (
    <Showcase6
      id="projects"
      title={
        <>
          Featured Projects<span className="text-accent">.</span>
        </>
      }
      items={items}
    />
  );
}