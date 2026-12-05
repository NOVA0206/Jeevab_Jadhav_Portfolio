"use client";

/* Scroll-driven 3D story: one toon-shaded set per episode, assembled as the camera arrives */

import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";

export interface Journey {
  /** 0..6, whole numbers while a scene is on screen, fractions while flying between scenes */
  chapter: number;
  /** 0..1 progress through the current scene, drives rotation while scrolling */
  local: number;
}

interface WorldProps {
  journeyRef: RefObject<Journey>;
  still: boolean;
  dpr: [number, number];
  projectIndex: number;
  layerIndex: number;
  capabilityIndex: number;
}

const GAP = 30;
const INK = "#140a24";
const C = { orange: "#ff8a2a", pink: "#ff5f9e", violet: "#8b6cff", cyan: "#4fd8ff", gold: "#ffd24a", green: "#5fe0a0", white: "#fff7ef", dark: "#2d2350", red: "#e8423f" };

const Ctx = createContext<{ journeyRef: RefObject<Journey>; still: boolean } | null>(null);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => t * t * (3 - 2 * t);

let gradient: THREE.DataTexture | null = null;
function toonGradient() {
  if (!gradient) {
    gradient = new THREE.DataTexture(new Uint8Array([90, 170, 255]), 3, 1, THREE.RedFormat);
    gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
    gradient.needsUpdate = true;
  }
  return gradient;
}

function Toon({ color, glow = 0 }: { color: string; glow?: number }) {
  return <meshToonMaterial color={color} gradientMap={toonGradient()} emissive={color} emissiveIntensity={glow} />;
}

type V3 = [number, number, number];

function Shape({ color, glow, children, ...props }: { color: string; glow?: number; children: ReactNode; position?: V3; rotation?: V3; scale?: number | V3 }) {
  return (
    <mesh {...props}>
      {children}
      <Toon color={color} glow={glow} />
      <Outlines thickness={0.045} color={INK} />
    </mesh>
  );
}

const Box = ({ size, ...p }: { size: V3; color: string; glow?: number; position?: V3; rotation?: V3 }) => (
  <Shape {...p}><boxGeometry args={size} /></Shape>
);

/** A prop that flies in from a scattered position, floats, and turns as the visitor scrolls */
function Piece({ set, seed, at, spin = 0, turn = 0, active = false, children }: { set: number; seed: number; at: V3; spin?: number; turn?: number; active?: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const world = useContext(Ctx)!;
  const scatter = useMemo(() => {
    const a = seed * 2.399;
    return [Math.cos(a) * 11, Math.sin(a * 1.7) * 8, ((seed % 5) - 2) * 4];
  }, [seed]);

  useFrame(({ clock }, delta) => {
    const g = ref.current;
    if (!g) return;
    const j = world.journeyRef.current;
    const f = ease(clamp(1 - Math.abs(j.chapter - set)));
    const away = world.still ? 0 : 1 - f;
    const t = world.still ? 0 : clock.elapsedTime;
    g.position.set(at[0] + scatter[0] * away, at[1] + scatter[1] * away + Math.sin(t * 1.3 + seed) * 0.18, at[2] + scatter[2] * away);
    g.rotation.y = t * spin + (world.still ? 0 : j.local * turn * Math.PI * 2) + away * 4;
    g.rotation.z = away * 2 + Math.sin(t * 0.8 + seed) * 0.04;
    const target = (world.still ? 1 : 0.15 + 0.85 * f) * (active ? 1.35 : 1);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, target, 8, delta));
  });

  return <group ref={ref}>{children}</group>;
}

function SceneSet({ index, children }: { index: number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const world = useContext(Ctx)!;
  const aspect = useThree((s) => s.size.width / s.size.height);
  useFrame(() => {
    if (ref.current) ref.current.visible = Math.abs(world.journeyRef.current.chapter - index) < 0.98;
  });
  return (
    <group ref={ref} position={[0, 0, -index * GAP]} scale={Math.min(1, Math.max(0.5, aspect / 1.5))}>
      {children}
    </group>
  );
}

function Torii() {
  return (
    <group>
      <Box size={[0.45, 5, 0.45]} position={[-2.4, 0, 0]} color={C.red} />
      <Box size={[0.45, 5, 0.45]} position={[2.4, 0, 0]} color={C.red} />
      <Box size={[6.8, 0.45, 0.65]} position={[0, 2.7, 0]} color={C.red} />
      <Box size={[7.4, 0.25, 0.75]} position={[0, 3.05, 0]} color={C.dark} />
      <Box size={[5.4, 0.3, 0.4]} position={[0, 1.7, 0]} color={C.red} />
    </group>
  );
}

function Island({ color }: { color: string }) {
  return (
    <group>
      <Shape color={color} position={[0, 0.2, 0]}><cylinderGeometry args={[1.1, 1.1, 0.35, 7]} /></Shape>
      <Shape color={C.dark} position={[0, -0.6, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[1.05, 1.4, 7]} /></Shape>
      <Shape color={C.pink} position={[0.15, 1.05, 0]}><icosahedronGeometry args={[0.55, 0]} /></Shape>
      <Box size={[0.14, 0.6, 0.14]} position={[0.15, 0.6, 0]} color="#8a5a3b" />
    </group>
  );
}

function Computer() {
  return (
    <group>
      <Box size={[3.8, 2.5, 0.25]} color={C.dark} />
      <Box size={[3.4, 2.1, 0.05]} position={[0, 0, 0.17]} color="#16213f" />
      {[0.65, 0.25, -0.15, -0.55].map((y, i) => (
        <Box key={y} size={[2.3 - (i % 3) * 0.55, 0.14, 0.05]} position={[-0.4 + (i % 2) * 0.25, y, 0.23]} color={[C.cyan, C.green, C.orange, C.pink][i]} glow={0.8} />
      ))}
      <Box size={[0.4, 0.8, 0.25]} position={[0, -1.6, 0]} color={C.white} />
      <Box size={[1.8, 0.18, 1]} position={[0, -2.05, 0]} color={C.white} />
    </group>
  );
}

function Book({ color }: { color: string }) {
  return (
    <group rotation={[0.3, 0, 0.2]}>
      <Box size={[1.2, 0.32, 1.6]} color={color} />
      <Box size={[1.1, 0.22, 1.5]} position={[0.08, 0, 0]} color={C.white} />
    </group>
  );
}

function DealCard({ color }: { color: string }) {
  return (
    <group>
      <Box size={[1.4, 1.9, 0.1]} color={C.white} />
      <Box size={[1.1, 0.4, 0.04]} position={[0, 0.55, 0.08]} color={color} />
      <Box size={[1.1, 0.1, 0.04]} position={[0, 0, 0.08]} color={C.dark} />
      <Box size={[0.8, 0.1, 0.04]} position={[-0.15, -0.28, 0.08]} color={C.dark} />
      <Shape color={color} position={[0.35, -0.65, 0.1]}><sphereGeometry args={[0.16, 16, 16]} /></Shape>
    </group>
  );
}

function Chain() {
  return (
    <group>
      {[-0.9, 0, 0.9].map((x, i) => (
        <Shape key={x} color={i === 1 ? C.gold : C.violet} position={[x, 0, 0]} rotation={[i % 2 ? Math.PI / 2 : 0, 0, 0]}><torusGeometry args={[0.65, 0.18, 12, 28]} /></Shape>
      ))}
    </group>
  );
}

function Magnifier() {
  return (
    <group rotation={[0, 0, 0.7]}>
      <Shape color={C.gold}><torusGeometry args={[0.95, 0.17, 14, 40]} /></Shape>
      <mesh><circleGeometry args={[0.9, 32]} /><meshBasicMaterial color={C.cyan} transparent opacity={0.35} side={THREE.DoubleSide} /></mesh>
      <Shape color={C.dark} position={[0, -1.75, 0]}><cylinderGeometry args={[0.18, 0.18, 1.4, 12]} /></Shape>
    </group>
  );
}

function Sheets() {
  return (
    <group rotation={[0.35, 0, 0]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={i} size={[2, 0.2, 1.5]} position={[(i % 2) * 0.18, i * 0.38 - 0.8, 0]} rotation={[0, i * 0.14, 0]} color={i === 4 ? C.green : C.white} />
      ))}
    </group>
  );
}

function Network() {
  const nodes: V3[] = [[0, 1.2, 0], [-1.2, -0.6, 0.3], [1.2, -0.6, -0.3], [0, 0, 1]];
  return (
    <group>
      <Shape color={C.orange} glow={0.4}><icosahedronGeometry args={[0.55, 0]} /></Shape>
      {nodes.map((p, i) => (
        <Shape key={i} color={C.cyan} position={p}><sphereGeometry args={[0.28, 16, 16]} /></Shape>
      ))}
      <Shape color={C.white} rotation={[1.2, 0, 0]}><torusGeometry args={[1.6, 0.05, 8, 48]} /></Shape>
    </group>
  );
}

/** Endless ambience: petals and sparks all along the flight path */
function Sparks({ still }: { still: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => Array.from({ length: 260 }, (_, i) => {
    const r = (k: number) => { const v = Math.sin((i + 1) * k) * 43758.5453; return v - Math.floor(v); };
    const x = (r(12.98) - 0.5) * 30;
    return { x: x + Math.sign(x) * 2, y: (r(78.23) - 0.5) * 18, z: 12 - r(45.16) * (GAP * 6 + 20), s: 0.04 + r(9.7) * 0.1 };
  }), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const lastZ = useRef(11);
  const stretch = useRef(1);

  useFrame(({ clock, camera }, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const speed = Math.abs(camera.position.z - lastZ.current) / Math.max(delta, 0.001);
    lastZ.current = camera.position.z;
    stretch.current = THREE.MathUtils.damp(stretch.current, still ? 1 : 1 + Math.min(speed, 60) * 0.5, 7, delta);
    const t = still ? 0 : clock.elapsedTime;
    items.forEach((p, i) => {
      dummy.position.set(p.x + Math.sin(t * 0.5 + i) * 0.5, p.y + Math.cos(t * 0.4 + i) * 0.5, p.z);
      dummy.rotation.set(stretch.current > 2 ? 0 : t + i, stretch.current > 2 ? 0 : t * 0.7 + i, 0);
      dummy.scale.set(p.s, p.s, p.s * stretch.current);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} frustumCulled={false}>
      <octahedronGeometry args={[1, 0]} />
      <meshBasicMaterial color={C.orange} />
    </instancedMesh>
  );
}

function Camera({ journeyRef, still }: { journeyRef: RefObject<Journey>; still: boolean }) {
  const pointer = useRef({ x: 0, y: 0 });
  const smooth = useRef(0);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: 1 - (e.clientY / window.innerHeight) * 2 };
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useFrame(({ camera, clock }, delta) => {
    const { chapter, local } = journeyRef.current;
    smooth.current = still ? Math.round(chapter) : THREE.MathUtils.damp(smooth.current, chapter, 5, delta);
    const j = smooth.current;
    const flight = still ? 0 : Math.sin((j - Math.floor(j)) * Math.PI); // 0 at a scene, 1 mid-flight
    const side = Math.floor(j) % 2 ? -1 : 1;
    const orbit = still ? 0 : (local - 0.5) * 5;
    const px = still ? 0 : pointer.current.x;
    const py = still ? 0 : pointer.current.y;
    camera.position.set(
      orbit + flight * 6 * side + px * 1.4,
      flight * 2.5 + py * 0.9 + (still ? 0 : Math.sin(clock.elapsedTime * 0.6) * 0.15),
      11 - j * GAP - (still ? 0 : local * 1.6)
    );
    camera.lookAt(px * 0.3, 0, -j * GAP - flight * 8);
    camera.rotation.z += flight * 0.22 * side;
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = 50 + flight * 26;
    cam.updateProjectionMatrix();
  });
  return null;
}

function Sets({ projectIndex, layerIndex, capabilityIndex }: Pick<WorldProps, "projectIndex" | "layerIndex" | "capabilityIndex">) {
  const palette = [C.orange, C.pink, C.violet, C.cyan, C.green, C.gold];
  const projects = [<Sheets key="a" />, <Chain key="b" />, <Magnifier key="c" />, <Network key="d" />];
  const spots: V3[] = [[-5, 1.4, 0], [-1.8, -1.5, 1], [1.8, 1.5, 1], [5, -1.3, 0]];
  return (
    <>
      {/* 1. The entry gate */}
      <SceneSet index={0}>
        <Piece set={0} seed={1} at={[3.2, -0.4, -5]} turn={0.15}><Torii /></Piece>
        <Piece set={0} seed={2} at={[-10.5, -4.4, -6]} spin={0.15}><Island color={C.green} /></Piece>
        <Piece set={0} seed={3} at={[7.6, 2.4, -4]} spin={-0.2}><Island color={C.violet} /></Piece>
        <Piece set={0} seed={4} at={[-2.2, 5.4, -8]} spin={0.6}><Shape color={C.gold} glow={0.5}><octahedronGeometry args={[0.8, 0]} /></Shape></Piece>
      </SceneSet>

      {/* 2. Origin: computer science */}
      <SceneSet index={1}>
        <Piece set={1} seed={5} at={[0, 0.2, 0]} turn={0.18}><Computer /></Piece>
        <Piece set={1} seed={6} at={[-4.6, 1.2, 0]} spin={0.7}><Book color={C.pink} /></Piece>
        <Piece set={1} seed={7} at={[4.6, -1.2, 0.5]} spin={-0.6}><Book color={C.cyan} /></Piece>
        <Piece set={1} seed={8} at={[4.2, 2, -1]} spin={0.9}><Box size={[1, 1, 1]} color={C.violet} /></Piece>
        <Piece set={1} seed={9} at={[-4, -2, 1]} spin={1.1}><Box size={[0.8, 0.8, 0.8]} color={C.orange} /></Piece>
      </SceneSet>

      {/* 3. DealZebra: deal cards orbiting a matchmaking core */}
      <SceneSet index={2}>
        <Piece set={2} seed={10} at={[0, 0, 0]} spin={0.4} turn={1}>
          <Shape color={C.orange} glow={0.35}><icosahedronGeometry args={[1.25, 0]} /></Shape>
          <Shape color={C.white} rotation={[1.35, 0.2, 0]}><torusGeometry args={[2.1, 0.07, 8, 60]} /></Shape>
        </Piece>
        {palette.map((color, i) => {
          const a = (i / palette.length) * Math.PI * 2;
          return (
            <Piece key={color} set={2} seed={11 + i} at={[Math.cos(a) * 4.8, Math.sin(a) * 2.7, Math.sin(a * 2) * 1.2]} turn={0.5} active={i === layerIndex}>
              <DealCard color={color} />
            </Piece>
          );
        })}
      </SceneSet>

      {/* 4. Forged creations */}
      <SceneSet index={3}>
        {projects.map((node, i) => (
          <Piece key={i} set={3} seed={20 + i} at={spots[i]} spin={0.35} turn={0.4} active={i === projectIndex}>{node}</Piece>
        ))}
      </SceneSet>

      {/* 5. Four techniques: elemental orbs */}
      <SceneSet index={4}>
        <Piece set={4} seed={30} at={[0, 0, -1]} spin={0.5} turn={1}><Shape color={C.dark}><torusKnotGeometry args={[1, 0.3, 90, 14]} /></Shape></Piece>
        {[C.orange, C.cyan, C.green, C.pink].map((color, i) => (
          <Piece key={color} set={4} seed={31 + i} at={[(i % 2 ? 1 : -1) * 4, (i < 2 ? 1 : -1) * 1.9, 0]} spin={1} active={i === capabilityIndex}>
            <Shape color={color} glow={0.45}><sphereGeometry args={[0.85, 28, 28]} /></Shape>
            <Shape color={C.white} rotation={[1.1 + i, 0.4, 0]}><torusGeometry args={[1.35, 0.05, 8, 40]} /></Shape>
          </Piece>
        ))}
      </SceneSet>

      {/* 6. Four forms: crystals rising */}
      <SceneSet index={5}>
        {[C.violet, C.cyan, C.orange, C.gold].map((color, i) => (
          <Piece key={color} set={5} seed={40 + i} at={[(i - 1.5) * 3, i % 2 ? 0.5 : -0.5, 0]} spin={0.6} turn={0.6}>
            <Shape color={color} glow={0.3} scale={[1, 2.3, 1]}><octahedronGeometry args={[0.95, 0]} /></Shape>
            <Shape color={C.dark} position={[0, -2.7, 0]}><cylinderGeometry args={[0.9, 1.15, 0.45, 6]} /></Shape>
          </Piece>
        ))}
      </SceneSet>

      {/* 7. The next arc: a portal */}
      <SceneSet index={6}>
        <Piece set={6} seed={50} at={[0, 0, -1]} turn={0.2}>
          <Shape color={C.orange} glow={0.6}><torusGeometry args={[3.6, 0.28, 18, 80]} /></Shape>
          <Shape color={C.violet} glow={0.4}><torusGeometry args={[2.8, 0.1, 10, 70]} /></Shape>
          <mesh><circleGeometry args={[2.75, 60]} /><meshBasicMaterial color={C.pink} transparent opacity={0.22} /></mesh>
        </Piece>
        {palette.map((color, i) => {
          const a = (i / palette.length) * Math.PI * 2;
          return (
            <Piece key={color} set={6} seed={51 + i} at={[Math.cos(a) * 5.4, Math.sin(a) * 3.2, 0]} spin={1.2}>
              <Shape color={color} glow={0.5}><tetrahedronGeometry args={[0.5, 0]} /></Shape>
            </Piece>
          );
        })}
      </SceneSet>
    </>
  );
}

export default function StoryWorld({ journeyRef, still, dpr, ...selection }: WorldProps) {
  const value = useMemo(() => ({ journeyRef, still }), [journeyRef, still]);
  return (
    <Canvas dpr={dpr} camera={{ position: [0, 0, 11], fov: 50, near: 0.1, far: 90 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[4, 6, 8]} intensity={2.2} />
      <directionalLight position={[-6, -3, 2]} intensity={0.8} color={C.violet} />
      <Ctx.Provider value={value}>
        <Camera journeyRef={journeyRef} still={still} />
        <Sparks still={still} />
        <Sets {...selection} />
      </Ctx.Provider>
    </Canvas>
  );
}
