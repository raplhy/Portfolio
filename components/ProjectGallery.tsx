"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SectionHeading from "./SectionHeading";
import Reveal from "./Reveal";
import CircularGallery from "./CircularGallery";
import { projects } from "@/lib/data";

export default function ProjectGallery() {
  const galleryItems = projects
    .filter((project) => project.image)
    .map((project) => ({
      image: project.image as string,
      text: project.title,
    }));

  return (
    <section
      id="projects"
      className="relative border-t border-hairline overflow-hidden py-10 sm:py-14 lg:py-0 lg:h-screen lg:min-h-[600px] flex flex-col justify-center"
    >
      <div className="max-w-content mx-auto px-4 sm:px-6 md:px-7 max-w-full w-full my-auto flex flex-col justify-center">
        <Reveal>
          <SectionHeading title="Featured Projects" />
        </Reveal>

        <Reveal delay={0.08}>
          <div className="relative w-full max-w-full h-[320px] xs:h-[380px] sm:h-[430px] lg:h-[44vh] lg:max-h-[420px] mt-2 sm:mt-3 lg:mt-4 overflow-hidden rounded-2xl">
            <CircularGallery
              items={galleryItems}
              bend={1}
              textColor="#ffffff"
              borderRadius={0.05}
              scrollEase={0.05}
              font="bold 30px Figtree"
              scrollSpeed={2}
            />
          </div>
        </Reveal>

        <Reveal
          delay={0.16}
          className="flex flex-wrap justify-center gap-4 mt-5 sm:mt-7 lg:mt-6"
        >
          <Link
            href="/projects"
            className="inline-flex items-center justify-center gap-2 text-xs sm:text-[0.9rem] font-semibold hover:text-accent transition-colors min-h-[42px] px-5 py-2.5 rounded-full border border-hairline bg-bg-raised/40 hover:border-accent/40 touch-manipulation select-none"
          >
            Explore all projects
            <ArrowUpRight size={15} />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}