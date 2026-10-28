'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import PassageGallery, { PassageGalleryItem } from '@/components/passage-gallery';

const GALLERY_ITEMS: PassageGalleryItem[] = [
  {
    src: '/passage/passage-1.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Backend Architecture & Leadership',
    title: 'Backend Architecture',
    subtitle: 'Constructing high-throughput APIs & resilient server backbones.',
  },
  {
    src: '/passage/passage-4.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Strategic Chess Mindset',
    title: 'Strategic Chess Mindset',
    subtitle: 'Tournament-tested discipline, calculating soundest moves under pressure.',
  },
  {
    src: '/passage/passage-2.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Cognitive & Multi-Modal AI',
    title: 'Cognitive & Multi-Modal AI',
    subtitle: 'Integrating generative LLMs, speech synthesis & adaptive intelligence.',
  },
  {
    src: '/passage/passage-3.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Vibe Coding & Fluid Shipping',
    title: 'Vibe Coding & Fluid Shipping',
    subtitle: 'Fast-paced iteration, flow-state craftsmanship & aesthetic precision.',
  },
  {
    src: '/passage/passage-5.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Modern WebGL & System Design',
    title: 'Modern WebGL & Interactive 3D',
    subtitle: 'GPU-accelerated shaders, dynamic perspective cameras & tactile motion.',
  },
  {
    src: '/passage/passage-6.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Playful Curiosity & Creative Flow',
    title: 'Playful Curiosity',
    subtitle: 'Embracing creative exploration and bold experimentations in tech.',
  },
  {
    src: '/passage/passage-7.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Critical Thinking & Deep Inquiry',
    title: 'Critical Inquiry',
    subtitle: 'Questioning conventions and analyzing edge-case architecture.',
  },
  {
    src: '/passage/passage-8.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Eureka Moments & Spark of Innovation',
    title: 'Spark of Innovation',
    subtitle: 'The thrill of discovery when complex system challenges click into place.',
  },
  {
    src: '/passage/passage-9.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Confident Execution & Delivery',
    title: 'Confident Execution',
    subtitle: 'Turning challenging engineering problems into delivered production realities.',
  },
  {
    src: '/passage/passage-10.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Reflection & Continuous Growth',
    title: 'Mindful Growth',
    subtitle: 'Grounded focus, thoughtful engineering & continuous self-evolution.',
  },
  {
    src: '/passage/passage-11.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Chess Juara 3 Certificate & Trophy',
    title: 'Tournament Achievement',
    subtitle: 'Official certificate & trophy honors in competitive chess leagues.',
  },
  {
    src: '/passage/passage-12.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Juara 3 Liga Catur Junior Kota Batu',
    title: 'Junior Chess Champion',
    subtitle: 'Juara 3 Liga Catur Junior 2 Kota Batu — proof of tactical persistence.',
  },
  {
    src: '/passage/passage-13.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Celebrating Victory & Hard Work',
    title: 'Victory & Grit',
    subtitle: 'Celebrating the hard-earned milestones from hours of chess preparation.',
  },
  {
    src: '/passage/passage-14.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Authentic Student Life',
    title: 'Relaxed & Authentic',
    subtitle: 'Grounded mindset, genuine interactions & clarity of thought.',
  },
  {
    src: '/passage/passage-15.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Discipline & Daily Fuel',
    title: 'Discipline & Balance',
    subtitle: 'Staying fueled, energized and prepared for demanding engineering sprints.',
  },
  {
    src: '/passage/passage-16.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Community & Faith at Masjid ASA',
    title: 'Community & Faith',
    subtitle: 'Ramadhan Masjid ASA — values, service & cultural connection.',
  },
  {
    src: '/passage/passage-17.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Warmth & Good Humor',
    title: 'Warmth & Good Humor',
    subtitle: 'Keeping the spirit lighthearted through long hours of learning.',
  },
  {
    src: '/passage/passage-18.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Heritage & Poise',
    title: 'Heritage & Poise',
    subtitle: 'Carrying timeless values of respect, patience and humility.',
  },
  {
    src: '/passage/passage-19.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Nature & Serenity',
    title: 'Nature & Serenity',
    subtitle: 'Recharging amidst natural greenery to foster fresh perspectives.',
  },
  {
    src: '/passage/passage-20.jpg',
    alt: 'Muhammad Abhiraffa Hamizan - Open Arms & Community Service',
    title: 'Open Arms & Service',
    subtitle: 'Volunteering with energy, warmth and readiness to help others.',
  },
];

export default function About() {
  const [isNavigating, setIsNavigating] = React.useState(false);

  return (
    <section
      id="about"
      className="relative w-full overflow-hidden bg-black lg:h-screen lg:min-h-[580px] flex items-center justify-center"
    >
      {/* 3D Visual Tunnel Background */}
      <div className="relative w-full h-[460px] xs:h-[500px] sm:h-[560px] lg:h-full overflow-hidden">
        <PassageGallery
          items={GALLERY_ITEMS}
          colors={['#C8102E', '#FF4D6D']}
          backgroundColor="#000000"
          lanes={5}
          gap={0.1}
          radius={0.06}
          photoFill={0.38}
          accentFill={0}
          lineOpacity={0.16}
          fog={1.05}
          speed={0.4}
          boost={1}
          fov={72}
          hover={0.8}
          focusOnClick={true}
          captions={false}
          wheel={false}
          dragScroll={false}
          interactive={true}
          className="w-full h-full"
        />

        {/* Floating Centered Content Over the 3D Tunnel - Ultra-minimal to keep photos unobstructed */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center px-4 sm:px-6 z-20">
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex flex-col items-center text-center bg-transparent"
          >
            {/* Section Heading */}
            <h2 className="font-display font-bold text-3xl xs:text-4xl sm:text-5xl lg:text-[3.25rem] tracking-tight text-white mb-4 sm:mb-5 drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
              About Me
            </h2>

            {/* Dedicated Page Button (for testing 404 error page) */}
            <Link
              href="/about"
              prefetch={true}
              onClick={() => setIsNavigating(true)}
              className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-accent text-white text-xs sm:text-sm font-semibold tracking-wide shadow-xl shadow-accent/30 hover:bg-accent/90 transition-all duration-300 hover:scale-[1.04] active:scale-[0.98] min-h-[44px] touch-manipulation cursor-pointer"
            >
              <span>Discover more about me</span>
              {isNavigating ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              )}
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}