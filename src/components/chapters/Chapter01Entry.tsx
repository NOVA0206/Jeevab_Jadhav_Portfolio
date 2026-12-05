"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDownRight, FileText } from "lucide-react";
import { CAPABILITY_DIMENSIONS, PROFILE } from "@/data/portfolio";
import { HeroCharacter } from "@/components/anime/HeroCharacter";

export function Chapter01Entry({
  onExplore,
  reducedMotion,
}: {
  onExplore: () => void;
  reducedMotion: boolean;
}) {
  const enter = (x: number, delay = 0) => ({
    initial: reducedMotion ? false : ({ opacity: 0, x } as const),
    animate: { opacity: 1, x: 0 },
    transition: { type: "spring" as const, stiffness: 90, damping: 14, delay },
  });

  return (
    <section id="entry" className="relative flex min-h-screen items-center px-5 pb-20 pt-28 sm:px-10 lg:px-16">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <motion.div {...enter(-60)} className="lg:col-span-7">
          <p className="mb-4 inline-block -rotate-2 border-2 border-line bg-accent px-3 py-1 font-comic text-lg tracking-wider text-onaccent">
            Character Introduction
          </p>
          <h1 className="comic-name">{PROFILE.displayName}</h1>
          <p className="mt-4 font-mono-tech text-sm font-semibold uppercase tracking-[0.2em] text-accent">
            {PROFILE.shortTitle}
          </p>
          <blockquote className="speech speech-quote mt-7 max-w-xl">
            &ldquo;{PROFILE.heroQuote}&rdquo;
          </blockquote>
          <p className="mt-6 font-mono-tech text-xs uppercase tracking-[0.14em] text-muted sm:text-sm">
            {PROFILE.heroSupporting}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button type="button" onClick={onExplore} className="comic-button bg-accent text-onaccent">
              <span>Start Episode 2</span>
              <ArrowDownRight className="h-4 w-4" />
            </button>
            <Link href="/resume" className="comic-button bg-surface text-fg">
              <FileText className="h-4 w-4 text-accent" />
              <span>View Resume</span>
            </Link>
          </div>
        </motion.div>

        <motion.div {...enter(60, 0.15)} className="lg:col-span-5">
          <div className="character-card">
            <div className="character-stage">
              <span className="stage-burst" />
              <span className="anime-float relative block">
                <HeroCharacter pose="wave" className="mx-auto h-64 w-auto sm:h-72" />
              </span>
              <span className="sfx">ドン!</span>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t-[3px] border-line p-5 text-sm">
              <dt className="font-comic tracking-wider text-accent">Name</dt>
              <dd className="text-fg">{PROFILE.name}</dd>
              <dt className="font-comic tracking-wider text-accent">Class</dt>
              <dd className="text-fg">{PROFILE.shortTitle}</dd>
              <dt className="font-comic tracking-wider text-accent">Home base</dt>
              <dd className="text-fg">{PROFILE.location}</dd>
              <dt className="font-comic tracking-wider text-accent">Techniques</dt>
              <dd className="flex flex-wrap gap-1.5">
                {CAPABILITY_DIMENSIONS.map((d) => (
                  <span key={d.id} className="rounded-full border-2 border-fg/25 px-2.5 py-0.5 text-xs text-fg">
                    {d.title}
                  </span>
                ))}
              </dd>
            </dl>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
