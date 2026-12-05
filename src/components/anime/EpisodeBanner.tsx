"use client";

import { motion } from "framer-motion";

const NARRATION: Record<number, string> = {
  2: "Our hero's path begins with computer science.",
  3: "A new arc: messy deal workflows meet product thinking and AI.",
  4: "From problems to products. These were forged along the way.",
  5: "Strategy, intelligence, execution and growth, working as one.",
  6: "Thinker. Translator. Builder. Owner.",
  7: "The next chapter is still unwritten.",
};

/* A full-screen cinematic shot: the 3D set is revealed while the title and narration play */
export function EpisodeBanner({ number, title }: { number: number; title: string }) {
  const words = (NARRATION[number] ?? "").split(" ");
  return (
    <div className="interlude" data-set={number - 1}>
      <div className="shot">
        <div className="episode">
          <div className="episode-lines" />
          <motion.div
            initial={{ x: number % 2 ? -500 : 500, skewX: 30, opacity: 0 }}
            whileInView={{ x: 0, skewX: 0, opacity: 1 }}
            viewport={{ amount: 0.6 }}
            transition={{ type: "spring", stiffness: 110, damping: 14 }}
            className="relative flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 text-center"
          >
            <span className="episode-kanji">第{number}話</span>
            <h2 className="episode-title">
              Episode {number}: {title}
            </h2>
          </motion.div>
        </div>
        <p className="narration">
          {words.map((word, i) => (
            <motion.span
              key={i}
              className="mr-[0.3em] inline-block"
              initial={{ y: 26, opacity: 0, rotate: 8 }}
              whileInView={{ y: 0, opacity: 1, rotate: 0 }}
              viewport={{ amount: 0.5 }}
              transition={{ delay: 0.25 + i * 0.07, type: "spring", stiffness: 220, damping: 14 }}
            >
              {word}
            </motion.span>
          ))}
        </p>
      </div>
    </div>
  );
}
