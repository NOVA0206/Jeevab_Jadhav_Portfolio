"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Lenis from "lenis";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { Backdrop } from "@/components/story/Backdrop";
import { CaseStudy } from "@/components/story/CaseStudy";
import { Companion } from "@/components/story/Companion";
import { Episodes } from "@/components/story/Episodes";
import { GameMenu } from "@/components/story/GameMenu";
import { EPISODES, episodeNumber, type Pose } from "@/components/story/motion";
import { useStory } from "@/components/world/story";
import { ThemeToggle } from "@/components/anime/ThemeToggle";

const CinematicWorld = dynamic(() => import("@/components/world/CinematicWorld"), { ssr: false });

const FALLBACK_POSES: Pose[] = ["wave", "idle", "idle", "point", "point", "cheer", "wave"];

const subscribeQuery = (query: string) => (notify: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};
const REDUCE = "(prefers-reduced-motion: reduce)";
const SMALL = "(max-width: 900px)";
const subscribeReduce = subscribeQuery(REDUCE);
const subscribeSmall = subscribeQuery(SMALL);
const subscribeTheme = (notify: () => void) => {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
};

let webgl: boolean | undefined;
function hasWebGL() {
  if (webgl === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    webgl = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webgl;
}
const never = () => () => {};

export function PortfolioExperience() {
  const systemReduced = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => false);
  const compact = useSyncExternalStore(subscribeSmall, () => window.matchMedia(SMALL).matches, () => false);
  const light = useSyncExternalStore(subscribeTheme, () => document.documentElement.dataset.theme === "light", () => false);
  const supported = useSyncExternalStore(never, hasWebGL, () => true);
  // null = follow the system setting; only the visitor's own use of the pause button overrides it
  const [motionOn, setMotionOn] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [study, setStudy] = useState<number | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const veil = useRef<HTMLDivElement>(null);
  const bars = useRef<HTMLDivElement>(null);

  const calm = motionOn === null ? systemReduced : !motionOn;
  const { store, journey, progress, active } = useStory(calm);
  const locked = menuOpen || study !== null;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      // forget the setting stored by the old start screen, which could leave motion switched off
      localStorage.removeItem("motion");
      const saved = localStorage.getItem("motion-choice");
      if (saved) setMotionOn(saved === "on");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = calm ? "off" : "on";
    return () => {
      delete document.documentElement.dataset.motion;
    };
  }, [calm]);

  useEffect(() => {
    if (calm) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.12 });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [calm]);

  // One frame loop: the 3D director advances smooth scrolling. Until it is running, this stands in
  const worldDrives = supported && ready && !menuOpen;
  useEffect(() => {
    if (worldDrives) {
      store.lenis = lenisRef.current;
      return () => {
        store.lenis = null;
      };
    }
    let frame = requestAnimationFrame(function tick(time) {
      lenisRef.current?.raf(time);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [worldDrives, calm, store]);

  // The story behind a menu or case study must not scroll
  useEffect(() => {
    if (!locked) return;
    lenisRef.current?.stop();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      lenisRef.current?.start();
    };
  }, [locked]);

  const chooseMotion = (on: boolean) => {
    localStorage.setItem("motion-choice", on ? "on" : "off");
    setMotionOn(on);
  };

  const goTo = useCallback((id: string) => {
    // aim at the episode's first story block, past the open travel space that leads into it
    const section = document.getElementById(id);
    const target = id === "entry" ? section : section?.querySelector<HTMLElement>("[data-shot]") ?? section;
    if (!target) return;
    const lenis = lenisRef.current;
    if (!lenis) {
      target.scrollIntoView();
      return;
    }
    lenis.start();
    // longer trips through the world take a little longer
    const screens = Math.abs(target.getBoundingClientRect().top) / window.innerHeight;
    lenis.scrollTo(target, { duration: Math.min(2.6, 1 + screens * 0.07), easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
  }, []);

  const select = (id: string) => {
    setMenuOpen(false);
    document.documentElement.style.overflow = "";
    goTo(id);
  };
  const closeStudy = useCallback(() => setStudy(null), []);
  const onReady = useCallback(() => setReady(true), []);
  const start = useCallback(() => goTo("person"), [goTo]);

  return (
    <MotionConfig reducedMotion={calm ? "always" : "never"}>
      <div inert={locked}>
        {supported ? (
          <>
            <div className="poster" data-hidden={ready} aria-hidden="true" />
            <div className="world" data-ready={ready} aria-hidden="true">
              <CinematicWorld story={store} veil={veil} bars={bars} calm={calm} light={light} focus={study} compact={compact} paused={menuOpen} onReady={onReady} />
            </div>
            <div ref={veil} className="veil" aria-hidden="true" />
            <div className="world-scrim" aria-hidden="true" />
            <div ref={bars} className="letterbox" aria-hidden="true" />
            <div className="film" aria-hidden="true" />
          </>
        ) : (
          <>
            <Backdrop journey={journey} calm={calm} />
            <Companion pose={FALLBACK_POSES[active]} chapter={active} />
          </>
        )}
        <header className="topbar">
          <button type="button" className="brand" onClick={() => goTo("entry")}>
            {PROFILE.displayName}
          </button>
          <p className="where" aria-live="polite">
            {episodeNumber(active)} · {EPISODES[active].title}
          </p>
          <div className="tools">
            <button type="button" className="icon-button" onClick={() => chooseMotion(calm)} aria-label={calm ? "Play animations" : "Reduce animations"} title={calm ? "Play animations" : "Reduce animations"}>
              {calm ? <Play size={17} /> : <Pause size={17} />}
            </button>
            <ThemeToggle />
            <Link href="/resume" className="icon-button text">Resume</Link>
          </div>
        </header>
        <main className="story">
          <Episodes onStart={start} onStudy={setStudy} />
        </main>
      </div>
      <AnimatePresence>{study !== null && <CaseStudy index={study} onClose={closeStudy} />}</AnimatePresence>
      <GameMenu open={menuOpen} active={active} progress={progress} onOpenChange={setMenuOpen} onSelect={select} />
    </MotionConfig>
  );
}
