"use client";

/* Adaptive quality, based on what this device actually achieves: only the render resolution moves */

import { useCallback, useEffect, useRef } from "react";
import type { WorldState } from "./kit";

export function useGovernor(world: WorldState, compact: boolean, setDpr: (dpr: number) => void) {
  const state = useRef({ dpr: 1, frames: 0, time: 0, settle: 0, good: 0, ceiling: 9 });
  const limit = useCallback(() => Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 1.35), [compact]);

  useEffect(() => {
    state.current.dpr = Math.min(limit(), compact ? 1.25 : 1.2);
    state.current.settle = 0;
    setDpr(state.current.dpr);
  }, [compact, limit, setDpr]);

  return useCallback(
    (delta: number) => {
      const s = state.current;
      // ignore start-up and pauses such as a hidden tab
      if (delta > 0.2) return;
      s.settle += delta;
      if (s.settle < 2.5) return;
      s.frames += 1;
      s.time += delta;
      if (s.time < 1.2) return;
      const fps = s.frames / s.time;
      s.frames = 0;
      s.time = 0;
      if (fps < 56) {
        s.good = 0;
        if (s.dpr > 0.72) {
          s.ceiling = s.dpr - 0.05;
          s.dpr = Math.max(0.72, s.dpr - (fps < 35 ? 0.25 : 0.14));
          setDpr(s.dpr);
          s.settle = 1.5;
        } else if (fps < 32) world.lowPower = true;
      } else if (fps > 59 && ++s.good >= 5) {
        s.good = 0;
        // recover resolution, but never climb back to a level that already proved too heavy
        const next = Math.min(limit(), s.ceiling, s.dpr + 0.1);
        if (next > s.dpr + 0.01) {
          s.dpr = next;
          setDpr(next);
          s.settle = 1.5;
        }
      }
    },
    [limit, setDpr, world],
  );
}
