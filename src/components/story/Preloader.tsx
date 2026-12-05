"use client";

import { PROFILE } from "@/data/portfolio";

/** Shown from the very first paint until Episode 01 is on screen. Its progress bar follows real milestones */
export function Preloader({ slow, onSkip }: { slow: boolean; onSkip: () => void }) {
  return (
    <div className="boot">
      <span className="boot-sky" aria-hidden="true" />
      <div className="boot-body">
        <p className="boot-name">{PROFILE.displayName}</p>
        <p className="boot-role">{PROFILE.shortTitle}</p>
        <span className="boot-line" aria-hidden="true" />
        <p className="boot-note" role="status">Preparing your story...</p>
        {slow && (
          <p className="boot-slow">
            This is taking longer than usual.
            <button type="button" onClick={onSkip}>Continue without the 3D scene</button>
          </p>
        )}
      </div>
    </div>
  );
}
