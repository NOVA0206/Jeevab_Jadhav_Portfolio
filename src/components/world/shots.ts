/* ResponsiveCameraConfig: every camera waypoint of the story, in one continuous world running along -Z */

import type { Pose } from "@/components/story/motion";

export type V3 = [number, number, number];

/** The winding road that every episode sits on */
export const pathX = (z: number) => 6 * Math.sin(z / 55);
export const at = (z: number, dx = 0, y = 3.2): V3 => [pathX(z) + dx, y, z];

export type Ease = "glide" | "push" | "travel";

export interface Shot {
  id: string;
  episode: number;
  /** "title" shots carry little text, so the character is shown large; "panel" shots carry reading material */
  kind: "title" | "panel";
  pos: V3;
  look: V3;
  fov: number;
  /** a point the camera swings through on its way INTO this shot */
  via?: V3;
  ease?: Ease;
  pose: Pose | null;
  /** landscape lens shift: positive puts the subject right of centre, negative left */
  sx: number;
  /** landscape lens shift: positive pushes the scene down, clearing the top for type */
  sy?: number;
  /** landscape character placement: [horizontal -1..1, height as a share of the screen] */
  stand: number[] | null;
}

export const MILESTONES = Array.from({ length: 6 }, (_, i) => {
  const z = -240 - i * 18;
  const side = i % 2 ? -1 : 1;
  return { z, side, subject: at(z, side * 3.6, 3.6) };
});

/** DealCollab vignettes A–E */
export const MODULES: V3[] = [at(-421, 2.5, 4.6), at(-449, -2, 4.6), at(-477, 2, 5), at(-503, -1.5, 4.6), at(-533, 0.5, 5.2)];

export const PROJECT_SITES = [-602, -624, -646, -668].map((z, i) => {
  const side = i % 2 ? 1 : -1;
  return { z, side, subject: at(z, side * 8, 5) };
});

export const FORMS: V3[] = [at(-764, -9, 8), at(-768, 9, 9), at(-786, -8, 5), at(-790, 8, 6)];

/** Light flashes that cover the passage from one world into the next */
export const VEILS = [
  { z: -362, color: "#ffe2b0" },
  { z: -546, color: "#8ff0ff" },
  { z: -702, color: "#e9ddff" },
  { z: -816, color: "#ffd7a3" },
];

const around = (p: V3, dx: number, dy: number, dz: number): V3 => [p[0] + dx, p[1] + dy, p[2] + dz];

export const SHOTS: Shot[] = [
  // 1. The beginning: wide establishing shot, then a slow dolly down the path
  { id: "e1-wide", sx: 0, stand: [0,0.6], episode: 0, kind: "title", pos: at(36, -3, 8.5), look: at(-24, 0, 5.5), fov: 56, pose: "wave" },
  { id: "e1-quote", sx: 0, stand: null, episode: 0, kind: "title", pos: at(-2, 0, 3.4), look: at(-32, 0, 4), fov: 46, ease: "push", pose: null },
  // 2. The person: the camera brushes past a great tree into a twilight grove
  { id: "e2-intro", sx: 0.1, stand: [0.56,0.8], episode: 1, kind: "title", pos: at(-104, -1, 3.6), look: at(-136, 0, 4.2), fov: 52, via: at(-60, 1.4, 3.4), ease: "travel", pose: "idle" },
  { id: "e2-bsc", sx: 0.22, stand: null, episode: 1, kind: "panel", pos: at(-119, -6, 3.8), look: at(-139, 3.5, 3.6), fov: 48, pose: "point" },
  { id: "e2-msc", sx: 0.22, stand: null, episode: 1, kind: "panel", pos: at(-133, 6, 4.6), look: at(-154, -2.5, 3.4), fov: 48, pose: "idle" },
  { id: "e2-shift", sx: 0.22, stand: null, episode: 1, kind: "panel", pos: at(-150, 0, 7), look: at(-182, 0, 4), fov: 52, via: at(-142, 0, 8), pose: "point" },
  // 3. The journey: tracking from milestone to milestone
  { id: "e3-intro", sx: 0, stand: [0,0.5], episode: 2, kind: "title", pos: at(-209, 0, 6), look: at(-250, 0, 3.5), fov: 56, via: at(-186, -2, 5), ease: "travel", pose: "idle" },
  ...MILESTONES.map((m, i): Shot => ({ id: `e3-m${i}`, sx: m.side * 0.2, stand: null, episode: 2, kind: "panel", pos: at(m.z + 14, -m.side * 2.6, 3.8), look: m.subject, fov: 46, pose: i % 2 ? "idle" : "point" })),
  // 4. The builder: through the great gate into the city
  { id: "e4-intro", sx: 0, sy: 0.17, stand: null, episode: 3, kind: "title", pos: at(-380, 0, 8), look: at(-425, 0, 9), fov: 60, via: at(-355, 0, 4.4), ease: "travel", pose: "point" },
  { id: "e4-a", sx: 0, stand: null, episode: 3, kind: "panel", pos: at(-402, -3, 4.8), look: MODULES[0], fov: 50, pose: "idle" },
  { id: "e4-b", sx: 0, stand: null, episode: 3, kind: "panel", pos: at(-429, 4, 6), look: MODULES[1], fov: 50, via: at(-418, 7, 8), pose: "point" },
  { id: "e4-c", sx: 0, stand: null, episode: 3, kind: "panel", pos: at(-456, -5, 7), look: MODULES[2], fov: 50, via: at(-443, -6, 5), pose: "idle" },
  { id: "e4-d", sx: 0, stand: null, episode: 3, kind: "panel", pos: at(-483, 4, 5), look: MODULES[3], fov: 50, via: at(-470, 5, 8), pose: "point" },
  { id: "e4-e", sx: 0, stand: null, episode: 3, kind: "panel", pos: at(-510, 0, 6), look: MODULES[4], fov: 52, pose: "idle" },
  // 5. Things I've built: out of the data cube, high over four sites
  { id: "e5-intro", sx: 0, stand: [0.76,0.56], episode: 4, kind: "title", pos: at(-563, 0, 17), look: at(-628, 0, 3), fov: 60, via: at(-536, 12, 13), ease: "travel", pose: "point" },
  ...PROJECT_SITES.map((p, i): Shot => ({ id: `e5-p${i}`, sx: p.side * 0.2, stand: null, episode: 4, kind: "panel", pos: around(p.subject, -p.side * 7, 1.5, 17), look: p.subject, fov: 48, pose: i % 2 ? "idle" : "point" })),
  { id: "e5-all", sx: 0, stand: [0,0.48], episode: 4, kind: "title", pos: at(-566, 0, 36), look: at(-645, 0, 0), fov: 64, via: at(-610, 0, 30), ease: "glide", pose: "idle" },
  // 6. What I bring: crane up through the cloud bank into four connected islands
  { id: "e6-intro", sx: 0, sy: 0.13, stand: null, episode: 5, kind: "title", pos: at(-722, 0, 10), look: at(-776, 0, 7), fov: 58, via: at(-694, 0, 30), ease: "travel", pose: "cheer" },
  ...FORMS.map((f, i): Shot => ({ id: `e6-f${i}`, sx: i % 2 ? -0.2 : 0.2, stand: null, episode: 5, kind: "panel", pos: around(f, i % 2 ? -5 : 5, 1.5, 17), look: f, fov: 48, pose: i === 3 ? "cheer" : i % 2 ? "point" : "idle" })),
  { id: "e6-kit", sx: 0, sy: -0.25, stand: null, episode: 5, kind: "panel", pos: at(-736, 0, 20), look: at(-780, 0, 6), fov: 60, ease: "glide", pose: "idle" },
  // 7. The next arc: through the doorway into sunset, then a slow push towards the portal
  { id: "e7-wide", sx: 0, stand: [0,0.5], episode: 6, kind: "title", pos: at(-840, 0, 5), look: at(-890, 0, 5), fov: 58, via: at(-814, 0, 4.6), ease: "travel", pose: "wave" },
  { id: "e7-end", sx: -0.1, stand: [-0.56,0.82], episode: 6, kind: "panel", pos: at(-862, 0, 3.8), look: at(-892, 0, 4.8), fov: 48, ease: "push", pose: "wave" },
];

export interface Frame {
  pos: V3;
  via: V3 | null;
  look: V3;
  fov: number;
  /** lens shift: moves the subject right (x) or down (y) so text has clear space */
  shiftX: number;
  shiftY: number;
  character: { x: number; feet: number; height: number } | null;
}

/** Re-frames a waypoint for the screen shape */
export function frameFor(shot: Shot, aspect: number): Frame {
  const via = shot.via ?? null;
  if (aspect < 0.95) {
    const pull = 1.14;
    const pos = shot.look.map((v, i) => v + (shot.pos[i] - v) * pull) as V3;
    return {
      pos, via, look: shot.look, fov: Math.min(76, shot.fov + 15), shiftX: 0,
      // title shots push the scene down below the heading; panel shots lift it above the reading panel
      shiftY: shot.id === "e4-intro" ? 0.25 : shot.id === "e6-intro" ? 0.2 : shot.id === "e1-quote" ? 0.38 : shot.kind === "title" ? 0.14 : -0.24,
      // Reading panels fill a phone screen, so the character only appears on title shots
      character: shot.pose && shot.kind === "title" && shot.id !== "e4-intro" ? shot.id === "e1-wide"
        ? { x: 0, feet: -0.5, height: 0.33 } // stands above the opening quote and buttons
        : { x: 0, feet: -0.92, height: shot.id === "e6-intro" ? 0.33 : aspect < 0.58 ? 0.48 : 0.4 } : null,
    };
  }
  // the product city is framed wider so its structures sit between the two panels
  const pull = shot.episode === 3 && shot.kind === "panel" ? 1.26 : 1;
  const pos = shot.look.map((v, i) => v + (shot.pos[i] - v) * pull) as V3;
  return {
    pos, via, look: shot.look, fov: shot.fov, shiftX: shot.sx, shiftY: shot.sy ?? 0,
    character: shot.pose && shot.stand ? { x: shot.stand[0], feet: -0.95, height: shot.stand[1] } : null,
  };
}
