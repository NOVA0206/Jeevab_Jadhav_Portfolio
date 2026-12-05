"use client";

/*
 * Prepares the graphics card ahead of the visitor. Only what the first view needs is built and compiled
 * before the world is shown; the other areas are then built, compiled and uploaded one at a time.
 */

import { useCallback, useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import type * as THREE from "three";
import type { WorldState } from "./kit";

const frames = (count: number) => new Promise<void>((resolve) => {
  const step = () => (count-- > 0 ? requestAnimationFrame(step) : resolve());
  step();
});

export function useWarmup(world: WorldState, textures: THREE.Texture[], artSettled: boolean, onCompiled: () => void) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const state = useRef({ compiled: false, shown: false, frame: 0, uploads: [] as THREE.Object3D[] });

  useEffect(() => {
    if (!artSettled) return;
    let cancelled = false;
    const current = state.current;
    const prepare = (object: THREE.Object3D) => {
      gl.setRenderTarget(world.target);
      const job = gl.compileAsync(object, camera, scene).then(() => undefined, () => undefined);
      gl.setRenderTarget(null);
      // compileAsync can be left unsettled (a material replaced mid-compile); drawing compiles
      // whatever is still missing, so it is safe to move on
      return Promise.race([job, new Promise<void>((resolve) => window.setTimeout(resolve, 8000))]);
    };
    (async () => {
      // one frame's grace lets every part of the world mount and the lens create its target
      await frames(1);
      if (cancelled) return;
      textures.filter((t) => t.userData.loaded).forEach((texture) => gl.initTexture(texture));
      scene.traverse((object) => {
        const material = (object as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
        if (material?.map?.image) gl.initTexture(material.map);
      });
      const first = scene.children.filter((child) => !child.userData.region || child.userData.mounted);
      await Promise.all(first.map(prepare));
      if (cancelled) return;
      current.compiled = true;
      onCompiled();
      // the rest of the story, nearest first, without getting in the way of the opening
      while (!current.shown && !cancelled) await frames(10);
      const later = scene.children
        .filter((child) => child.userData.region && !child.userData.mounted)
        .sort((a, b) => b.userData.z - a.userData.z);
      for (const region of later) {
        await frames(8);
        if (cancelled) return;
        region.userData.mount();
        while (!region.userData.mounted && !cancelled) await frames(1);
        await prepare(region);
        current.uploads.push(region);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, textures, world, artSettled, onCompiled]);

  /** Called once per frame, before the real picture is drawn over it. Returns true once the world may be shown */
  return useCallback(() => {
    const current = state.current;
    if (!current.compiled) return false;
    current.frame += 1;
    const region = current.frame % 4 === 0 ? current.uploads.shift() : undefined;
    if (region) {
      const visible = region.visible;
      const culled: THREE.Object3D[] = [];
      region.visible = true;
      region.traverse((object) => {
        if (object.frustumCulled) {
          culled.push(object);
          object.frustumCulled = false;
        }
      });
      region.updateMatrixWorld(true);
      gl.setRenderTarget(world.target);
      gl.render(scene, camera);
      gl.setRenderTarget(null);
      culled.forEach((object) => (object.frustumCulled = true));
      region.visible = visible;
    }
    world.ready = true;
    // a real frame has been drawn before anything is revealed
    if (current.frame > 1) current.shown = true;
    return current.shown;
  }, [gl, scene, camera, world]);
}
