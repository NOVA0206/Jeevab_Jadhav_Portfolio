"use client";

/* StoryProgressManager + ChapterManager: turns scrolling into a position along the camera route */

import { useEffect, useState } from "react";
import { useMotionValue, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import type Lenis from "lenis";
import { SHOTS } from "./shots";
import { spline } from "./spline";

export interface StoryStore {
  /** position along SHOTS for a scroll offset; read by the director every frame (never React state) */
  at: (scrollY: number) => number;
  /** the smooth-scroll instance, advanced by the director so scroll and camera share one frame */
  lenis: Lenis | null;
}

export function useStory(calm: boolean) {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  /** episode as a continuous number, used by the painted fallback when WebGL is unavailable */
  const journey = useMotionValue(0);
  const [active, setActive] = useState(0);
  const [store] = useState<StoryStore>(() => ({ at: () => 0, lenis: null }));
  const [memo] = useState(() => ({ anchors: [] as number[], width: 0 }));

  const update = (y: number) => {
    const shot = store.at(y);
    const i = Math.min(SHOTS.length - 2, Math.floor(shot));
    setActive(SHOTS[Math.round(shot)].episode);
    journey.set(SHOTS[i].episode + (SHOTS[i + 1].episode - SHOTS[i].episode) * (shot - i));
  };

  useMotionValueEvent(scrollY, "change", update);

  useEffect(() => {
    const measure = () => {
      const before = Math.round(store.at(window.scrollY));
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
      const curve = spline(memo.anchors, SHOTS.map((_, i) => i));
      store.at = (y) => {
        const s = Math.min(SHOTS.length - 1, Math.max(0, curve(y)));
        const i = Math.floor(s), t = s - i;
        // eases off beside each waypoint, but never comes to a stop while the visitor is scrolling
        return i + t + (t * t * (3 - 2 * t) - t) * 0.35;
      };
      if (memo.width && memo.width !== window.innerWidth) {
        // keep the visitor's place when a phone is rotated
        window.scrollTo({ top: memo.anchors[before], behavior: "instant" });
      }
      memo.width = window.innerWidth;
      update(window.scrollY);
    };
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    measure();
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calm]);

  return { store, journey, progress, active };
}
