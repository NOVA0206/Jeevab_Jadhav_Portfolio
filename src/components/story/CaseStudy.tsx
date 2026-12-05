"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { PROJECTS } from "@/data/portfolio";
import { EASE, TIME } from "./motion";

/** The detailed project file that opens while the camera approaches the project's location */
export function CaseStudy({ index, onClose }: { index: number; onClose: () => void }) {
  const project = PROJECTS[index];
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    // focus without scrolling, so the file opens at its beginning
    close.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      previous?.focus({ preventScroll: true });
    };
  }, [onClose]);

  const rows = [
    ["Problem", project.problem],
    ["My contribution", project.role],
    ["Technology", project.technology.join(" · ")],
    ["Implementation", project.solution],
    ["Outcome", project.outcome],
  ];

  return (
    <motion.div className="study" role="dialog" aria-modal="true" aria-labelledby="study-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: TIME.ui }}>
      <motion.div className="study-panel panel" data-lenis-prevent initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 30 }} transition={{ duration: TIME.chapter, ease: EASE }}>
        <p className="meta">Project {project.index} · {project.subtitle}</p>
        <h3 id="study-title">{project.title}</h3>
        {rows.map(([label, text]) => (
          <div key={label}>
            <h4>{label}</h4>
            <p>{text}</p>
          </div>
        ))}
        <button ref={close} type="button" className="button button-primary study-close" onClick={onClose}>
          Return to the journey
        </button>
      </motion.div>
    </motion.div>
  );
}
