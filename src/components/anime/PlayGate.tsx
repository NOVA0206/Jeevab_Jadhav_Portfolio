"use client";

/* eslint-disable @next/next/no-img-element */

/* Shown only when the device asks for reduced motion, so the visitor decides */
export function PlayGate({ onChoose }: { onChoose: (motion: boolean) => void }) {
  return (
    <div className="gate" role="dialog" aria-modal="true" aria-label="Choose how to view the story">
      <img src="/anime/hero-wave.webp" alt="Anime character of Jeevan" />
      <p className="gate-title">This is an animated story!</p>
      <p className="max-w-md text-sm">
        Your device has animations turned off. Play the story with full motion, or read a calm version.
      </p>
      <button type="button" onClick={() => onChoose(true)} className="button button-primary">
        ▶ Play the story
      </button>
      <button type="button" onClick={() => onChoose(false)} className="button">
        Keep it calm
      </button>
    </div>
  );
}
