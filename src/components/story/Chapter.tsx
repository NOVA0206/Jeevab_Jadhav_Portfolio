"use client";

import { motion } from "framer-motion";
import { type ReactNode } from "react";
import { EASE, EPISODES, TIME, episodeNumber } from "./motion";

/** Content rises into place when it enters the screen and settles back out when scrolling away */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 36 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.15 }} transition={{ duration: TIME.reveal, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}

/** One moment of a chapter, tied to the camera waypoint named by `shot` */
export function Beat({ shot, children, className = "at-left" }: { shot: string; children: ReactNode; className?: string }) {
  return (
    <div className={`beat ${className}`} data-shot={shot}>
      <Reveal className="beat-body">{children}</Reveal>
    </div>
  );
}

export function Chapter({ index, shot, line, extra, foot, layout = "compose-center", children }: { index: number; shot: string; line: string; /** stays with the heading */ extra?: ReactNode; /** sits at the bottom of the screen */ foot?: ReactNode; layout?: string; children: ReactNode }) {
  const episode = EPISODES[index];
  return (
    <section id={episode.id} className={`chapter chapter-${episode.id}`} aria-labelledby={`${episode.id}-title`}>
      <div className={`intro ${layout}`} data-shot={shot}>
        <span className="kanji" aria-hidden="true">第{["一", "二", "三", "四", "五", "六", "七"][index]}話</span>
        <Reveal className="intro-body">
          <div className="lede">
            <p className="eyebrow">Episode {episodeNumber(index)}</p>
            <h2 id={`${episode.id}-title`}>{episode.title}</h2>
            <p className="narration">&ldquo;{line}&rdquo;</p>
            {extra}
          </div>
          {foot}
        </Reveal>
      </div>
      {children}
    </section>
  );
}
