"use client";

/*
 * A fixed rig of four lamps that moves with the story. The number of lights never changes,
 * so no shader ever has to be rebuilt while the visitor is scrolling.
 */

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useTick } from "./kit";
import { FORMS, MILESTONES, PROJECT_SITES, at, pathX, type V3 } from "./shots";

interface Lamp {
  p: V3;
  color: string;
  intensity: number;
  reach: number;
}

const LAMPS: Lamp[] = [
  ...MILESTONES.map((m): Lamp => ({ p: [m.subject[0], 4, m.z + 2], color: "#ff8a3d", intensity: 26, reach: 13 })),
  ...[-421, -449, -477, -503, -533].map((z, i): Lamp => ({ p: at(z + 6, 0, 8), color: i % 2 ? "#6fd8ff" : "#ffae6a", intensity: 90, reach: 24 })),
  ...PROJECT_SITES.map((s): Lamp => ({ p: [s.subject[0], 6, s.subject[2] + 6], color: "#8fffe6", intensity: 60, reach: 20 })),
  ...FORMS.map((f, i): Lamp => ({ p: [f[0], f[1] + 2, f[2] + 5], color: ["#9a7bff", "#4fd8ff", "#ff8a3d", "#ffcf5a"][i], intensity: 50, reach: 18 })),
  { p: [pathX(-892), 7, -887], color: "#ffb45e", intensity: 320, reach: 50 },
];
const COUNT = 4;

export function Lights() {
  const lights = useRef<(THREE.PointLight | null)[]>([]);
  const order = useMemo(() => LAMPS.map((lamp, i) => ({ i, d: 0, lamp })), []);
  useTick((_, cameraZ) => {
    const focus = cameraZ - 18;
    for (const entry of order) entry.d = Math.abs(entry.lamp.p[2] - focus);
    order.sort((a, b) => a.d - b.d);
    const cutoff = order[COUNT].d;
    for (let k = 0; k < COUNT; k++) {
      const light = lights.current[k];
      if (!light) continue;
      const { lamp, d } = order[k];
      light.position.set(...lamp.p);
      light.color.set(lamp.color);
      light.distance = lamp.reach;
      // a lamp is already dark when its slot is handed to another one, so nothing pops
      light.intensity = lamp.intensity * THREE.MathUtils.smoothstep(cutoff - d, 0, 10) * (1 - THREE.MathUtils.smoothstep(d, 45, 70));
    }
  });
  return (
    <>
      {Array.from({ length: COUNT }, (_, k) => (
        <pointLight key={k} ref={(l) => { lights.current[k] = l; }} intensity={0} />
      ))}
    </>
  );
}
