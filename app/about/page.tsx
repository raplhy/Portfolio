import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Server, Brain, Trophy, Code2, MapPin, GraduationCap, Sparkles } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import About14, { About14Item } from '@/components/about-14';
import { profile, highlights, journey } from '@/lib/data';

export const metadata: Metadata = {
  title: `About Me — ${profile.name}`,
  description:
    'Comprehensive background, engineering philosophy, competitive chess mindset, and AI projects of Muhammad Abhiraffa Hamizan.',
};

const STUDIO_PRINTS: About14Item[] = [
  {
    src: '/passage/passage-1.jpg',
    alt: 'Software Engineering Core',
    title: 'Backend Engineering',
    subtitle: 'SMKS PGRI 3 Malang',
  },
  {
    src: '/passage/passage-4.jpg',
    alt: 'Competitive Chess Player',
    title: 'Chess Competitor',
    subtitle: 'Tournament Play Since 2018',
  },
  {
    src: '/passage/passage-12.jpg',
    alt: 'Liga Catur Junior Kota Batu Trophy',
    title: 'Tournament Achievement',
    subtitle: 'Juara 3 Liga Catur Junior 2',
  },
  {
    src: '/passage/passage-2.jpg',
    alt: 'Multi-Modal AI Platform',
    title: 'Nusa Quest AI',
    subtitle: 'LLM & Speech Pronunciation',
  },
  {
    src: '/passage/passage-3.jpg',
    alt: 'Vibe Coding Artisan',
    title: 'Vibe Coding',
    subtitle: 'Flow-State Iteration',
  },
  {
    src: '/passage/passage-5.jpg',
    alt: 'Interactive Realtime UX',
    title: '3D Web Experiences',
    subtitle: 'Shaders & WebGL Canvas',
  },
  {
    src: '/passage/passage-16.jpg',
    alt: 'Values and Community Service',
    title: 'Community & Faith',
    subtitle: 'Ramadhan Masjid ASA',
  },
  {
    src: '/passage/passage-20.jpg',
    alt: 'Future Vision',
    title: 'Cognitive Computing',
    subtitle: 'Intelligent Autonomous Systems',
  },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />

      <main id="main" className="min-h-screen bg-bg text-ink selection:bg-accent/20 selection:text-accent">
        {/* Top Breadcrumb */}
        <div className="max-w-content mx-auto px-4 sm:px-6 md:px-7 pt-24 sm:pt-28">
          <Link
            href="/#about"
            className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors py-2 touch-manipulation group"
          >
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
            <span>Back to overview</span>
          </Link>
        </div>

        {/* Hero Section */}
        <section className="py-8 sm:py-14 md:py-18 overflow-hidden">
          <div className="max-w-content mx-auto px-4 sm:px-6 md:px-7">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-hairline bg-bg-raised text-accent font-mono text-xs mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
                <span>ABOUT MUHAMMAD ABHIRAFFA HAMIZAN</span>
              </div>

              <h1 className="font-display font-bold text-3xl sm:text-5xl md:text-6xl tracking-tight text-ink leading-[1.1] mb-6">
                Engineering Resilient Systems, Guided by Strategic Depth<span className="text-accent">.</span>
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-muted font-mono mb-8">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={15} className="text-accent" />
                  {profile.location}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap size={15} className="text-accent" />
                  SMKS PGRI 3 Malang
                </span>
              </div>

              <p className="text-base sm:text-lg md:text-xl text-muted leading-relaxed font-normal">
                I live at the crossroads where foundational architecture meets emerging intelligence. As an IT student and backend developer, my craft focuses on engineering reliable, efficient server backbones while infusing systems with real cognitive power through machine learning and strategic reasoning.
              </p>
            </div>
          </div>
        </section>

        {/* Deep Dive Narrative Section */}
        <section className="py-12 sm:py-16 border-t border-hairline bg-bg-raised/40">
          <div className="max-w-content mx-auto px-4 sm:px-6 md:px-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
              <div className="lg:col-span-4">
                <h2 className="font-display font-semibold text-2xl sm:text-3xl text-ink tracking-tight sticky top-24">
                  The Story &amp; Philosophy<span className="text-accent">.</span>
                </h2>
              </div>

              <div className="lg:col-span-8 space-y-6 sm:space-y-8 text-base sm:text-lg text-muted leading-relaxed">
                <div>
                  <h3 className="font-semibold text-xl text-ink mb-2 flex items-center gap-2">
                    <Server size={20} className="text-accent" />
                    Foundational Backend Architecture
                  </h3>
                  <p>
                    I&apos;m a Software Engineering student at SMKS PGRI 3 Malang with a strong focus on backend development. I enjoy learning how complex systems operate behind the scenes—from architecting clean REST APIs and designing optimized database schemas to structuring server-side validation and high-concurrency request routing.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-xl text-ink mb-2 flex items-center gap-2">
                    <Trophy size={20} className="text-accent" />
                    The Chess Strategy Discipline
                  </h3>
                  <p>
                    Beyond technology, I am a competitive chess player with years of tournament experience since 2018. Competitive chess has drilled deep analytical thinking, deliberate calculation, patience, and the ability to solve intricate problems under time pressure directly into my mindset. Whether analyzing a 40-move endgame or diagnosing a subtle concurrency bug, my method remains unchanged: dissect the position, evaluate candidate moves, and commit to the soundest solution.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-xl text-ink mb-2 flex items-center gap-2">
                    <Brain size={20} className="text-accent" />
                    Cognitive &amp; Multi-Modal AI
                  </h3>
                  <p>
                    Expanding into machine learning and AI engineering, my mission is to give systems not just stability, but true cognitive power. A prime example is <strong className="text-ink">NusaQuest</strong>, an RPG educational platform that employs multi-modal AI to teach the Javanese language and etiquette through interactive quests, speech pronunciation testing, and real-time adaptive LLM quizzes powered by Cloudflare KV and Groq.
                  </p>
                </div>

                <div>
                  <h3 className="font-semibold text-xl text-ink mb-2 flex items-center gap-2">
                    <Code2 size={20} className="text-accent" />
                    Vibe Coding &amp; Rapid Flow
                  </h3>
                  <p>
                    Paired with a deep appreciation for vibe coding, I embrace fast-paced iteration and effortless flow to ship creative, intelligent applications that make an impact. I believe modern software should not only be architecturally resilient under the hood, but also visually captivating and delightful to experience.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Studio Prints (About14 Component) */}
        <section className="py-12 sm:py-20 border-t border-hairline overflow-hidden bg-black">
          <div className="max-w-content mx-auto px-4 sm:px-6 md:px-7 mb-8 text-center max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-hairline bg-neutral-900 text-accent font-mono text-xs mb-3">
              <Sparkles size={13} />
              <span>INTERACTIVE DARKROOM STUDIO</span>
            </div>
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-white tracking-tight">
              Milestone Prints Stream
            </h2>
            <p className="text-sm sm:text-base text-neutral-400 mt-2">
              Click any photographic print to open and develop it from monochrome tones into full-spectrum color. Press Space to pause the stream, or drag to pan.
            </p>
          </div>

          <div className="w-full">
            <About14
              items={STUDIO_PRINTS}
              title="Portraits & Milestones, Developed By Craft."
              subtitle="TOUCH PRINTS TO DEVELOP"
              description="Click any print to develop it in real-time. Drag or swipe across the stream to glide through the prints."
              ctaText="Back to Top"
              className="h-[46rem] lg:h-[52rem] border-none"
            />
          </div>
        </section>

        {/* Core Highlights Grid */}
        <section className="py-14 sm:py-20 border-t border-hairline bg-bg">
          <div className="max-w-content mx-auto px-4 sm:px-6 md:px-7">
            <div className="mb-10">
              <h2 className="font-display font-semibold text-2xl sm:text-3xl text-ink tracking-tight">
                Core Highlights<span className="text-accent">.</span>
              </h2>
              <p className="text-muted text-sm sm:text-base mt-1">
                Key principles that define my approach to software and problem-solving.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              {highlights.map((h, idx) => (
                <div
                  key={idx}
                  className="p-6 sm:p-7 rounded-2xl border border-hairline bg-bg-raised/70 hover:border-accent/40 transition-colors"
                >
                  <div className="font-mono text-xs text-accent mb-2">0{idx + 1} {'//'} HIGHLIGHT</div>
                  <h3 className="font-semibold text-lg sm:text-xl text-ink mb-2">{h.title}</h3>
                  <p className="text-sm sm:text-base text-muted leading-relaxed">{h.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Education & Journey Timeline */}
        <section className="py-14 sm:py-20 border-t border-hairline bg-bg-raised/30">
          <div className="max-w-content mx-auto px-4 sm:px-6 md:px-7">
            <div className="mb-10">
              <h2 className="font-display font-semibold text-2xl sm:text-3xl text-ink tracking-tight">
                Education &amp; Milestones<span className="text-accent">.</span>
              </h2>
              <p className="text-muted text-sm sm:text-base mt-1">
                The academic and competitive path that shaped my technical journey.
              </p>
            </div>

            <div className="space-y-6">
              {journey.map((item, idx) => (
                <div
                  key={idx}
                  className="p-6 sm:p-8 rounded-2xl border border-hairline bg-bg-raised/80 flex flex-col md:flex-row md:items-start justify-between gap-4 md:gap-8 hover:border-accent/30 transition-colors"
                >
                  <div className="md:w-1/3">
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-mono border border-hairline bg-bg text-accent mb-2">
                      {item.when}
                    </span>
                    <h3 className="font-semibold text-xl text-ink">{item.title}</h3>
                    <p className="text-sm font-mono text-muted">{item.org}</p>
                  </div>
                  <div className="md:w-2/3">
                    <p className="text-base text-muted leading-relaxed">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Connect Banner */}
        <section className="py-14 sm:py-20 border-t border-hairline bg-bg text-center">
          <div className="max-w-content mx-auto px-4 sm:px-6 md:px-7 max-w-2xl">
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-ink tracking-tight mb-4">
              Let&apos;s Build Something Meaningful<span className="text-accent">.</span>
            </h2>
            <p className="text-base text-muted mb-8 leading-relaxed">
              Whether you have an interesting project, a technical question, or an opportunity in backend development and AI engineering, I&apos;d love to connect.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/#contact"
                className="px-7 py-3 rounded-full bg-accent text-white text-sm font-medium shadow-lg shadow-accent/25 hover:bg-accent/90 transition-all hover:scale-105 active:scale-95"
              >
                Send a Message
              </Link>
              <Link
                href="/"
                className="px-7 py-3 rounded-full border border-hairline bg-bg-raised text-ink hover:text-accent text-sm font-medium transition-colors"
              >
                Return to Home
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
