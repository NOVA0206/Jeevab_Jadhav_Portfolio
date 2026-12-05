/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { EPISODES } from "./motion";

/** Horizontal focal point of each painting, so its subject stays in frame on portrait screens */
const FOCUS = ["50%", "64%", "56%", "72%", "56%", "50%", "56%"];

function Painting({ index, journey, calm }: { index: number; journey: MotionValue<number>; calm: boolean }) {
  // Each painting fades in over the one before it, then the "camera" keeps drifting forward
  const opacity = useTransform(journey, (j) => (index === 0 ? 1 : Math.min(1, Math.max(0, j - (index - 1)))));
  const visibility = useTransform(journey, (j) => (j > index - 1 && j < index + 1 ? "visible" : "hidden"));
  const scale = useTransform(journey, (j) => (calm ? 1 : 1.12 - 0.07 * Math.min(1, Math.max(-1, j - index))));
  const y = useTransform(journey, (j) => (calm ? "0%" : `${Math.min(1, Math.max(-1, index - j)) * 3}%`));
  return (
    <motion.img
      className="painting"
      src={`/anime/scene-${index + 1}.webp`}
      alt=""
      decoding="async"
      style={{ opacity, visibility, scale, y, objectPosition: `${FOCUS[index]} 50%` }}
    />
  );
}

export function Backdrop({ journey, calm }: { journey: MotionValue<number>; calm: boolean }) {
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 40, damping: 20 });
  const y = useSpring(py, { stiffness: 40, damping: 20 });

  // Gentle pointer parallax on devices with a mouse
  useEffect(() => {
    if (calm || !window.matchMedia("(pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      px.set((e.clientX / window.innerWidth - 0.5) * -16);
      py.set((e.clientY / window.innerHeight - 0.5) * -10);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [calm, px, py]);

  return (
    <div className="backdrop" aria-hidden="true">
      <motion.div className="paintings" style={{ x, y }}>
        {EPISODES.map((episode, index) => (
          <Painting key={episode.id} index={index} journey={journey} calm={calm} />
        ))}
      </motion.div>
      <div className="scrim" />
      <div className="petals">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 67 + 9) % 100}%`, animationDelay: `-${(i * 2.9) % 22}s`, animationDuration: `${18 + (i % 4) * 4}s` }} />
        ))}
      </div>
    </div>
  );
}
