"use client";

/* The seven episode locations, all standing in the same world */

import { useMemo, useRef } from "react";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { DEALZEBRA_CASE_STUDIES, PROJECTS } from "@/data/portfolio";
import { Block, Label, Mover, Region, Solid, random, useTick, useWorld } from "./kit";
import { Puffs, groundHeight, type Billboard } from "./Environment";
import { FORMS, MILESTONES, MODULES, PROJECT_SITES, at, pathX, type V3 } from "./shots";

const C = { orange: "#ff8a3d", gold: "#ffcf5a", pink: "#ff7aa8", cyan: "#4fd8ff", green: "#6be3a6", violet: "#9a7bff", stone: "#8d8296", dark: "#231a3c", white: "#fff3e2", wood: "#5b3a2e" };

/* ---------- trees ---------- */
function forest() {
  const trunks: { p: V3; h: number; r: number }[] = [];
  const leaves: Billboard[] = [];
  const tree = (x: number, z: number, h: number, r: number, colors: string[], seed: number, puffs: number, spread: number) => {
    const y = groundHeight(x, z);
    trunks.push({ p: [x, y + h / 2, z], h, r });
    for (let i = 0; i < puffs; i++) {
      const k = seed * 31 + i;
      leaves.push({
        position: [x + (random(k) - 0.5) * spread, y + h + (random(k + 1) - 0.35) * spread * 0.6, z + (random(k + 2) - 0.5) * spread * 0.7],
        size: spread * (0.42 + random(k + 3) * 0.3),
        color: colors[i % colors.length],
      });
    }
  };
  const zones: [number, number, number, string[]][] = [
    [30, -95, 30, ["#3f7a3c", "#5f9a44", "#a3a94a"]],
    [-95, -200, 22, ["#2d5f86", "#4f7fb8", "#8f7fd8"]],
    [-200, -350, 20, ["#b86a4a", "#d98a4a", "#8a8a4a"]],
    [-825, -930, 18, ["#c8662f", "#e8933c", "#8a4a40"]],
  ];
  zones.forEach(([from, to, count, colors], zone) => {
    for (let i = 0; i < count; i++) {
      const k = zone * 500 + i * 13;
      const z = from - random(k) * (from - to);
      const x = pathX(z) + (i % 2 ? 1 : -1) * (13 + random(k + 1) * 22);
      tree(x, z, 3.5 + random(k + 2) * 4, 0.35, colors, k, 7, 5 + random(k + 4) * 3);
    }
  });
  // The great tree and its neighbour: they sweep across the lens and hide the step into episode 2
  tree(pathX(-62) + 4.6, -62, 7, 1.5, ["#3f7a3c", "#5f9a44", "#b9a84c"], 9001, 60, 13);
  tree(pathX(-70) - 6.5, -70, 5, 0.8, ["#35663a", "#4f8a40"], 9002, 30, 9);
  return { trunks, leaves };
}

export function Forest() {
  const { trunks, leaves } = useMemo(forest, []);
  const groups = useMemo(() => [leaves.filter((l) => l.position[2] > -400), leaves.filter((l) => l.position[2] < -400)], [leaves]);
  return (
    <>
      {trunks.map((t, i) => (
        <mesh key={i} position={t.p}>
          <cylinderGeometry args={[t.r * 0.65, t.r, t.h, 8]} />
          <meshLambertMaterial color={C.wood} />
        </mesh>
      ))}
      {groups.map((items, i) => <Puffs key={i} items={items} kind="leaves" />)}
    </>
  );
}

export function Clouds() {
  const items = useMemo(() => {
    const out: Billboard[] = [];
    for (let i = 0; i < 70; i++) {
      const z = 20 - random(i + 70) * 940;
      out.push({ position: [(i % 2 ? 1 : -1) * (30 + random(i + 71) * 70), 22 + random(i + 72) * 30, z], size: 22 + random(i + 73) * 26, color: z < -330 && z > -700 ? "#5a6a9a" : "#ffd9c8" });
    }
    // the bank the camera cranes through on the way to episode 6
    for (let i = 0; i < 90; i++) out.push({ position: [pathX(-702) + (random(i + 200) - 0.5) * 70, 12 + random(i + 201) * 34, -690 - random(i + 202) * 24], size: 10 + random(i + 203) * 14, color: "#d8caff" });
    // a soft sea of cloud under the islands
    for (let i = 0; i < 40; i++) out.push({ position: [pathX(-775) + (random(i + 400) - 0.5) * 90, 0.5 + random(i + 401) * 2, -735 - random(i + 402) * 75], size: 16 + random(i + 403) * 14, color: "#a890e0" });
    return out;
  }, []);
  return <Puffs items={items} kind="clouds" />;
}

/* ---------- episode 1: the gateway to the road ---------- */
function Torii({ z, scale = 1 }: { z: number; scale?: number }) {
  return (
    <group position={[pathX(z), 0, z]} scale={scale}>
      <Block size={[0.6, 8, 0.6]} position={[-4, 4, 0]} color="#d8483c" />
      <Block size={[0.6, 8, 0.6]} position={[4, 4, 0]} color="#d8483c" />
      <Block size={[11, 0.6, 0.9]} position={[0, 8.2, 0]} color="#d8483c" />
      <Block size={[12, 0.35, 1.05]} position={[0, 8.75, 0]} color={C.dark} />
      <Block size={[8.8, 0.4, 0.5]} position={[0, 6.7, 0]} color="#d8483c" />
    </group>
  );
}

function Lantern({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <Block size={[0.22, 1.5, 0.22]} position={[0, 0.75, 0]} color={C.stone} outline={false} />
      <Block size={[0.62, 0.62, 0.62]} position={[0, 1.8, 0]} color={C.gold} glow={1.1} />
      <Solid color={C.dark} position={[0, 2.35, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.68, 0.5, 4]} /></Solid>
    </group>
  );
}

/* ---------- episode 2: curiosity ---------- */
function Book({ color }: { color: string }) {
  return (
    <group rotation={[0.35, 0, 0.18]}>
      <Block size={[1.8, 0.16, 2.4]} position={[0, 0.24, 0]} color={color} />
      <Block size={[1.65, 0.34, 2.25]} position={[0.06, 0, 0]} color={C.white} />
      <Block size={[1.8, 0.16, 2.4]} position={[0, -0.24, 0]} color={color} />
    </group>
  );
}

function Crystal({ position, color, s = 1 }: { position: V3; color: string; s?: number }) {
  return (
    <group position={position} scale={s}>
      <Solid color={color} glow={0.45} scale={[1, 2.4, 1]}><octahedronGeometry args={[0.8, 0]} /></Solid>
      <Solid color={color} glow={0.35} position={[0.9, -0.7, 0.2]} rotation={[0, 0, -0.35]} scale={[0.6, 1.5, 0.6]}><octahedronGeometry args={[0.8, 0]} /></Solid>
    </group>
  );
}

function Bridge({ z }: { z: number }) {
  return (
    <group>
      {Array.from({ length: 13 }, (_, i) => {
        const zz = z + 18 - i * 3;
        const lift = Math.sin((i / 12) * Math.PI) * 0.9;
        return (
          <group key={i} position={[pathX(zz), lift, zz]}>
            <Block size={[0.3, 1.4, 0.3]} position={[-2.4, 0.7, 0]} color="#b8503f" />
            <Block size={[0.3, 1.4, 0.3]} position={[2.4, 0.7, 0]} color="#b8503f" />
            <Block size={[0.22, 0.2, 3.1]} position={[-2.4, 1.45, 0]} color="#d8604a" outline={false} />
            <Block size={[0.22, 0.2, 3.1]} position={[2.4, 1.45, 0]} color="#d8604a" outline={false} />
          </group>
        );
      })}
    </group>
  );
}

/** Pulses of light climbing along a route: knowledge turning into data */
function Stream({ points, color, count = 14, speed = 0.12, size = 0.22 }: { points: V3[]; color: string; count?: number; speed?: number; size?: number }) {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), [points]);
  const ref = useRef<THREE.Group>(null);
  useTick((t) => {
    ref.current?.children.forEach((child, i) => {
      curve.getPointAt((i / count + t * speed) % 1, child.position);
      child.rotation.set(t * 2 + i, t + i, 0);
    });
  });
  const line = useMemo(() => curve.getPoints(80), [curve]);
  return (
    <>
      <Line points={line} color={color} lineWidth={1.4} transparent opacity={0.5} />
      <group ref={ref}>
        {Array.from({ length: count }, (_, i) => (
          <mesh key={i}><octahedronGeometry args={[size, 0]} /><meshBasicMaterial color={color} toneMapped={false} /></mesh>
        ))}
      </group>
    </>
  );
}

const PATHWAY: V3[] = [at(-132, -9, 2), at(-150, 6, 7), at(-168, -5, 4), at(-188, 3, 6), at(-212, -2, 2), at(-235, 0, 1)];

function Grove() {
  return (
    <>
      <Mover position={at(-141, 8.5, 5.4)} spin={0.25} bob={0.4}><group scale={0.75}><Book color={C.pink} /></group></Mover>
      <Mover position={at(-147, 11, 8.4)} spin={-0.2} bob={0.5} phase={2}><group scale={0.75}><Book color={C.orange} /></group></Mover>
      <Mover position={at(-139, 11.5, 2.8)} spin={0.3} bob={0.3} phase={4}><group scale={0.65}><Book color={C.violet} /></group></Mover>
      {/* the blockchain side of the grove */}
      <Mover position={at(-155, -3.4, 4)} spin={0.35} bob={0.35}>
        {[-1.7, 0, 1.7].map((x, i) => (
          <group key={x} position={[x, i * 0.25, 0]}>
            <Block size={[1.1, 1.1, 1.1]} color={i === 1 ? C.cyan : C.violet} glow={0.35} />
            {i < 2 && <Block size={[0.7, 0.12, 0.12]} position={[0.85, 0.12, 0]} color={C.white} glow={1} outline={false} />}
          </group>
        ))}
      </Mover>
      <Crystal position={at(-128, -11, 1.4)} color={C.cyan} s={1.2} />
      <Crystal position={at(-160, 10, 1.6)} color={C.violet} s={1.5} />
      <Crystal position={at(-181, -9, 1.2)} color={C.cyan} />
      <Crystal position={at(-118, 10, 1)} color={C.pink} s={0.8} />
      <mesh position={at(-165, 0, 0.04)} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[24, 48]} />
        <meshStandardMaterial color="#2a4f9a" metalness={0.75} roughness={0.18} transparent opacity={0.82} />
      </mesh>
      <Bridge z={-165} />
      <Stream points={PATHWAY} color="#6ff0ff" count={26} speed={0.07} />
    </>
  );
}

/* ---------- episode 3: milestones ---------- */
const STAGES = ["Computer Science", "Blockchain", "AI Experiments", "Automation", "Product Building", "Ownership"];
const EMBLEMS = [
  <group key="cs"><Block size={[2.2, 1.5, 0.18]} color="#4a6fd0" glow={0.35} />{[0.35, 0, -0.35].map((y, i) => <Block key={y} size={[1.5 - i * 0.3, 0.12, 0.05]} position={[-0.15 + i * 0.1, y, 0.12]} color={[C.cyan, C.green, C.pink][i]} glow={1} outline={false} />)}</group>,
  <group key="chain">{[-0.75, 0, 0.75].map((x, i) => <Solid key={x} color={i === 1 ? C.gold : C.violet} position={[x, 0, 0]} rotation={[i % 2 ? Math.PI / 2 : 0, 0, 0]}><torusGeometry args={[0.55, 0.15, 10, 24]} /></Solid>)}</group>,
  <group key="ai"><Solid color={C.cyan} glow={0.5}><icosahedronGeometry args={[0.7, 0]} /></Solid><Solid color={C.white} rotation={[1.2, 0.2, 0]}><torusGeometry args={[1.25, 0.05, 8, 40]} /></Solid></group>,
  <group key="auto"><Solid color={C.orange} rotation={[0, 0, 0]}><torusGeometry args={[0.8, 0.28, 8, 8]} /></Solid><Solid color={C.gold} position={[1.1, 0.8, 0]}><torusGeometry args={[0.42, 0.16, 8, 7]} /></Solid></group>,
  <group key="build"><Block size={[0.8, 0.8, 0.8]} position={[-0.5, -0.4, 0]} color={C.pink} /><Block size={[0.8, 0.8, 0.8]} position={[0.42, -0.4, 0]} color={C.cyan} /><Block size={[0.8, 0.8, 0.8]} position={[-0.04, 0.45, 0]} color={C.gold} /></group>,
  <group key="own"><Solid color={C.gold} glow={0.55}><octahedronGeometry args={[0.9, 0]} /></Solid><Solid color={C.orange} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.2, 0.07, 8, 40]} /></Solid></group>,
];

function Journey() {
  return (
    <>
      {MILESTONES.map((m, i) => {
        const [x, , z] = m.subject;
        return (
          <group key={i}>
            <group position={[x, 0, z - 1]}>
              <Solid color={C.stone} position={[0, 0.9, 0]}><cylinderGeometry args={[1.5, 2, 1.8, 7]} /></Solid>
              <Block size={[0.5, 7, 0.5]} position={[m.side * 3.4, 3.5, -1]} color={C.stone} />
              <Block size={[4.4, 0.35, 0.35]} position={[m.side * 1.6, 7, -1]} color={C.stone} />
            </group>
            <Mover position={[x, 3.9, z - 1]} spin={0.4} bob={0.22} phase={i}>{EMBLEMS[i]}</Mover>
            <Label kicker={`MILESTONE 0${i + 1}`} text={STAGES[i]} position={[x, 6, z - 0.6]} width={5.4} />
            <pointLight position={[x, 4, z + 2]} color={C.orange} intensity={26} distance={13} />
          </group>
        );
      })}
    </>
  );
}

/** The great illuminated gate into the professional world */
function Gate({ z }: { z: number }) {
  return (
    <group position={[pathX(z), 0, z]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Block size={[3, 22, 3]} position={[s * 8, 11, 0]} color={C.dark} />
          <Block size={[0.3, 22, 0.3]} position={[s * 6.4, 11, 1.6]} color={C.gold} glow={1.4} outline={false} />
        </group>
      ))}
      <Block size={[24, 2.4, 3.4]} position={[0, 22, 0]} color={C.dark} />
      <Block size={[13, 0.3, 0.3]} position={[0, 20.6, 1.8]} color={C.gold} glow={1.4} outline={false} />
      <Mover position={[0, 15, 0]} spin={0.3}><Solid color={C.orange} glow={0.8}><octahedronGeometry args={[2, 0]} /></Solid></Mover>
    </group>
  );
}

/* ---------- episode 4: the DealCollab city ---------- */
function City({ from, to, count }: { from: number; to: number; count: number }) {
  const world = useWorld();
  const mesh = useMemo(() => {
    const material = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog]),
      vertexShader: /* glsl */ `

        varying vec3 vWorld; varying vec3 vNormalW;
#include <fog_pars_vertex>

        void main(){
          vec4 w = modelMatrix * instanceMatrix * vec4(position,1.0); vWorld = w.xyz; vNormalW = normal;
          vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;

#include <fog_vertex>

        }`,
      fragmentShader: /* glsl */ `

        uniform float uTime; varying vec3 vWorld; varying vec3 vNormalW;
#include <fog_pars_fragment>

        void main(){
          vec3 base = mix(vec3(0.035,0.05,0.13), vec3(0.09,0.13,0.3), clamp(vWorld.y/30.0,0.0,1.0));
          base *= 0.75 + 0.35*abs(vNormalW.x);
          vec2 g = vec2(vWorld.x + vWorld.z, vWorld.y) * vec2(1.05, 0.8);
          float h = fract(sin(dot(floor(g), vec2(12.9,78.2)))*43758.5);
          vec2 f = fract(g);
          float win = step(0.2,f.x)*step(f.x,0.75)*step(0.25,f.y)*step(f.y,0.7)*step(0.68,h)*(1.0-abs(vNormalW.y));
          vec3 light = mix(vec3(1.0,0.62,0.28), vec3(0.35,0.85,1.0), step(0.84,h));
          float flicker = 0.75 + 0.25*sin(uTime*0.8 + h*60.0);
          gl_FragColor = vec4(base + light*win*flicker*0.9, 1.0);

#include <colorspace_fragment>

#include <fog_fragment>

        }`,
      fog: true,
    });
    material.uniforms.uTime = world.time;
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), material, count);
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const k = i * 5.7 - from;
      const z = from - random(k) * (from - to);
      const h = 7 + Math.pow(random(k + 1), 2) * 34;
      const w = 3 + random(k + 2) * 4;
      o.position.set(pathX(z) + (i % 2 ? 1 : -1) * (17 + random(k + 3) * 38), h / 2, z);
      o.scale.set(w, h, w);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.frustumCulled = false;
    return m;
  }, [from, to, count, world]);
  return <primitive object={mesh} />;
}

function Card({ color, s = 1 }: { color: string; s?: number }) {
  return (
    <group scale={s}>
      <Block size={[1.5, 2, 0.1]} color="#e9f4ff" />
      <Block size={[1.2, 0.42, 0.05]} position={[0, 0.6, 0.09]} color={color} glow={0.6} outline={false} />
      {[0.05, -0.25, -0.55].map((y, i) => <Block key={y} size={[1.2 - i * 0.22, 0.1, 0.05]} position={[-i * 0.11, y, 0.09]} color={C.dark} outline={false} />)}
    </group>
  );
}

function Node({ position, color, r = 0.45 }: { position: V3; color: string; r?: number }) {
  return <Solid color={color} glow={0.55} position={position}><sphereGeometry args={[r, 20, 20]} /></Solid>;
}

/** A. Five kinds of mandate flowing into one workflow */
function Workflows() {
  const labels = ["Buy-Side", "Sell-Side", "Fundraising", "Debt", "Partnership"];
  return (
    <group position={MODULES[0]}>
      <Mover position={[0, 0, 0]} spin={0.5}><Solid color={C.orange} glow={0.6}><icosahedronGeometry args={[1.1, 0]} /></Solid></Mover>
      {labels.map((label, i) => {
        const a = (i / labels.length) * Math.PI * 2 + 1.57;
        const p: V3 = [Math.cos(a) * 4.6, Math.sin(a) * 3.1, 0];
        return (
          <group key={label}>
            <Line points={[p, [0, 0, 0]]} color={C.orange} lineWidth={1.5} transparent opacity={0.55} />
            <Node position={p} color={C.cyan} />
            <Label kicker="MANDATE" text={label} position={[p[0], p[1] - 0.95, 0.2]} width={2.9} />
          </group>
        );
      })}
    </group>
  );
}

/** B. Raw documents → extraction → LLM/RAG → structured data → DealCards */
function Pipeline() {
  const [x, y, z] = MODULES[1];
  const route = useMemo<V3[]>(() => [[x - 8, y - 1, z + 1], [x - 4, y + 0.5, z], [x, y, z - 1], [x + 4, y + 0.4, z - 1], [x + 8, y, z - 2]], [x, y, z]);
  return (
    <group position={[x * 0.22, y * 0.22, z * 0.22]} scale={0.78}>
      {[0, 1, 2].map((i) => (
        <Mover key={i} position={[x - 7.6 + i * 0.5, y - 1.4 + i * 1.2, z + 1 - i * 0.4]} bob={0.3} spin={0.25} phase={i}><Block size={[1.1, 1.45, 0.08]} color="#d9d2c4" /></Mover>
      ))}
      <Mover position={[x - 4, y + 0.5, z]} spin={0.8}><Solid color={C.violet} glow={0.4}><torusGeometry args={[1.35, 0.16, 8, 6]} /></Solid></Mover>
      <Mover position={[x, y, z - 1]} spin={0.6}><Solid color={C.cyan} glow={0.7}><icosahedronGeometry args={[1.35, 0]} /></Solid><Solid color={C.white} rotation={[1.3, 0, 0]}><torusGeometry args={[2.1, 0.05, 8, 48]} /></Solid></Mover>
      <group position={[x + 4, y + 0.4, z - 1]}>{[-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => <Block key={`${i}${j}`} size={[0.5, 0.5, 0.5]} position={[i * 0.65, j * 0.65, 0]} color={(i + j) % 2 ? C.green : C.cyan} glow={0.45} />))}</group>
      <Mover position={[x + 8, y, z - 2]} bob={0.4}><Card color={C.orange} s={1.2} /></Mover>
      <Stream points={route} color="#ffb45e" count={22} speed={0.16} size={0.17} />
      <Label kicker="PIPELINE" text="Documents → DealCards" position={[x, y - 3.4, z]} width={7} />
    </group>
  );
}

/** C. Two sides matched, with feedback travelling back */
function Matching() {
  const [x, y, z] = MODULES[2];
  const left = useMemo<V3[]>(() => [0, 1, 2, 3].map((i) => [x - 5, y - 3 + i * 2, z + random(i) * 2 - 1]), [x, y, z]);
  const right = useMemo<V3[]>(() => [0, 1, 2, 3].map((i) => [x + 5, y - 3 + i * 2, z + random(i + 9) * 2 - 1]), [x, y, z]);
  const accept = useMemo<V3[]>(() => [left[1], [x, y + 3, z + 1], right[2]], [left, right, x, y, z]);
  const reject = useMemo<V3[]>(() => [right[0], [x, y - 3.4, z + 1], left[2]], [left, right, x, y, z]);
  return (
    <>
      {left.map((p, i) => <Node key={i} position={p} color={C.cyan} />)}
      {right.map((p, i) => <Node key={i} position={p} color={C.pink} />)}
      {left.map((p, i) => <Line key={i} points={[p, right[(i + 1) % 4]]} color="#9fd8ff" lineWidth={1} transparent opacity={0.45} />)}
      <Stream points={accept} color="#6be3a6" count={8} speed={0.22} />
      <Stream points={reject} color="#ff7a7a" count={8} speed={0.18} />
      <Label kicker="FEEDBACK LOOP" text="Accept / Reject" position={[x, y - 5, z]} width={5.5} />
    </>
  );
}

/** D. An additive trust layer above the existing database */
function Trust() {
  const [x, y, z] = MODULES[3];
  return (
    <group position={[x, y, z]}>
      {[0, 1, 2].map((i) => <Solid key={i} color={C.violet} glow={0.2} position={[0, -3 + i * 0.85, 0]}><cylinderGeometry args={[2.6, 2.6, 0.6, 28]} /></Solid>)}
      {[-3.2, -1.05, 1.1, 3.25].map((bx, i) => (
        <Mover key={bx} position={[bx, 2 + (i % 2) * 0.35, 0]} spin={0.35} bob={0.18} phase={i}><Block size={[1.15, 1.15, 1.15]} color={C.cyan} glow={0.5} /></Mover>
      ))}
      <Line points={[[-3.2, 2.1, 0], [-1.05, 2.4, 0], [1.1, 2.1, 0], [3.25, 2.4, 0]]} color={C.white} lineWidth={2} />
      {[-2, 0, 2].map((lx) => <Line key={lx} points={[[lx, -1, 0], [lx, 1.4, 0]]} color={C.cyan} lineWidth={1.2} dashed dashSize={0.25} gapSize={0.18} />)}
      <Label kicker="POLYGON + IPFS" text="on top of PostgreSQL" position={[0, -4.5, 1]} width={6} />
    </group>
  );
}

/** E. Requirements → PRDs → execution → UAT → deployment */
function Ownership() {
  const [x, y, z] = MODULES[4];
  const stages = ["Requirements", "PRDs", "Execution", "UAT", "Deploy"];
  const route = useMemo<V3[]>(() => stages.map((_, i) => [x - 7 + i * 3.5, y - 2.6 + i * 1.25, z - i * 0.6]), [x, y, z]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {route.map((p, i) => (
        <group key={i} position={p}>
          <Solid color={[C.orange, C.gold, C.green, C.cyan, C.violet][i]} glow={0.45}><cylinderGeometry args={[1.05, 1.05, 0.45, 6]} /></Solid>
          <Label kicker={`STEP ${i + 1}`} text={stages[i]} position={[0, 1.25, 0.4]} width={3} />
        </group>
      ))}
      <Stream points={route} color="#ffd27a" count={14} speed={0.14} />
    </>
  );
}

/** The data structure that swells around the camera and turns into the next world */
function DataCube({ z }: { z: number }) {
  const ref = useRef<THREE.Group>(null);
  useTick((t, cameraZ) => {
    if (!ref.current) return;
    const near = Math.max(0, 1 - Math.abs(cameraZ - z) / 55);
    ref.current.scale.setScalar(1 + near * near * 3.2);
    ref.current.rotation.set(t * 0.25, t * 0.35, 0);
  });
  return (
    <group ref={ref} position={[pathX(z), 7, z]}>
      {[3.4, 2.3, 1.2].map((s, i) => (
        <mesh key={s} rotation={[i * 0.5, i * 0.7, 0]}><boxGeometry args={[s, s, s]} /><meshBasicMaterial color={i === 2 ? "#ffb45e" : "#6ff0ff"} wireframe toneMapped={false} /></mesh>
      ))}
    </group>
  );
}

/* ---------- episode 5: four project sites ---------- */
function Monument({ index }: { index: number }) {
  if (index === 0)
    return (
      <>
        {Array.from({ length: 9 }, (_, i) => <Block key={i} size={[4.2 - i * 0.18, 0.42, 3.2]} position={[Math.sin(i * 2) * 0.35 * (1 - i / 9), -4 + i * 0.85, 0]} rotation={[0, (1 - i / 9) * Math.sin(i) * 0.5, 0]} color={i === 8 ? C.green : i % 2 ? "#e8e0d0" : "#b9d8c8"} glow={i === 8 ? 0.6 : 0.05} />)}
        <Mover position={[0, 4.6, 0]} spin={0.6}><Solid color={C.green} glow={0.8}><octahedronGeometry args={[0.8, 0]} /></Solid></Mover>
      </>
    );
  if (index === 1)
    return (
      <>
        {[0, 1, 2, 3, 4].map((i) => <Solid key={i} color={i % 2 ? C.gold : C.violet} glow={0.25} position={[0, -3 + i * 1.75, 0]} rotation={[0, i % 2 ? Math.PI / 2 : 0, 0]}><torusGeometry args={[1.35, 0.34, 12, 30]} /></Solid>)}
      </>
    );
  if (index === 2)
    return (
      <>
        <Block size={[1, 6, 1]} position={[0, -2.5, 0]} color={C.dark} />
        <Mover position={[0, 2.4, 0]} spin={0.35}>
          <Solid color={C.gold}><torusGeometry args={[2.5, 0.3, 14, 48]} /></Solid>
          <mesh><circleGeometry args={[2.4, 40]} /><meshBasicMaterial color="#7ff0ff" transparent opacity={0.3} side={THREE.DoubleSide} /></mesh>
          <Solid color={C.cyan} rotation={[1.25, 0, 0]}><torusGeometry args={[3.5, 0.06, 8, 56]} /></Solid>
        </Mover>
      </>
    );
  return (
    <>
      <Mover position={[0, 1, 0]} spin={0.3}>
        <Solid color={C.orange} glow={0.55}><icosahedronGeometry args={[1.8, 0]} /></Solid>
        {[0, 1, 2, 3, 4, 5].map((i) => <group key={i} rotation={[0, (i / 6) * Math.PI * 2, 0]}><group position={[4, Math.sin(i * 2) * 1.4, 0]}><Card color={[C.cyan, C.pink, C.green][i % 3]} s={0.75} /></group></group>)}
      </Mover>
      <Block size={[0.5, 5, 0.5]} position={[0, -3, 0]} color={C.cyan} glow={0.8} />
    </>
  );
}

function Projects() {
  const links = useMemo(() => PROJECT_SITES.map((p, i) => {
    const next = PROJECT_SITES[(i + 1) % 4];
    const mid: V3 = [(p.subject[0] + next.subject[0]) / 2, 11, (p.subject[2] + next.subject[2]) / 2];
    return [p.subject, mid, next.subject] as V3[];
  }), []);
  return (
    <>
      {PROJECT_SITES.map((p, i) => (
        <group key={i}>
          <group position={p.subject}><Monument index={i} /></group>
          <Solid color={C.dark} position={[p.subject[0], 0.5, p.subject[2]]}><cylinderGeometry args={[5, 6, 1, 8]} /></Solid>
          <mesh position={[p.subject[0], 1.06, p.subject[2]]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[4.4, 4.75, 8]} /><meshBasicMaterial color="#7fffe0" toneMapped={false} /></mesh>
          <Label kicker={`PROJECT ${PROJECTS[i].index}`} text={PROJECTS[i].title} position={[p.subject[0], 10.2, p.subject[2]]} width={7} />
          <pointLight position={[p.subject[0], 6, p.subject[2] + 6]} color="#8fffe6" intensity={60} distance={20} />
        </group>
      ))}
      {links.map((points, i) => <Stream key={i} points={points} color="#8fffe0" count={9} speed={0.12} />)}
    </>
  );
}

/* ---------- episode 6: four connected islands ---------- */
function Island({ color }: { color: string }) {
  return (
    <>
      <Solid color="#6a8a6a" position={[0, -3, 0]}><cylinderGeometry args={[4, 4, 0.6, 9]} /></Solid>
      <Solid color="#4a3a6a" position={[0, -5.4, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[3.9, 4.2, 9]} /></Solid>
      <Solid color="#8fd08a" outline={false} position={[0, -2.62, 0]}><cylinderGeometry args={[3.85, 3.9, 0.18, 9]} /></Solid>
      {[[-2.5, 1.1, 1.5], [2.6, -0.9, 1.15], [-1.2, -2.4, 0.9], [1.4, 2.4, 0.7]].map(([x, z, s], i) => (
        <group key={i} position={[x, -2.55, z]} scale={s}>
          <Block size={[0.22, 0.9, 0.22]} position={[0, 0.45, 0]} color={C.wood} outline={false} />
          <Solid color={i % 2 ? "#ff9ac4" : "#d6a6ff"} glow={0.18} position={[0, 1.25, 0]}><icosahedronGeometry args={[0.65, 1]} /></Solid>
        </group>
      ))}
      {[0, 1, 2, 3, 4].map((i) => <Block key={i} size={[0.5, 0.16, 0.5]} position={[Math.sin(i * 2.1) * 1.9, -2.45, Math.cos(i * 2.1) * 1.9]} color="#d8cfe8" outline={false} />)}
      <Mover position={[0, 0.5, 0]} spin={0.5} bob={0.3}>
        <Solid color={color} glow={0.55} scale={[1, 1.7, 1]}><octahedronGeometry args={[1.35, 0]} /></Solid>
        <Solid color={C.white} rotation={[1.2, 0.2, 0]}><torusGeometry args={[2.4, 0.06, 8, 48]} /></Solid>
      </Mover>
    </>
  );
}

function Dimensions() {
  const colors = [C.violet, C.cyan, C.orange, C.gold];
  const names = ["The Thinker", "The Translator", "The Builder", "The Owner"];
  const order = [0, 1, 3, 2, 0];
  return (
    <>
      {FORMS.map((f, i) => (
        <group key={i}>
          <Mover position={f} bob={0.35} phase={i * 1.6}><Island color={colors[i]} /></Mover>
          <Label kicker={`FORM 0${i + 1}`} text={names[i]} position={[f[0], f[1] + 5, f[2]]} width={6} />
          <pointLight position={[f[0], f[1] + 2, f[2] + 5]} color={colors[i]} intensity={50} distance={18} />
        </group>
      ))}
      {order.slice(0, -1).map((a, i) => {
        const from = FORMS[a], to = FORMS[order[i + 1]];
        return <Stream key={i} points={[from, [(from[0] + to[0]) / 2, Math.max(from[1], to[1]) + 1.5, (from[2] + to[2]) / 2], to]} color="#e8d0ff" count={10} speed={0.13} size={0.18} />;
      })}
    </>
  );
}

/* ---------- episode 7: the doorway and the portal ---------- */
function Doorway({ z }: { z: number }) {
  return (
    <group position={[pathX(z), 0, z]}>
      <Block size={[2, 13, 1.4]} position={[-5, 6.5, 0]} color={C.dark} />
      <Block size={[2, 13, 1.4]} position={[5, 6.5, 0]} color={C.dark} />
      <Solid color={C.dark} position={[0, 13, 0]}><torusGeometry args={[5, 1, 10, 32, Math.PI]} /></Solid>
      <mesh position={[0, 13, 0.2]}><torusGeometry args={[3.9, 0.14, 8, 40, Math.PI]} /><meshBasicMaterial color="#ffd9a0" toneMapped={false} /></mesh>
      {[-3.9, 3.9].map((x) => <mesh key={x} position={[x, 6.5, 0.2]}><boxGeometry args={[0.28, 13, 0.28]} /><meshBasicMaterial color="#ffd9a0" toneMapped={false} /></mesh>)}
    </group>
  );
}

function Portal({ z }: { z: number }) {
  const inner = useRef<THREE.Group>(null);
  useTick((t) => {
    if (inner.current) inner.current.rotation.z = t * 0.12;
  });
  return (
    <group position={[pathX(z), 7, z]}>
      <mesh><torusGeometry args={[7.4, 0.42, 16, 96]} /><meshBasicMaterial color="#ffc46a" toneMapped={false} /></mesh>
      <group ref={inner}>
        <mesh><torusGeometry args={[6.2, 0.1, 8, 8]} /><meshBasicMaterial color="#fff0c8" toneMapped={false} /></mesh>
        <mesh><torusGeometry args={[5.4, 0.06, 8, 5]} /><meshBasicMaterial color="#ff9a5a" toneMapped={false} /></mesh>
      </group>
      <mesh><circleGeometry args={[7.2, 64]} /><meshBasicMaterial color="#fff3cf" transparent opacity={0.42} toneMapped={false} /></mesh>
      <pointLight position={[0, 0, 5]} color="#ffb45e" intensity={320} distance={50} />
    </group>
  );
}

export function Scenery({ towers }: { towers: number }) {
  return (
    <>
      <Forest />
      <Clouds />
      <Region z={-30}>
        <Torii z={-24} />
        {[-6, -18, -34, -48].flatMap((z) => [<Lantern key={`${z}a`} position={at(z, -3.2, 0)} />, <Lantern key={`${z}b`} position={at(z - 6, 3.2, 0)} />])}
      </Region>
      <Region z={-150}><Grove /></Region>
      <Region z={-285}><Journey /></Region>
      <Region z={-362} reach={190}><Gate z={-362} /></Region>
      <Region z={-470} reach={175}>
        <City from={-372} to={-548} count={towers} />
        <Workflows /><Pipeline /><Matching /><Trust /><Ownership />
        {[-421, -449, -477, -503, -533].map((z, i) => <pointLight key={z} position={at(z + 6, 0, 8)} color={i % 2 ? "#6fd8ff" : "#ffae6a"} intensity={90} distance={24} />)}
      </Region>
      <Region z={-546} reach={120}><DataCube z={-546} /></Region>
      <Region z={-635} reach={190}>
        <City from={-690} to={-560} count={Math.round(towers / 4)} />
        <Projects />
      </Region>
      <Region z={-776} reach={160}><Dimensions /></Region>
      <Region z={-816} reach={150}><Doorway z={-816} /></Region>
      <Region z={-892} reach={150}><Portal z={-892} /></Region>
    </>
  );
}

export const CASE_COUNT = DEALZEBRA_CASE_STUDIES.length;
