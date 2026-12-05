"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PROFILE } from "@/data/portfolio";

/* Anime-opening style character introduction, shown once per browser session */
export function OpeningCard({ play }: { play: boolean }) {
  const [open, setOpen] = useState(false);

  const close = () => {
    sessionStorage.setItem("intro-seen", "1");
    setOpen(false);
  };

  useEffect(() => {
    // Wait until motion is allowed, and respect a system preference until the visitor opts in
    if (!play) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches && localStorage.getItem("motion") !== "on") return;
    if (sessionStorage.getItem("intro-seen")) return;
    const show = window.setTimeout(() => setOpen(true), 0);
    const hide = window.setTimeout(close, 2600);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [play]);

  return (
    <AnimatePresence>
      {open && (
        <motion.button
          type="button"
          onClick={close}
          aria-label="Skip introduction"
          className="opening"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.9, ease: [0.22, 0.8, 0.24, 1] }}
        >
          <motion.span initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.1, ease: [0.22, 0.8, 0.24, 1] }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/anime/hero-idle.webp" alt="" />
          </motion.span>
          <motion.span className="opening-name" initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35, duration: 0.9, ease: [0.22, 0.8, 0.24, 1] }}>
            {PROFILE.displayName}
          </motion.span>
          <motion.span className="opening-role" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8, duration: 0.7 }}>
            A new character has appeared
          </motion.span>
          <span className="opening-skip">Tap to skip</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
