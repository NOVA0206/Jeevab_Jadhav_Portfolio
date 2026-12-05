"use client";

import { ArrowUp, Zap, ZapOff } from "lucide-react";
import { CHAPTERS } from "@/data/portfolio";

interface ScrollHUDProps {
  progress: number;
  activeChapter: number;
  skipMotion: boolean;
  onToggleSkipMotion: () => void;
  onBackToTop: () => void;
  onNavigate: (id: string) => void;
}

export default function ScrollHUD({
  progress,
  activeChapter,
  skipMotion,
  onToggleSkipMotion,
  onBackToTop,
  onNavigate,
}: ScrollHUDProps) {
  const current = CHAPTERS[activeChapter] ?? CHAPTERS[0];

  return (
    <>
      {/* Top hairline progress bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-fg/5 pointer-events-none"
      >
        <div
          className="h-full bg-accent shadow-lg transition-[width] duration-75"
          style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
        />
      </div>

      {/* Left vertical chapter rail (desktop) */}
      <aside
        aria-label="Chapter progress"
        className="fixed left-6 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-start gap-3"
      >
        {CHAPTERS.map((chapter, idx) => {
          const isActive = idx === activeChapter;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => onNavigate(chapter.id)}
              className="group flex items-center gap-3 text-left focus:outline-none"
              aria-label={`Jump to Chapter ${chapter.number}: ${chapter.label}`}
            >
              <span
                className={`h-[1px] transition-all duration-300 ${
                  isActive
                    ? "w-7 bg-accent"
                    : "w-3 bg-fg/25 group-hover:w-5 group-hover:bg-fg/60"
                }`}
              />
              <span
                className={`font-[family-name:var(--font-jetbrains)] text-[10px] tracking-widest uppercase transition-opacity duration-300 ${
                  isActive
                    ? "opacity-100 text-accent"
                    : "opacity-0 group-hover:opacity-80 text-muted"
                }`}
              >
                {chapter.number} · {chapter.label}
              </span>
            </button>
          );
        })}
      </aside>

      {/* Bottom floating controls */}
      <div className="fixed bottom-5 right-5 z-40 flex items-center gap-2.5">
        <div className="hidden sm:flex items-center gap-2 rounded-full bg-surface/85 border border-fg/10 px-3.5 py-2 backdrop-blur-md">
          <span className="font-[family-name:var(--font-jetbrains)] text-[11px] text-accent">
            {current.number}
          </span>
          <span className="text-[11px] text-muted">/ 07</span>
          <span className="text-[11px] font-medium text-fg uppercase tracking-wider pl-1">
            {current.label}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleSkipMotion}
          title={skipMotion ? "Turn animations on" : "Minimal motion mode"}
          aria-pressed={skipMotion}
          className="inline-flex items-center gap-1.5 rounded-full bg-surface/85 border border-fg/10 px-3 py-2 text-[11px] font-medium text-muted hover:text-fg hover:border-fg/25 backdrop-blur-md transition-colors"
        >
          {skipMotion ? (
            <>
              <Zap className="h-3.5 w-3.5 text-accent" />
              <span className="hidden sm:inline">Enable Motion</span>
            </>
          ) : (
            <>
              <ZapOff className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Static Mode</span>
            </>
          )}
        </button>

        {progress > 0.08 && (
          <button
            type="button"
            onClick={onBackToTop}
            aria-label="Back to top"
            className="inline-flex items-center justify-center h-9 w-9 rounded-full bg-accent text-onaccent shadow-lg hover:scale-105 transition-transform"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
        )}
      </div>
    </>
  );
}
