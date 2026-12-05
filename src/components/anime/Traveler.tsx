"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { CHAPTERS } from "@/data/portfolio";
import { HeroCharacter, type Pose } from "./HeroCharacter";

const SCENES: { pose: Pose; line: string }[] = [
  { pose: "wave", line: "Yo! I'm Jeevan. Scroll down and travel through my story!" },
  { pose: "point", line: "Every hero has an origin. Mine began with computer science." },
  { pose: "idle", line: "The DealZebra arc: turning complex deal workflows into products." },
  { pose: "point", line: "Things I've built. Pick a mission!" },
  { pose: "idle", line: "Four techniques, one goal: build the right product." },
  { pose: "cheer", line: "Thinker, Translator, Builder, Owner. These are my four forms!" },
  { pose: "wave", line: "The next arc could start with you. Send me a message!" },
];

export function Traveler({
  progress,
  activeChapter,
  still,
}: {
  progress: number;
  activeChapter: number;
  still: boolean;
}) {
  const [moving, setMoving] = useState(false);
  const [talkedChapter, setTalkedChapter] = useState(-1);
  const [power, setPower] = useState(false);

  const target = useMotionValue(progress);
  const smooth = useSpring(target, { stiffness: 70, damping: 18 });
  const top = useTransform(smooth, [0, 1], ["16vh", "48vh"]);
  const x = useTransform(smooth, (v) => (still ? 0 : Math.sin(v * Math.PI * 6) * 18));
  const tilt = useTransform(smooth, (v) => (still ? 0 : Math.cos(v * Math.PI * 6) * 11));
  const runX = useTransform(smooth, [0, 1], ["0vw", "42vw"]);

  useEffect(() => {
    target.set(progress);
  }, [progress, target]);

  // Fly while the page is scrolling, land shortly after it stops
  useEffect(() => {
    let timer: number | undefined;
    const onScroll = () => {
      setMoving(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setMoving(false), 220);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, []);

  // Each chapter's line stays up for a few seconds, then gets out of the way
  useEffect(() => {
    const timer = window.setTimeout(() => setTalkedChapter(activeChapter), 5500);
    return () => window.clearTimeout(timer);
  }, [activeChapter]);

  useEffect(() => {
    if (!power) return;
    const timer = window.setTimeout(() => setPower(false), 1800);
    return () => window.clearTimeout(timer);
  }, [power]);

  const scene = SCENES[activeChapter] ?? SCENES[0];
  const flying = moving && !still;
  const pose: Pose = power ? "cheer" : flying ? "fly" : scene.pose;
  const line = power ? "POWER UP! Let's build something legendary!" : scene.line;
  const showBubble = power || (!flying && talkedChapter !== activeChapter);
  const label = `Power up the character (chapter ${CHAPTERS[activeChapter]?.number})`;
  const onPower = () => setPower(true);
  // The hero card already shows the character, so the traveler joins after it
  const joined = activeChapter > 0;

  return (
    <>
      {/* Wide screens: the hero rides down an energy trail beside the story */}
      <div className={`pointer-events-none fixed inset-y-0 right-1 z-30 hidden w-36 transition-opacity duration-500 xl:block ${joined ? "opacity-100" : "invisible opacity-0"}`}>
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
          <path className="trail" d="M50 90 C95 170 5 250 50 330 S95 490 50 570 S5 730 50 810 S70 900 50 930" />
        </svg>
        <motion.div className="absolute left-0 w-full" style={{ top, x }}>
          {showBubble && (
            <p key={line} className="speech speech-pop speech-right absolute bottom-full right-2 mb-3 w-44">
              {line}
            </p>
          )}
          <motion.button type="button" onClick={onPower} aria-label={label} className="pointer-events-auto relative block w-full cursor-pointer" style={{ rotate: tilt }} whileHover={{ scale: 1.07 }}>
            {(flying || power) && <span className="aura" />}
            {flying && <span className="speed-streaks" />}
            <span className="anime-float relative block">
              <HeroCharacter pose={pose} className="mx-auto h-52 w-32" />
              <span className="hoverboard mx-auto" />
            </span>
          </motion.button>
        </motion.div>
      </div>

      {/* Smaller screens: a mini hero runs along the bottom edge */}
      <motion.div className={`pointer-events-none fixed bottom-2 left-1 z-30 xl:hidden ${joined ? "" : "hidden"}`} style={{ x: runX }}>
        {/* On small screens the line only appears on tap, so it never hides content */}
        {power && <p className="speech speech-pop absolute bottom-full left-1 mb-2 w-40">{line}</p>}
        <button type="button" onClick={onPower} aria-label={label} className="pointer-events-auto relative block">
          {(flying || power) && <span className="aura" />}
          <span className="anime-float relative block">
            <HeroCharacter pose={pose} className="h-20 w-14" />
          </span>
        </button>
      </motion.div>
    </>
  );
}
