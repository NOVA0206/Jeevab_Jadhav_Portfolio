"use client";

/* StoryProgressManager + ChapterManager: turns scrolling into a position along the camera route */

import { useEffect, useState } from "react";
import { useMotionValue, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { SHOTS } from "./shots";

export interface StoryStore {
  /** continuous position along SHOTS, read every frame by the director (never React state) */
  shot: number;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function useStory(calm: boolean) {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  /** episode as a continuous number, used by the painted fallback when WebGL is unavailable */
  const journey = useMotionValue(0);
  const [active, setActive] = useState(0);
  const [store] = useState<StoryStore>(() => ({ shot: 0 }));
  const [memo] = useState(() => ({ anchors: [] as number[], width: 0 }));

  const update = (y: number) => {
    const a = memo.anchors;
    if (!a.length) return;
    let i = 0;
    while (i < a.length - 2 && y >= a[i + 1]) i++;
    const raw = clamp((y - a[i]) / Math.max(1, a[i + 1] - a[i]));
    // the camera lingers at each waypoint and travels in between
    store.shot = i + clamp((raw - 0.1) / 0.8);
    const nearest = Math.round(store.shot);
    setActive(SHOTS[nearest].episode);
    journey.set(SHOTS[i].episode + (SHOTS[i + 1].episode - SHOTS[i].episode) * clamp((raw - 0.1) / 0.8));
  };

  useMotionValueEvent(scrollY, "change", update);

  useEffect(() => {
    const measure = () => {
      const before = store.shot;
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      let previous = 0;
      memo.anchors = SHOTS.map((shot, index) => {
        const el = document.querySelector(`[data-shot="${shot.id}"]`);
        let y = previous + 1;
        if (el) {
          const r = el.getBoundingClientRect();
          // short blocks are centred on screen; tall ones are reached when their top arrives
          y = r.top + window.scrollY - Math.max(0, (window.innerHeight - r.height) / 2);
        }
        previous = index === 0 ? 0 : Math.max(previous + 1, Math.min(max, y));
        return previous;
      });
      if (memo.width && memo.width !== window.innerWidth) {
        // keep the visitor's place when a phone is rotated
        const i = Math.min(SHOTS.length - 1, Math.round(before));
        window.scrollTo({ top: memo.anchors[i], behavior: "instant" });
      }
      memo.width = window.innerWidth;
      update(window.scrollY);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calm]);

  return { store, journey, progress, active };
}
