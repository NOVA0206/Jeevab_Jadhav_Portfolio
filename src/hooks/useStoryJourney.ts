"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { CHAPTERS } from "@/data/portfolio";
import type { Journey } from "@/components/three/StoryWorld";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/* Maps the scroll position onto the story: which scene we are in and how far through it */
export function useStoryJourney(worldRef: RefObject<HTMLDivElement | null>) {
  const journeyRef = useRef<Journey>({ chapter: 0, local: 0.5 });
  const [progress, setProgress] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
      const scenes = CHAPTERS.map((chapter, i) => {
        const section = document.getElementById(chapter.id)?.getBoundingClientRect();
        const shot = document.querySelector(`[data-set="${i}"]`)?.getBoundingClientRect();
        const start = i === 0 || !shot ? 0 : Math.min(maxScroll, shot.top + y);
        const end = Math.max(start + 1, Math.min(maxScroll, (section?.bottom ?? 0) + y - vh));
        const reading = (section?.top ?? 0) + y - vh * 0.45;
        return { start, end, reading };
      });

      let chapter = 0;
      let local = 0;
      let index = 0;
      scenes.forEach((s, i) => {
        if (y >= s.start) {
          index = i;
          chapter = i;
          local = clamp((y - s.start) / (s.end - s.start));
          const next = scenes[i + 1];
          if (next && y > s.end) {
            chapter = i + clamp((y - s.end) / Math.max(1, next.start - s.end));
          }
        }
      });

      journeyRef.current = { chapter, local };
      // The 3D world is vivid during cinematic shots and steps back while text is being read
      if (worldRef.current) {
        const isReading = index > 0 && y > scenes[index].reading && y < scenes[index].end;
        worldRef.current.style.opacity = isReading ? (index === 6 ? "0.55" : "0.3") : "1";
      }
      const ratio = maxScroll > 0 ? clamp(y / maxScroll) : 0;
      document.documentElement.style.setProperty("--journey", ratio.toFixed(4));
      setActiveChapter(Math.round(chapter));
      setProgress(ratio);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [worldRef]);

  return { journeyRef, progress, activeChapter };
}
