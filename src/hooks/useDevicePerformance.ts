"use client";

import { useEffect, useState } from "react";

export type DeviceTier = "desktop" | "tablet" | "mobile";

export interface PerformanceProfile {
  tier: DeviceTier;
  particleCount: number;
  dpr: [number, number];
  reducedMotion: boolean;
  webglSupported: boolean;
  isTouch: boolean;
}

function detectWebGL(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export function useDevicePerformance(): PerformanceProfile {
  const [profile, setProfile] = useState<PerformanceProfile>({
    tier: "desktop",
    particleCount: 1100,
    dpr: [1, 1.75],
    reducedMotion: false,
    webglSupported: true,
    isTouch: false,
  });

  useEffect(() => {
    const updateProfile = () => {
      const width = window.innerWidth;
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      const webglSupported = detectWebGL();

      let tier: DeviceTier = "desktop";
      let particleCount = 1100;
      let dpr: [number, number] = [1, 1.75];

      if (width < 640) {
        tier = "mobile";
        particleCount = 180;
        dpr = [1, 1.25];
      } else if (width < 1024) {
        tier = "tablet";
        particleCount = 480;
        dpr = [1, 1.5];
      }

      if (reducedMotion) {
        particleCount = Math.min(particleCount, 180);
      }

      setProfile({
        tier,
        particleCount,
        dpr,
        reducedMotion,
        webglSupported,
        isTouch,
      });
    };

    updateProfile();
    window.addEventListener("resize", updateProfile);
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionQuery.addEventListener("change", updateProfile);

    return () => {
      window.removeEventListener("resize", updateProfile);
      motionQuery.removeEventListener("change", updateProfile);
    };
  }, []);

  return profile;
}
