"use client";

/*
 * The one opening of the site: the loading screen, then Episode 01 exactly as it is meant to look.
 * Nothing else is shown in between. The state lives on <html data-boot>, which the head script sets
 * before the first paint, so the server-rendered page can never flash through.
 *
 * The screen lifts on real readiness only. The clocks here detect failure: if nothing at all has
 * progressed for a long while, the 3D world is given up on and the painted version takes its place.
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/** real milestones of the opening, and how far along the bar each one is */
const STAGES = { app: 0.3, world: 0.55, art: 0.72, shaders: 0.92, frame: 1 } as const;
export type Stage = keyof typeof STAGES;

/** seconds without a new milestone before the visitor is offered a way past, and before giving up */
const SLOW = 12;
const STALLED = 45;

/** Opens at Episode 01, unless the address names another episode */
function placeAtStart() {
  const id = window.location.hash.slice(1);
  const section = id && id !== "entry" ? document.getElementById(id) : null;
  const target = section?.querySelector("[data-shot]") ?? section;
  if (target) target.scrollIntoView({ behavior: "instant", block: "start" });
  else window.scrollTo({ top: 0, behavior: "instant" });
}

export function useOpening(sceneReady: boolean, onStalled: () => void) {
  const [open, setOpen] = useState(false);
  const [slow, setSlow] = useState(false);
  const progress = useRef({ value: 0, idle: 0 });

  /** writes straight to the page: progress never re-renders anything */
  const report = useCallback((stage: Stage) => {
    const value = STAGES[stage];
    if (value <= progress.current.value) return;
    progress.current = { value, idle: 0 };
    document.documentElement.style.setProperty("--boot", String(value));
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    // tells the head script that the app is running and now owns the loading screen
    root.dataset.app = "on";
    // if the head script already gave up waiting for the app, do not cover a page the visitor is reading
    const lifted = root.dataset.boot === "live";
    if (lifted) setOpen(true);
    // the story always starts where it is meant to, never at a remembered scroll position
    history.scrollRestoration = "manual";
    if (!lifted) placeAtStart();
    report("app");
    return () => {
      history.scrollRestoration = "auto";
      delete root.dataset.boot;
      delete root.dataset.app;
      root.style.removeProperty("--boot");
    };
  }, [report]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (open) root.dataset.boot = "live";
    else if (root.dataset.boot !== "live") root.dataset.boot = "loading";
  }, [open]);

  useEffect(() => {
    if (open) return;
    const timer = window.setInterval(() => {
      // a tab in the background draws nothing, so that time does not count
      if (document.visibilityState !== "visible") return;
      const idle = ++progress.current.idle;
      if (idle === SLOW) setSlow(true);
      if (idle === STALLED) onStalled();
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, onStalled]);

  // lifts when the world has drawn its first frame and the type is in its final shape
  useEffect(() => {
    if (!sceneReady || open) return;
    let cancelled = false;
    let frame = 0;
    // a font that never arrives must not hold the story: fallback lettering is readable
    const fonts = Promise.race([document.fonts.ready, new Promise((resolve) => window.setTimeout(resolve, 2500))]);
    fonts.then(() => {
      if (cancelled) return;
      report("frame");
      placeAtStart();
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setOpen(true));
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [sceneReady, open, report]);

  return { opened: open, slow, report };
}
