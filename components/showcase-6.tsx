"use client";

import React from "react";
import { motion, type Variants } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Showcase6Item {
  title?: string;
  image?: string;
  liveUrl?: string | null;
  repoUrl?: string | null;
  tilt?: number;
  lift?: string;
}

export interface Showcase6Props {
  id?: string;
  className?: string;
  title?: React.ReactNode;
  items?: Showcase6Item[];
}

const DEFAULT_ITEMS: Showcase6Item[] = [
  {
    title: "Nusa Quest",
    image: "/projects/nusa-quest.jpg",
    liveUrl: "https://nusaquest.pages.dev/",
    repoUrl: "https://github.com/biebpp/NusaQuest",
    tilt: -2.5,
    lift: "lg:mt-0",
  },
];

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 32, rotate: 0 },
  visible: (tilt: number) => ({
    opacity: 1,
    y: 0,
    rotate: tilt,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

export function Showcase6({
  id = "projects",
  className,
  title,
  items = DEFAULT_ITEMS,
}: Showcase6Props) {
  return (
    <section
      id={id}
      className={cn(
        "relative w-full border-t border-hairline overflow-hidden py-12 sm:py-16 lg:py-0 lg:h-screen lg:min-h-[600px] lg:max-h-[860px] flex flex-col justify-center bg-black",
        className
      )}
    >
      <div className="max-w-content mx-auto px-4 sm:px-6 md:px-7 max-w-full w-full my-auto flex flex-col items-center justify-center">
        {/* Center-aligned Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full text-center mb-6 sm:mb-8 lg:mb-10"
        >
          <h2 className="font-display font-semibold text-2xl sm:text-3xl lg:text-4xl tracking-tight text-ink">
            {title || (
              <>
                Featured Projects<span className="text-accent">.</span>
              </>
            )}
          </h2>
        </motion.div>

        {/* Tilted Polaroid Scrapbook Card(s) */}
        <div
          className={cn(
            "w-full flex items-center justify-center",
            items.length > 1 ? "gap-8 sm:gap-10 lg:gap-12 flex-wrap" : ""
          )}
        >
          {items.map((item, idx) => (
            <motion.div
              key={item.title || idx}
              custom={item.tilt ?? (idx % 2 === 0 ? -2.5 : 2.5)}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              whileHover={{ rotate: 0, y: -6, scale: 1.02 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "group relative block w-full max-w-[280px] xs:max-w-[300px] sm:max-w-[320px] lg:max-w-[330px]",
                item.lift || ""
              )}
            >
              <div className="rounded-2xl bg-neutral-900 border border-neutral-800 p-3 sm:p-3.5 shadow-[0_16px_36px_-16px_rgba(0,0,0,0.6)] group-hover:shadow-[0_24px_50px_-20px_rgba(200,16,46,0.35)] group-hover:border-accent/40 transition-all duration-300">
                {/* Polaroid Photo Frame */}
                <a
                  href={item.liveUrl || "#"}
                  target={item.liveUrl ? "_blank" : undefined}
                  rel={item.liveUrl ? "noopener noreferrer" : undefined}
                  className="block relative aspect-square overflow-hidden rounded-lg bg-neutral-800 group/img cursor-pointer"
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.title || "Project preview"}
                      loading="lazy"
                      draggable={false}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover/img:scale-[1.04]"
                    />
                  )}
                </a>

                {/* Website & Repository Buttons styled like Contact section */}
                <div className="flex items-center justify-between pt-3.5 pb-1 px-1.5 text-xs sm:text-sm">
                  {item.liveUrl ? (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-muted hover:text-accent transition-colors group/link cursor-pointer"
                    >
                      <span>Website</span>
                      <ArrowUpRight
                        size={13}
                        className="opacity-70 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:opacity-100"
                      />
                    </a>
                  ) : (
                    <div />
                  )}

                  {item.repoUrl ? (
                    <a
                      href={item.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-muted hover:text-accent transition-colors group/link cursor-pointer"
                    >
                      <span>Repository</span>
                      <ArrowUpRight
                        size={13}
                        className="opacity-70 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:opacity-100"
                      />
                    </a>
                  ) : null}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Showcase6;
