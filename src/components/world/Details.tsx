"use client";

/* Environmental richness: foreground boughs, rocks, flowers, village silhouettes, birds, fireflies, lanterns, light shafts */

import { memo, useMemo, useRef } from "react";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { Block, Label, Mover, Region, Solid, random, useTick } from "./kit";
import { Puffs, groundHeight, type Billboard } from "./Environment";
import { FORMS, at, pathX } from "./shots";

/** Overhanging branches and bushes close to the lens: they slide past and give every shot a foreground */
function Foreground() {
  const items = useMemo(() => {
    const out: Billboard[] = [];
    const clump = (z: number, dx: number, y: number, colors: string[], n: number, spread: number, size: number, seed: number) => {
      for (let i = 0; i < n; i++) {
        const k = seed * 53 + i;
        out.push({ position: [pathX(z) + dx + (random(k) - 0.5) * spread, y + (random(k + 1) - 0.5) * spread * 0.45, z + (random(k + 2) - 0.5) * spread * 0.6], size: size * (0.65 + random(k + 3) * 0.7), color: colors[i % colors.length] });
      }
    };
    const warm = ["#2f5a34", "#4a7a38", "#8a7a30"];
    const dusk = ["#23406a", "#38599a", "#6a56a8"];
    const gold = ["#8a3e28", "#c06a2c", "#5a2c34"];
    [[-14, -9.5], [-16, 11], [-40, 10], [-76, -8], [-90, 8.5]].forEach(([z, dx], i) => clump(z, dx, 9.5, warm, 20, 6.5, 2.6, i + 1));
    [[-116, 10], [-146, -12], [-176, 9], [-196, -8]].forEach(([z, dx], i) => clump(z, dx, 10, dusk, 18, 6, 2.5, i + 20));
    [[-222, -9], [-348, 12], [-830, -9], [-848, 10], [-872, -11]].forEach(([z, dx], i) => clump(z, dx, 10, gold, 18, 6, 2.6, i + 40));
    // low bushes hugging the road
    for (let i = 0; i < 120; i++) {
      const z = i < 60 ? 30 - i * 3.9 : -826 - (i - 60) * 1.5;
      const x = pathX(z) + (i % 2 ? 1 : -1) * (4.2 + random(i + 7) * 5);
      out.push({ position: [x, groundHeight(x, z) + 0.35, z], size: 1 + random(i + 8) * 1.4, color: i < 60 ? ["#3c6e36", "#587f34"][i % 2] : ["#a85c2a", "#7a4a2a"][i % 2] });
    }
    return out;
  }, []);
  const flowers = useMemo(() => {
    const out: Billboard[] = [];
    for (let i = 0; i < 520; i++) {
      const sunset = i > 340;
      const z = sunset ? -828 - random(i + 11) * 95 : i > 200 ? -104 - random(i + 11) * 90 : 34 - random(i + 11) * 125;
      const x = pathX(z) + (i % 2 ? 1 : -1) * (2.2 + Math.pow(random(i + 12), 1.5) * 11);
      out.push({ position: [x, groundHeight(x, z) + 0.35 + random(i + 13) * 0.3, z], size: 0.2 + random(i + 14) * 0.26, color: sunset ? ["#fff0b0", "#ffb06a", "#ff8a7a"][i % 3] : i > 200 ? ["#9fe8ff", "#c8b0ff"][i % 2] : ["#ffe27a", "#ff9ec0", "#ffffff"][i % 3] });
    }
    return out;
  }, []);
  return (
    <>
      <Puffs items={items} kind="leaves" />
      <Puffs items={flowers} kind="leaves" />
    </>
  );
}

function Rocks() {
  const mesh = useMemo(() => {
    const count = 220;
    const m = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: "#8a8090", flatShading: true }), count);
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const zone = i % 3;
      const z = zone === 0 ? 40 - random(i + 3) * 380 : zone === 1 ? -826 - random(i + 3) * 100 : -100 - random(i + 3) * 110;
      const x = pathX(z) + (random(i + 4) > 0.5 ? 1 : -1) * (2.6 + random(i + 5) * 18);
      const s = 0.18 + Math.pow(random(i + 6), 3) * 1.5;
      o.position.set(x, groundHeight(x, z) + s * 0.25, z);
      o.rotation.set(random(i) * 3, random(i + 1) * 3, 0);
      o.scale.set(s * 1.3, s * 0.8, s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.frustumCulled = false;
    return m;
  }, []);
  return <primitive object={mesh} />;
}

function Pagoda({ position, s = 1 }: { position: [number, number, number]; s?: number }) {
  return (
    <group position={position} scale={s}>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[0, i * 2.5, 0]}>
          <Block size={[4.2 - i * 0.65, 1.8, 4.2 - i * 0.65]} position={[0, 0.9, 0]} color="#6a3a46" outline={false} />
          <Solid color="#2a1c38" outline={false} position={[0, 2.15, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[4.4 - i * 0.65, 0.9, 4]} /></Solid>
          <mesh position={[0, 0.95, 2.13 - i * 0.325]}><planeGeometry args={[0.7, 0.8]} /><meshBasicMaterial color="#ffd58a" toneMapped={false} /></mesh>
        </group>
      ))}
    </group>
  );
}

function Birds() {
  const ref = useRef<THREE.Group>(null);
  useTick((t) => {
    ref.current?.children.forEach((bird, i) => {
      const u = (t * 0.035 + i * 0.013) % 1;
      bird.position.set(-70 + u * 140 + (i % 3) * 2, 27 + Math.sin(t * 0.7 + i) * 1.2 + (i % 4) * 1.4, -90 - (i % 5) * 5);
      bird.scale.y = 0.25 + Math.abs(Math.sin(t * 5 + i * 1.7));
    });
  });
  return (
    <group ref={ref}>
      {Array.from({ length: 11 }, (_, i) => (
        <group key={i}><Line points={[[-0.8, 0.35, 0], [0, 0, 0], [0.8, 0.35, 0]]} color="#2a1c3a" lineWidth={2} /></group>
      ))}
    </group>
  );
}

/** Small lights that drift: fireflies in the grove, paper lanterns rising at sunset */
function Drift({ count, from, to, color, size, rise, low, high }: { count: number; from: number; to: number; color: string; size: number; rise: number; low: number; high: number }) {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.8), toneMapped: false }), count);
    m.frustumCulled = false;
    return m;
  }, [count, color]);
  const o = useMemo(() => new THREE.Object3D(), []);
  useTick((t) => {
    for (let i = 0; i < count; i++) {
      const z = from - random(i + count) * (from - to);
      const u = (random(i + 5) + t * rise * (0.5 + random(i + 6))) % 1;
      o.position.set(pathX(z) + (random(i + 2) - 0.5) * 36 + Math.sin(t * 0.6 + i) * 0.8, low + u * (high - low) + Math.sin(t + i) * 0.35, z);
      o.scale.set(size, size * (rise > 0.01 ? 1.35 : 1), size);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return <primitive object={mesh} />;
}

/** Slanting beams of light */
function Shafts({ z, color }: { z: number; color: string }) {
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uColor; varying vec2 vUv; void main(){ float a = pow(sin(vUv.x*3.14159), 3.0) * smoothstep(0.0,0.35,vUv.y) * smoothstep(1.0,0.55,vUv.y) * 0.15; gl_FragColor = vec4(uColor, a); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  }), [color]);
  return (
    <>
      {[[9, 0, 2.6], [-12, -9, 3.6], [15, -17, 2]].map(([dx, dz, w], i) => (
        <mesh key={i} material={material} position={[pathX(z + dz) + dx, 12, z + dz]} rotation={[0, 0, -0.38]}><planeGeometry args={[w, 34]} /></mesh>
      ))}
    </>
  );
}

/** The centrepiece of episode 4: the DealCollab core that the whole city feeds */
function Core() {
  const [x, y, z] = at(-410, 0, 5.6);
  const ref = useRef<THREE.Group>(null);
  // the hologram greets the arrival, then folds away as the camera moves in to study its parts
  useTick((_, cameraZ) => {
    if (!ref.current) return;
    const s = THREE.MathUtils.smoothstep(cameraZ, -398, -383) * 0.82;
    ref.current.visible = s > 0.01;
    ref.current.scale.setScalar(Math.max(0.001, s));
  });
  return (
    <group ref={ref} position={[x, y, z]} userData={{ dynamic: true }}>
      <Mover position={[0, 0, 0]} spin={0.35}>
        <Solid color="#ff8a3d" glow={0.75}><icosahedronGeometry args={[2.1, 0]} /></Solid>
        <mesh><icosahedronGeometry args={[3.3, 1]} /><meshBasicMaterial color="#6fe4ff" wireframe toneMapped={false} /></mesh>
      </Mover>
      {[5, 6.6, 8.4].map((r, i) => (
        <Mover key={r} position={[0, 0, 0]} spin={(i % 2 ? -1 : 1) * (0.16 + i * 0.05)}>
          <mesh rotation={[1.25 + i * 0.16, i * 0.35, 0]}><torusGeometry args={[r, 0.055, 8, 110]} /><meshBasicMaterial color={i === 1 ? "#ffb870" : "#6fd8ff"} toneMapped={false} /></mesh>
        </Mover>
      ))}
      <Label kicker="PRODUCT CORE" text="DealCollab" position={[0, -5.4, 2]} width={8} />
      {([[-12, -3, -4], [12, -1, -6], [-10, 2.6, -8], [11, 3.2, -3]] as [number, number, number][]).map((p, i) => (
        <group key={i}>
          <Line points={[[0, 0, 0], p]} color="#6fd8ff" lineWidth={1.2} transparent opacity={0.5} />
          <Mover position={p} spin={0.4} bob={0.5} phase={i}>
            <Block size={[1.8, 2.4, 0.12]} color="#e9f4ff" />
            <Block size={[1.4, 0.45, 0.05]} position={[0, 0.7, 0.1]} color={i % 2 ? "#ff8a3d" : "#4fd8ff"} glow={0.8} outline={false} />
          </Mover>
        </group>
      ))}
    </group>
  );
}

/** Water spilling from the floating islands */
function Falls() {
  const drops = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.32, 0.09), new THREE.MeshBasicMaterial({ color: "#cfeaff", transparent: true, opacity: 0.75, toneMapped: false }), 88);
    m.frustumCulled = false;
    return m;
  }, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  useTick((t) => {
    for (let i = 0; i < 88; i++) {
      const island = FORMS[Math.floor(i / 22)];
      const u = (t * 0.28 + random(i)) % 1;
      dummy.position.set(island[0] + 3.2 + random(i + 1) * 0.5, island[1] - 3 - u * u * 11, island[2] + random(i + 2) * 0.6);
      dummy.scale.set(1, 1 + u * 3, 1);
      dummy.updateMatrix();
      drops.setMatrixAt(i, dummy.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
  });
  return <primitive object={drops} />;
}

export const Details = memo(function Details({ compact }: { compact: boolean }) {
  return (
    <>
      <Foreground />
      <Rocks />
      <Region z={-60} reach={200}>
        <Birds />
        <Pagoda position={[pathX(-70) - 27, 3, -78]} s={1.25} />
        <Pagoda position={[pathX(-96) + 31, 4, -104]} />
        <Shafts z={-48} color="#ffd9a0" />
      </Region>
      <Region z={-160}>
        <Drift count={compact ? 50 : 110} from={-100} to={-205} color="#c8ff9a" size={0.07} rise={0.008} low={0.6} high={7} />
        <Shafts z={-160} color="#9fc0ff" />
      </Region>
      <Region z={-460} reach={160}><Core /></Region>
      <Region z={-776} reach={160}><Falls /></Region>
      <Region z={-890} reach={170}>
        <Drift count={compact ? 30 : 70} from={-835} to={-935} color="#ffb257" size={0.28} rise={0.03} low={3} high={34} />
        <Pagoda position={[pathX(-908) - 24, 2, -908]} s={1.4} />
        <Pagoda position={[pathX(-926) + 28, 3, -926]} s={1.1} />
        <Shafts z={-868} color="#ffc47a" />
      </Region>
    </>
  );
});
