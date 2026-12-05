"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { AnimatePresence, motion, type MotionValue } from "framer-motion";
import { Gamepad2, X } from "lucide-react";
import { EASE, EPISODES, TIME, episodeNumber } from "./motion";

interface Props {
  open: boolean;
  active: number;
  progress: MotionValue<number>;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: string) => void;
}

export function GameMenu({ open, active, progress, onOpenChange, onSelect }: Props) {
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [wasOpen, setWasOpen] = useState(false);
  if (open && !wasOpen) setWasOpen(true);

  useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => panel.current?.querySelector<HTMLButtonElement>("[aria-current]")?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
    if (wasOpen) trigger.current?.focus({ preventScroll: true });
  }, [open, wasOpen]);

  // Escape closes the menu wherever focus happens to be (for example after a touch)
  useEffect(() => {
    if (!open) return;
    const close = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open, onOpenChange]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>("button")];
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  // Swipe right, or pull down from the top of the list, to close
  const onTouchStart = (e: TouchEvent) => {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    if ((dx > 80 && Math.abs(dy) < 60) || (dy > 110 && (panel.current?.scrollTop ?? 0) <= 0)) onOpenChange(false);
    touch.current = null;
  };

  return (
    <>
      <button ref={trigger} type="button" className="menu-button" onClick={() => onOpenChange(true)} aria-haspopup="dialog" aria-expanded={open} aria-label={`Open episode menu. Episode ${active + 1} of ${EPISODES.length}`} inert={open}>
        <svg viewBox="0 0 60 60" aria-hidden="true">
          <circle cx="30" cy="30" r="27" />
          <motion.circle className="menu-progress" cx="30" cy="30" r="27" style={{ pathLength: progress }} />
        </svg>
        <Gamepad2 size={22} aria-hidden="true" />
        <span aria-hidden="true">{episodeNumber(active)}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div className="menu" onKeyDown={onKeyDown} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: TIME.ui, ease: EASE }}>
            <div className="menu-shade" onClick={() => onOpenChange(false)} aria-hidden="true" />
            <motion.div
              ref={panel}
              className="menu-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Episodes"
              data-lenis-prevent
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
              initial={{ x: 70 }}
              animate={{ x: 0 }}
              exit={{ x: 70 }}
              transition={{ duration: TIME.ui, ease: EASE }}
            >
              <div className="menu-head">
                <h2>Episodes</h2>
                <button type="button" className="icon-button" onClick={() => onOpenChange(false)} aria-label="Close menu">
                  <X size={20} />
                </button>
              </div>
              <ol>
                {EPISODES.map((episode, i) => (
                  <motion.li key={episode.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: TIME.ui, ease: EASE, delay: 0.05 + i * 0.04 }}>
                    <button type="button" onClick={() => onSelect(episode.id)} aria-current={i === active ? "step" : undefined}>
                      <span>{episodeNumber(i)}</span>
                      {episode.title}
                    </button>
                  </motion.li>
                ))}
              </ol>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
