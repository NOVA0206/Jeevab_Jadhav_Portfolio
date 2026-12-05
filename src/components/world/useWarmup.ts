"use client";

/*
 * Prepares the graphics card ahead of the visitor. Shaders compile in the background, the opening is shown
 * as soon as they are ready, and the remaining areas upload their geometry one per frame.
 */

import { useCallback, useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import type * as THREE from "three";
import type { WorldState } from "./kit";

export function useWarmup(world: WorldState, textures: THREE.Texture[]) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const state = useRef({ compiled: false, rest: false, frame: 0, queue: null as THREE.Object3D[] | null });

  useEffect(() => {
    let cancelled = false;
    const current = state.current;
    // one frame's grace lets every part of the world mount and the lens create its target
    const id = requestAnimationFrame(() => {
      textures.forEach((texture) => gl.initTexture(texture));
      scene.traverse((object) => {
        const material = (object as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
        if (material?.map) gl.initTexture(material.map);
      });
      const prepare = (object: THREE.Object3D) => {
        gl.setRenderTarget(world.target);
        const job = gl.compileAsync(object, camera, scene).catch(() => undefined);
        gl.setRenderTarget(null);
        return job;
      };
      const opening = (object: THREE.Object3D) => !object.userData.region || object.userData.z > -200;
      Promise.all(scene.children.filter(opening).map(prepare)).then(async () => {
        if (cancelled) return;
        current.compiled = true;
        for (const object of scene.children.filter((child) => !opening(child))) {
          if (cancelled) return;
          await prepare(object);
        }
        current.rest = true;
      });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(id);
    };
  }, [gl, scene, camera, textures, world]);

  /** Called once per frame, before the real picture is drawn over it. Returns true once the world may be shown */
  return useCallback(() => {
    const current = state.current;
    if (!current.compiled) return false;
    current.frame += 1;
    if (!current.rest) {
      world.ready = true;
      return current.frame > 1;
    }
    if (!current.queue) {
      current.queue = [];
      scene.traverse((object) => {
        if (object.userData.region) current.queue!.push(object);
      });
    }
    if (current.frame % 4 === 0) {
      const region = current.queue.shift();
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
    }
    world.ready = true;
    return current.frame > 1;
  }, [gl, scene, camera, world]);
}
