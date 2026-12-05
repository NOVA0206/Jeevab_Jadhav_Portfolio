"use client";

/* EnvironmentController + AtmosphereController: sky, mountains, land, vegetation, clouds, particles, path */

import { useMemo } from "react";
import * as THREE from "three";
import { cloudTexture, leafTexture, random, useWorld } from "./kit";
import { pathX } from "./shots";

export interface Palette {
  top: THREE.Color;
  horizon: THREE.Color;
  sun: THREE.Color;
  mountain: THREE.Color;
  stars: number;
  clouds: number;
}

const make = (top: string, horizon: string, sun: string, mountain: string, stars: number, clouds: number): Palette => ({
  top: new THREE.Color(top), horizon: new THREE.Color(horizon), sun: new THREE.Color(sun), mountain: new THREE.Color(mountain), stars, clouds,
});

/** One palette per episode; the director blends between neighbours */
export const PALETTES: Palette[] = [
  make("#2c3a86", "#ff9d6e", "#ffe0a8", "#4a3567", 0.15, 1),
  make("#0c1440", "#4a5cc0", "#b9c8ff", "#252a66", 0.8, 0.6),
  make("#1b3a6e", "#e08d70", "#ffd29a", "#3c3560", 0.1, 0.9),
  make("#04061a", "#163474", "#6fd8ff", "#0c1840", 1, 0.25),
  make("#06161f", "#1f7274", "#9dffe0", "#0d3440", 0.7, 0.35),
  make("#180e3a", "#8c5cc0", "#f0d0ff", "#342060", 0.6, 1),
  make("#3a2760", "#ff8f43", "#fff0b8", "#5a2f4e", 0.05, 0.9),
];

export const skyUniforms = () => ({
  uTop: { value: PALETTES[0].top.clone() },
  uHorizon: { value: PALETTES[0].horizon.clone() },
  uSun: { value: PALETTES[0].sun.clone() },
  uMountain: { value: PALETTES[0].mountain.clone() },
  uStars: { value: 0 },
  uClouds: { value: 1 },
});
export type SkyUniforms = ReturnType<typeof skyUniforms>;

const noise = /* glsl */ `
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0.03, a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
`;

const dirVertex = (depth: string) => /* glsl */ `
varying vec3 vDir;
void main(){ vDir = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = vec4(p.xy, p.w * ${depth}, p.w); }
`;

export function Sky({ uniforms }: { uniforms: SkyUniforms }) {
  const world = useWorld();
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uTime: world.time },
    vertexShader: dirVertex("0.999995"),
    fragmentShader: /* glsl */ `
      uniform vec3 uTop, uHorizon, uSun; uniform float uStars, uClouds, uTime; varying vec3 vDir; ${noise}
      void main(){
        vec3 d = normalize(vDir); float h = d.y;
        vec3 col = mix(uHorizon, uTop, pow(clamp(h*1.9,0.0,1.0), 0.75));
        vec3 sunDir = normalize(vec3(0.38, 0.17, -1.0));
        float s = max(dot(d, sunDir), 0.0);
        col += uSun * (pow(s, 900.0)*1.4 + pow(s, 40.0)*0.42 + pow(s, 6.0)*0.14);
        // light rays fanning out from the sun
        vec3 side = normalize(cross(sunDir, vec3(0,1,0))); vec3 up = cross(side, sunDir);
        float ang = atan(dot(d, up), dot(d, side));
        col += uSun * pow(noise(vec2(ang*9.0, uTime*0.12)), 3.0) * pow(s, 5.0) * 0.5;
        // drifting painted clouds
        vec2 cp = d.xz / (abs(d.y) + 0.22) * 1.5 + vec2(uTime*0.012, 0.0);
        float c = fbm(cp * vec2(1.0, 1.7));
        float body = smoothstep(0.47, 0.72, c) * smoothstep(0.0, 0.1, h) * (1.0 - smoothstep(0.45, 0.8, h)) * uClouds;
        float lit = smoothstep(0.55, 0.85, fbm(cp*vec2(1.0,1.7) + vec2(0.06, -0.1)));
        vec3 cloud = mix(mix(uTop, uHorizon, 0.45), mix(uHorizon, uSun, 0.75), lit);
        col = mix(col, cloud, body * 0.92);
        // stars
        vec2 sp = d.xy / (abs(d.z) + 0.35) * 130.0;
        float star = step(0.992, hash(floor(sp))) * smoothstep(0.35, 0.0, length(fract(sp)-0.5));
        col += vec3(star) * uStars * smoothstep(0.08, 0.3, h) * (0.55 + 0.45*sin(uTime*2.0 + hash(floor(sp))*40.0)) * (1.0-body);
        col = mix(col, uHorizon * 0.8, smoothstep(0.0, -0.18, h));
        gl_FragColor = vec4(col, 1.0);

#include <colorspace_fragment>

      }`,
    side: THREE.BackSide, depthWrite: false,
  }), [uniforms, world]);
  return (
    <mesh material={material} renderOrder={103} frustumCulled={false}>
      <sphereGeometry args={[400, 48, 24]} />
    </mesh>
  );
}

/** A ring of mountains that stays on the horizon; nearer ranges are darker (atmospheric depth) */
export function Range({ uniforms, radius, depth, seed }: { uniforms: SkyUniforms; radius: number; depth: number; seed: number }) {
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uHorizon: uniforms.uHorizon, uMountain: uniforms.uMountain, uDepth: { value: depth }, uSeed: { value: seed } },
    vertexShader: dirVertex(depth > 0.6 ? "0.999985" : "0.99999"),
    fragmentShader: /* glsl */ `
      uniform vec3 uHorizon, uMountain; uniform float uDepth, uSeed; varying vec3 vDir; ${noise}
      void main(){
        float a = atan(vDir.x, vDir.z);
        vec2 p = vec2(sin(a), cos(a)) * 5.0 + uSeed;
        float ridge = pow(fbm(p), 1.6) * 62.0 * (0.45 + uDepth) - 6.0;
        ridge *= 0.45 + 0.55 * smoothstep(0.05, 0.6, abs(sin(a)));
        if (vDir.y > ridge) discard;
        float rim = smoothstep(ridge - 1.2, ridge, vDir.y);
        vec3 col = mix(uHorizon, uMountain, uDepth);
        col = mix(uHorizon, col, smoothstep(-8.0, 12.0, vDir.y));
        col = mix(col, uHorizon * 1.15, rim * 0.55);
        gl_FragColor = vec4(col, 1.0);

#include <colorspace_fragment>

      }`,
    side: THREE.BackSide,
  }), [uniforms, depth, seed]);
  return (
    <mesh material={material} renderOrder={depth > 0.6 ? 101 : 102} frustumCulled={false}>
      <cylinderGeometry args={[radius, radius, 150, 96, 1, true]} />
    </mesh>
  );
}

const ZONES: [number, string][] = [
  [60, "#4f7d45"], [-60, "#3f7a52"], [-130, "#27505f"], [-210, "#5c6a4a"], [-330, "#5a5560"], [-400, "#101a38"],
  [-540, "#0e2230"], [-620, "#123c42"], [-710, "#2c2450"], [-800, "#54406a"], [-850, "#a2703c"], [-960, "#b9823f"],
];

function zoneColor(z: number, out: THREE.Color) {
  let i = 0;
  while (i < ZONES.length - 2 && z < ZONES[i + 1][0]) i++;
  const [za, a] = ZONES[i];
  const [zb, b] = ZONES[i + 1];
  return out.set(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, (za - z) / (za - zb))));
}

const valueNoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const f = (t: number) => t * t * (3 - 2 * t);
  const u = f(x - xi), v = f(y - yi);
  const h = (a: number, b: number) => random(a * 17.3 + b * 91.7);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(h(xi, yi), h(xi + 1, yi), u), THREE.MathUtils.lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
};

export function groundHeight(x: number, z: number) {
  const away = THREE.MathUtils.smoothstep(Math.abs(x - pathX(z)), 9, 34);
  return (valueNoise(x * 0.06, z * 0.06) * 9 + valueNoise(x * 0.17, z * 0.17) * 2.4) * away - 0.05;
}

export function Ground() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(240, 1060, 120, 420);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, -440);
    const p = g.attributes.position;
    const colors = new Float32Array(p.count * 3);
    const color = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      p.setY(i, groundHeight(x, z));
      zoneColor(z, color).multiplyScalar(0.8 + valueNoise(x * 0.22, z * 0.22) * 0.45);
      color.toArray(colors, i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geometry}>
      <meshLambertMaterial vertexColors />
    </mesh>
  );
}

/** The glowing road: the thread that ties every episode together */
export function Road() {
  const world = useWorld();
  const geometry = useMemo(() => {
    const points: number[] = [], uvs: number[] = [], index: number[] = [];
    const steps = 700;
    for (let i = 0; i <= steps; i++) {
      const z = 50 - (i / steps) * 940;
      const x = pathX(z);
      points.push(x - 1.7, 0.09, z, x + 1.7, 0.09, z);
      uvs.push(0, z, 1, z);
      if (i < steps) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(index);
    return g;
  }, []);
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog]),
    vertexShader: /* glsl */ `

      varying vec2 vUv;
#include <fog_pars_vertex>

      void main(){ vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: /* glsl */ `

      uniform float uTime; varying vec2 vUv;
#include <fog_pars_fragment>
${noise}
      void main(){
        float z = vUv.y; float data = smoothstep(-130.0, -200.0, z) ;
        vec3 earth = mix(vec3(0.82,0.62,0.40), vec3(0.55,0.42,0.34), noise(vec2(vUv.x*9.0, z*1.4)));
        vec3 night = vec3(0.07,0.10,0.22);
        float tech = smoothstep(-340.0,-400.0,z) * (1.0 - smoothstep(-800.0,-840.0,z));
        vec3 col = mix(earth, night, tech);
        float lane = smoothstep(0.045, 0.0, abs(vUv.x-0.5)) + smoothstep(0.03,0.0,abs(vUv.x-0.08)) + smoothstep(0.03,0.0,abs(vUv.x-0.92));
        float pulse = 0.35 + 0.65 * smoothstep(0.6, 1.0, fract(z*0.07 + uTime*0.55));
        vec3 glow = mix(vec3(1.0,0.56,0.22), vec3(0.3,0.85,1.0), tech);
        col += glow * lane * pulse * (0.35 + data*0.9);
        float edge = smoothstep(0.0, 0.07, vUv.x) * smoothstep(1.0, 0.93, vUv.x);
        gl_FragColor = vec4(col, edge * 0.96);

#include <colorspace_fragment>

#include <fog_fragment>

      }`,
    transparent: true, fog: true, polygonOffset: true, polygonOffsetFactor: -2,
  }), []);
  // UniformsUtils.merge clones values, so the shared clock is attached afterwards
  // eslint-disable-next-line react-hooks/immutability
  material.uniforms.uTime = world.time;
  return <mesh geometry={geometry} material={material} />;
}

export interface Billboard {
  position: [number, number, number];
  size: number;
  color: string;
}

function instanced(base: THREE.BufferGeometry, items: Billboard[]) {
  const g = new THREE.InstancedBufferGeometry();
  g.index = base.index;
  g.setAttribute("position", base.attributes.position);
  g.setAttribute("uv", base.attributes.uv);
  const offset = new Float32Array(items.length * 4), color = new Float32Array(items.length * 3);
  const c = new THREE.Color();
  items.forEach((item, i) => {
    offset.set([...item.position, item.size], i * 4);
    c.set(item.color).toArray(color, i * 3);
  });
  g.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offset, 4));
  g.setAttribute("aColor", new THREE.InstancedBufferAttribute(color, 3));
  g.instanceCount = items.length;
  return g;
}

/** Foliage or cloud puffs: always face the camera and sway in the wind */
export function Puffs({ items, kind }: { items: Billboard[]; kind: "leaves" | "clouds" }) {
  const world = useWorld();
  const geometry = useMemo(() => instanced(new THREE.PlaneGeometry(1, kind === "clouds" ? 0.5 : 1), items), [items, kind]);
  const material = useMemo(() => {
    const m = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uMap: { value: null }, uSway: { value: kind === "clouds" ? 2.2 : 0.14 }, uSpeed: { value: kind === "clouds" ? 0.12 : 1.2 }, uCut: { value: kind === "clouds" ? 0.01 : 0.45 } }]),
      vertexShader: /* glsl */ `

        attribute vec4 aOffset; attribute vec3 aColor; uniform float uTime, uSway, uSpeed; varying vec2 vUv; varying vec3 vColor;
#include <fog_pars_vertex>

        void main(){
          vUv = uv; vColor = aColor;
          vec3 centre = aOffset.xyz; centre.x += sin(uTime*uSpeed + aOffset.z*0.7 + aOffset.y) * uSway;
          vec4 mvPosition = modelViewMatrix * vec4(centre, 1.0);
          mvPosition.xy += position.xy * aOffset.w;
          gl_Position = projectionMatrix * mvPosition;

#include <fog_vertex>

        }`,
      fragmentShader: /* glsl */ `

        uniform sampler2D uMap; uniform float uCut; varying vec2 vUv; varying vec3 vColor;
#include <fog_pars_fragment>

        void main(){
          vec4 t = texture2D(uMap, vUv);
          if (t.a < uCut) discard;
          gl_FragColor = vec4(vColor * (t.rgb * 1.35), t.a);

#include <colorspace_fragment>

#include <fog_fragment>

        }`,
      transparent: kind === "clouds", depthWrite: kind !== "clouds", fog: true,
    });
    m.uniforms.uMap.value = kind === "clouds" ? cloudTexture() : leafTexture();
    m.uniforms.uTime = world.time;
    return m;
  }, [kind, world]);
  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}

const GRASS_ZONES: [number, number, string, string][] = [
  [48, -100, "#5f9a44", "#d9c25a"],
  [-100, -200, "#2f6f78", "#7fc6c0"],
  [-200, -355, "#6f8a45", "#d6a65c"],
  [-826, -940, "#b8863a", "#ffd27a"],
];

export function Grass({ density }: { density: number }) {
  const world = useWorld();
  const geometry = useMemo(() => {
    const blade = new THREE.BufferGeometry();
    blade.setAttribute("position", new THREE.Float32BufferAttribute([-0.07, 0, 0, 0.07, 0, 0, 0.0, 1, 0], 3));
    blade.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
    blade.setIndex([0, 1, 2]);
    const items: Billboard[] = [];
    const c = new THREE.Color();
    GRASS_ZONES.forEach(([from, to, a, b], zone) => {
      const count = Math.round((from - to) * density);
      for (let i = 0; i < count; i++) {
        const k = i * 7.31 + zone * 1000;
        const z = from - random(k) * (from - to);
        const side = random(k + 1) > 0.5 ? 1 : -1;
        const x = pathX(z) + side * (2 + Math.pow(random(k + 2), 1.7) * 26);
        c.set(a).lerp(new THREE.Color(b), Math.pow(random(k + 3), 2));
        items.push({ position: [x, groundHeight(x, z), z], size: 0.35 + random(k + 4) * 0.75, color: `#${c.getHexString()}` });
      }
    });
    return instanced(blade, items);
  }, [density]);
  const material = useMemo(() => {
    const m = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog]),
      vertexShader: /* glsl */ `

        attribute vec4 aOffset; attribute vec3 aColor; uniform float uTime; varying float vH; varying vec3 vColor;
#include <fog_pars_vertex>

        void main(){
          vH = position.y; vColor = aColor;
          float a = aOffset.x*12.9 + aOffset.z*4.1;
          vec3 p = vec3(position.x*cos(a), position.y*aOffset.w, position.x*sin(a));
          float wind = sin(uTime*1.7 + aOffset.x*0.35 + aOffset.z*0.22) * 0.22 + sin(uTime*3.1 + a) * 0.06;
          p.x += wind * position.y * position.y * aOffset.w;
          vec4 mvPosition = modelViewMatrix * vec4(p + aOffset.xyz, 1.0);
          gl_Position = projectionMatrix * mvPosition;

#include <fog_vertex>

        }`,
      fragmentShader: /* glsl */ `

        varying float vH; varying vec3 vColor;
#include <fog_pars_fragment>

        void main(){
          gl_FragColor = vec4(vColor * (0.45 + vH*0.85), 1.0);

#include <colorspace_fragment>

#include <fog_fragment>

        }`,
      side: THREE.DoubleSide, fog: true,
    });
    m.uniforms.uTime = world.time;
    return m;
  }, [world]);
  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}

/** Petals and motes that travel with the camera, so the air is never empty */
export function Motes({ count }: { count: number }) {
  const world = useWorld();
  const geometry = useMemo(
    () => instanced(new THREE.PlaneGeometry(1, 0.6), Array.from({ length: count }, (_, i) => ({
      position: [random(i) * 60, random(i + 500) * 26, random(i + 900) * 60] as [number, number, number],
      size: 0.07 + random(i + 77) * 0.16,
      color: ["#ffc2d4", "#ffb27a", "#fff1d0"][i % 3],
    }))),
    [count],
  );
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { uTime: world.time },
    vertexShader: /* glsl */ `
      attribute vec4 aOffset; attribute vec3 aColor; uniform float uTime; varying vec3 vColor; varying vec2 vUv;
      void main(){
        vColor = aColor; vUv = uv;
        vec3 box = vec3(60.0, 26.0, 60.0);
        vec3 drift = vec3(-uTime*1.1 + sin(uTime*0.7 + aOffset.z)*1.4, -uTime*0.55 + sin(uTime + aOffset.x)*0.5, uTime*0.3);
        vec3 centre = mod(aOffset.xyz + drift - cameraPosition + box*0.5, box) - box*0.5 + cameraPosition - vec3(0.0,0.0,18.0);
        float a = uTime*(0.8 + fract(aOffset.x)) + aOffset.y;
        vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * position.xy;
        vec4 mv = viewMatrix * vec4(centre, 1.0);
        mv.xy += q * aOffset.w * vec2(1.0, 0.4 + 0.6*abs(sin(a*1.7)));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor; varying vec2 vUv;
      void main(){ vec2 p = vUv - 0.5; if (length(p*vec2(1.0,1.2)) > 0.5) discard; gl_FragColor = vec4(vColor, 0.85);

#include <colorspace_fragment>
}`,
    transparent: true, depthWrite: false,
  }), [world]);
  return <mesh geometry={geometry} material={material} frustumCulled={false} />;
}
