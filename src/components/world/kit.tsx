"use client";

/* Shared building blocks: one ticker for every animation, toon materials, painted textures */

import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { Merged } from "./Merged";
import type { V3 } from "./shots";

export type Tick = (time: number, cameraZ: number) => void;

export interface WorldState {
  ticks: Set<Tick>;
  time: { value: number };
  /** the offscreen target the scene is drawn into, when the lens is active */
  target: THREE.WebGLRenderTarget | null;
  /** nothing is drawn until the shaders are prepared */
  ready: boolean;
  /** set when even the lowest resolution cannot keep up */
  lowPower: boolean;
  /** where along the road the visitor arrives */
  startZ: number;
}

export const WorldContext = createContext<WorldState | null>(null);
const RegionContext = createContext<RefObject<THREE.Group | null> | null>(null);

/** Registers an animation with the single director loop instead of starting another one */
export function useTick(tick: Tick) {
  const world = useContext(WorldContext)!;
  const region = useContext(RegionContext);
  const latest = useRef(tick);
  useEffect(() => {
    latest.current = tick;
  });
  useEffect(() => {
    const run: Tick = (t, z) => {
      if (region?.current?.visible === false) return;
      latest.current(t, z);
    };
    world.ticks.add(run);
    return () => {
      world.ticks.delete(run);
    };
  }, [world, region]);
}

export const useWorld = () => useContext(WorldContext)!;

/** A part of the world that is only drawn while the camera is nearby, and only built when first needed */
export function Region({ z, reach = 170, children }: { z: number; reach?: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const world = useContext(WorldContext)!;
  const near = (cameraZ: number) => cameraZ - z < reach && z - cameraZ < 70;
  // areas out of sight at the start are built later, by the warm-up or by the camera reaching them
  const [mounted, setMounted] = useState(() => near(world.startZ));
  useTick((_, cameraZ) => {
    if (!ref.current) return;
    ref.current.visible = near(cameraZ);
    if (ref.current.visible && !mounted) setMounted(true);
  });
  useEffect(() => {
    ref.current!.userData.mount = () => setMounted(true);
    ref.current!.userData.mounted = mounted;
  }, [mounted]);
  useEffect(() => {
    const group = ref.current!;
    group.userData.region = true;
    group.userData.z = z;
    const update = group.updateMatrixWorld;
    group.updateMatrixWorld = function (force?: boolean) {
      if (this.visible) update.call(this, force);
    };
    return () => {
      group.updateMatrixWorld = update;
    };
  }, [z]);
  return (
    <group ref={ref}>
      <RegionContext.Provider value={ref}>
        {mounted && <Merged>{children}</Merged>}
      </RegionContext.Provider>
    </group>
  );
}

export function Mover({ children, position, spin = 0, bob = 0, phase = 0, innerRef }: { children: ReactNode; position: V3; spin?: number; bob?: number; phase?: number; innerRef?: RefObject<THREE.Group | null> }) {
  const own = useRef<THREE.Group>(null);
  const ref = innerRef ?? own;
  useTick((t) => {
    if (!ref.current) return;
    ref.current.rotation.y = t * spin + phase;
    ref.current.position.y = position[1] + Math.sin(t * 0.8 + phase) * bob;
  });
  return (
    <group ref={ref} position={position} userData={{ dynamic: true }}>
      <Merged>{children}</Merged>
    </group>
  );
}

const cache = new Map<string, THREE.Texture>();
function canvasTexture(key: string, width: number, height: number, paint: (c: CanvasRenderingContext2D) => void) {
  let texture = cache.get(key);
  if (!texture) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    paint(canvas.getContext("2d")!);
    texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    cache.set(key, texture);
  }
  return texture;
}

export const random = (seed: number) => {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** A clump of hand-dabbed leaves */
export const leafTexture = () =>
  canvasTexture("leaves", 256, 256, (c) => {
    for (let i = 0; i < 520; i++) {
      const a = random(i) * Math.PI * 2;
      const r = Math.sqrt(random(i + 900)) * 108;
      const x = 128 + Math.cos(a) * r;
      const y = 128 + Math.sin(a) * r * 0.82;
      const shade = Math.round(150 + (128 - y) * 0.55 + random(i + 40) * 55);
      c.fillStyle = `rgb(${shade},${shade},${shade})`;
      c.beginPath();
      c.ellipse(x, y, 11 + random(i + 7) * 7, 6 + random(i + 8) * 3, random(i + 9) * 3.14, 0, Math.PI * 2);
      c.fill();
    }
  });

export const cloudTexture = () =>
  canvasTexture("cloud", 512, 256, (c) => {
    for (let i = 0; i < 46; i++) {
      const x = 90 + random(i + 3) * 332;
      const y = 150 - random(i + 5) * 70 * Math.sin(((x - 60) / 400) * Math.PI);
      const r = 28 + random(i + 11) * 46;
      const g = c.createRadialGradient(x, y - r * 0.3, 0, x, y, r);
      g.addColorStop(0, "rgba(255,255,255,0.8)");
      g.addColorStop(0.6, "rgba(235,235,245,0.4)");
      g.addColorStop(1, "rgba(220,220,240,0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });

export const labelTexture = (kicker: string, text: string) =>
  canvasTexture(`label-${kicker}-${text}`, 768, 220, (c) => {
    const font = getComputedStyle(document.body).getPropertyValue("--font-title") || "sans-serif";
    c.fillStyle = "rgba(14,9,24,0.84)";
    c.fillRect(0, 0, 768, 220);
    c.fillStyle = "#ff8a4c";
    c.fillRect(0, 0, 14, 220);
    c.font = `34px ${font}, sans-serif`;
    c.fillText(kicker, 48, 74);
    c.fillStyle = "#fff6ea";
    let size = 54;
    do c.font = `${size--}px ${font}, sans-serif`;
    while (c.measureText(text).width > 680 && size > 24);
    c.fillText(text, 48, 156);
  });

export function Label({ kicker, text, position, width = 6 }: { kicker: string; text: string; position: V3; width?: number }) {
  return (
    <mesh position={position}>
      <planeGeometry args={[width, (width * 220) / 768]} />
      {/* held just under the bloom threshold, so sign lettering stays crisp instead of glowing */}
      <meshBasicMaterial map={labelTexture(kicker, text)} color="#d9d9d9" transparent toneMapped={false} />
    </mesh>
  );
}

let gradient: THREE.DataTexture | null = null;
export function toonRamp() {
  if (!gradient) {
    gradient = new THREE.DataTexture(new Uint8Array([105, 170, 255]), 3, 1, THREE.RedFormat);
    gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
}

export function Toon({ color, glow = 0 }: { color: string; glow?: number }) {
  return <meshToonMaterial color={color} gradientMap={toonRamp()} emissive={color} emissiveIntensity={glow} />;
}

export function Solid({ color, glow, outline = true, children, ...props }: { color: string; glow?: number; outline?: boolean; children: ReactNode; position?: V3; rotation?: V3; scale?: number | V3 }) {
  return (
    <mesh {...props}>
      {children}
      <Toon color={color} glow={glow} />
      {outline && <Outlines thickness={0.05} color="#150c22" />}
    </mesh>
  );
}

export function Block({ size, ...props }: { size: V3; color: string; glow?: number; outline?: boolean; position?: V3; rotation?: V3 }) {
  return (
    <Solid {...props}>
      <boxGeometry args={size} />
    </Solid>
  );
}
