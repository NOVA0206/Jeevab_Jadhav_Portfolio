/* eslint-disable @next/next/no-img-element */
"use client";

import { AnimatePresence, motion } from "framer-motion";
import { EASE, TIME, type Pose } from "./motion";

/** The single character who travels with the visitor on wide and landscape screens */
export function Companion({ pose, chapter }: { pose: Pose; chapter: number }) {
  return (
    <motion.div
      className="companion"
      aria-hidden="true"
      animate={{ scale: chapter === 6 ? 0.86 : 1, x: chapter === 6 ? "6%" : "0%" }}
      transition={{ duration: TIME.chapter, ease: EASE }}
    >
      <div className="companion-idle">
        <AnimatePresence initial={false}>
          <motion.img
            key={pose}
            src={`/anime/hero-${pose}.webp`}
            alt=""
            initial={{ opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0, transition: { duration: TIME.chapter, ease: EASE, delay: 0.12 } }}
            exit={{ opacity: 0, x: -18, transition: { duration: TIME.ui, ease: EASE } }}
          />
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
