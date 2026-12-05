"use client";

/*
 * The illustrated character. Only the pose the visitor will see first is essential; the others follow
 * one at a time. A picture that fails is left out, and never takes the world down with it.
 */

import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import type { Pose } from "@/components/story/motion";

export const POSES = ["idle", "wave", "point", "cheer"] as const;

/** how long the opening holds for a picture whose request neither finishes nor fails */
const HOLD = 8000;

export function useCharacterArt(first: Pose) {
  const textures = useMemo(() => POSES.map(() => {
    // created empty, so materials can be prepared before any picture has arrived
    const texture = new THREE.Texture();
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }), []);
  const [settled, setSettled] = useState(false);
  /** rises whenever a picture arrives, so the character can be re-framed to its shape */
  const [revision, setRevision] = useState(0);
  const [essential] = useState(first);

  useEffect(() => {
    let cancelled = false;
    const loader = new THREE.ImageLoader();
    const load = (pose: Pose, attempts = 2): Promise<void> => {
      const texture = textures[POSES.indexOf(pose)];
      if (texture.userData.loaded) return Promise.resolve();
      return loader.loadAsync(`/anime/hero-${pose}.webp`).then(
        (image) => {
          if (cancelled) return;
          texture.image = image;
          texture.userData.loaded = true;
          texture.needsUpdate = true;
          setRevision((n) => n + 1);
        },
        () => {
          if (!cancelled && attempts > 1) return load(pose, attempts - 1);
          console.warn(`Character art "${pose}" could not be loaded`);
        },
      );
    };
    const done = () => !cancelled && setSettled(true);
    const hold = window.setTimeout(done, HOLD);
    load(essential).then(async () => {
      done();
      for (const pose of POSES) {
        if (cancelled) return;
        await load(pose);
      }
    });
    return () => {
      cancelled = true;
      window.clearTimeout(hold);
    };
  }, [textures, essential]);

  return { textures, settled, revision };
}
