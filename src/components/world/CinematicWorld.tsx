"use client";

/*
 * CinematicWorld: one canvas that stays alive for the whole story.
 * The Director below is the only animation loop: camera, character, lighting, sky and transitions.
 */

import { memo, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Details } from "./Details";
import { Lens, PlainRender } from "./Lens";
import { Lights } from "./Lights";
import { Grass, Ground, Motes, PALETTES, Range, Road, Sky, skyUniforms, type SkyUniforms } from "./Environment";
import { WorldContext, type WorldState } from "./kit";
import { Scenery } from "./Scenery";
import { PROJECT_SITES, SHOTS, VEILS, frameFor, type Ease, type Frame } from "./shots";
import { spline } from "./spline";
import type { StoryStore } from "./story";
import type { Stage } from "@/components/story/useOpening";
import { POSES, useCharacterArt } from "./useCharacterArt";
import { useGovernor } from "./useGovernor";
import { useWarmup } from "./useWarmup";

interface Props {
  story: StoryStore;
  veil: RefObject<HTMLDivElement | null>;
  /** letterbox bars that close in while the camera travels between worlds */
  bars: RefObject<HTMLDivElement | null>;
  calm: boolean;
  light: boolean;
  /** index of the project whose case study is open */
  focus: number | null;
  compact: boolean;
  /** true while a menu covers the world, so nothing needs to be redrawn */
  paused: boolean;
  onReady: () => void;
  /** reports each real step of the loading */
  onStage: (stage: Stage) => void;
  /** the world cannot be shown on this device */
  onFail: () => void;
}

const EASES: Record<Ease, (t: number) => number> = {
  glide: (t) => t * t * (3 - 2 * t),
  push: (t) => 1 - Math.pow(1 - t, 2.2) * (1 + 0.6 * t),
  travel: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};

const WHITE = new THREE.Color("#fff4e6");
const bell = (t: number) => Math.pow(Math.sin(t * Math.PI), 2);

/** One continuous camera route through every waypoint, including the points it swings through between worlds */
function buildRoute(frames: Frame[]) {
  const keys: number[] = [], values: number[][] = Array.from({ length: 9 }, () => []);
  const add = (s: number, pos: number[], look: number[], fov: number, sx: number, sy: number) => {
    keys.push(s);
    [...pos, ...look, fov, sx, sy].forEach((v, k) => values[k].push(v));
  };
  frames.forEach((to, i) => {
    const from = frames[i - 1];
    if (to.via && from) {
      const height = (from.look[1] + to.look[1]) / 2;
      const mix = (a: number, b: number) => a * 0.75 + ((from.look[b] + to.look[b]) / 2) * 0.25;
      // between worlds the camera looks on down the road
      add(i - 0.5, to.via, [mix(to.via[0], 0), height, mix(to.via[2] - 30, 2)], (from.fov + to.fov) / 2 + 6, (from.shiftX + to.shiftX) / 2, (from.shiftY + to.shiftY) / 2);
    }
    add(i, to.pos, to.look, to.fov, to.shiftX, to.shiftY);
  });
  const curves = values.map((v) => spline(keys, v));
  return (s: number, out: number[]) => {
    for (let k = 0; k < curves.length; k++) out[k] = curves[k](s);
    return out;
  };
}

/** CharacterController: places the illustrated character in the world so it is framed at each waypoint */
function placeCharacter(frame: Frame, aspect: number, imageAspect: number) {
  if (!frame.character) return null;
  const camera = new THREE.PerspectiveCamera(frame.fov, aspect);
  camera.position.set(...frame.pos);
  camera.lookAt(...frame.look);
  const distance = 8;
  const half = Math.tan(THREE.MathUtils.degToRad(frame.fov / 2)) * distance;
  const { x, feet, height } = frame.character;
  let h = height * half * 2;
  let w = h * imageAspect;
  const widest = half * aspect * (aspect < 0.95 ? 1.5 : 0.8);
  if (w > widest) {
    h *= widest / w;
    w = widest;
  }
  // undo the lens shift so the character lands where the layout expects it
  const nx = x - 2 * frame.shiftX;
  const ny = feet + 2 * frame.shiftY;
  const local = new THREE.Vector3(nx * half * aspect, ny * half + h / 2, -distance);
  return { position: local.applyQuaternion(camera.quaternion).add(camera.position), quaternion: camera.quaternion.clone(), width: w, height: h };
}

function Director({ onReady, onStage, story, veil, bars, calm, light, focus, compact, uniforms, world, onDpr, start }: Props & { uniforms: SkyUniforms; world: WorldState; onDpr: (dpr: number) => void; start: number }) {
  const size = useThree((s) => s.size);
  const { textures, settled: artSettled, revision } = useCharacterArt(SHOTS[start].pose ?? "wave");
  useEffect(() => onStage("world"), [onStage]);
  useEffect(() => {
    if (artSettled) onStage("art");
  }, [artSettled, onStage]);
  const compiled = useCallback(() => onStage("shaders"), [onStage]);
  const aspect = size.width / size.height;

  const frames = useMemo(() => SHOTS.map((shot) => frameFor(shot, aspect)), [aspect]);
  const route = useMemo(() => buildRoute(frames), [frames]);
  const warm = useWarmup(world, textures, artSettled, compiled);
  const govern = useGovernor(world, compact, onDpr);
  const spots = useMemo(
    () => frames.map((frame, i) => {
      const pose = SHOTS[i].pose;
      if (!pose) return null;
      const image = textures[POSES.indexOf(pose)].image as HTMLImageElement | null;
      return image ? placeCharacter(frame, aspect, image.width / image.height) : null;
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- revision: a picture has arrived
    [frames, textures, aspect, revision],
  );

  const announced = useRef(false);

  const hero = useRef<THREE.Mesh>(null);
  const heroMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const rim = useRef<THREE.Mesh>(null);
  const rimMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const state = useRef({ s: -1, focus: 0, focusIndex: 0, px: 0, py: 0, tx: 0, ty: 0, intro: 0, veil: "", cine: "" });
  const sample = useMemo(() => new Array<number>(9).fill(0), []);
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), colors: [new THREE.Color(), new THREE.Color(), new THREE.Color(), new THREE.Color()] }), []);
  const lights = useRef<{ hemi: THREE.HemisphereLight | null; sun: THREE.DirectionalLight | null }>({ hemi: null, sun: null });
  const sky = useRef<THREE.Group>(null);

  useEffect(() => {
    if (calm || !window.matchMedia("(pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      state.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      state.current.ty = 1 - (e.clientY / window.innerHeight) * 2;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [calm]);

  useFrame(({ camera, scene, clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const st = state.current;
    const last = SHOTS.length - 1;
    // scroll and camera advance in the same frame
    story.lenis?.raf(performance.now());
    const target = Math.min(last, Math.max(0, story.at(window.scrollY)));
    // One lightly damped value drives everything, so scrolling back simply replays the path in reverse.
    // Smooth scrolling already eases wheel input; touch and keyboard scrolling need a little more help.
    st.s = st.s < 0 ? target : THREE.MathUtils.damp(st.s, target, story.lenis ? 12 : 8, delta > 0.25 ? 1 : delta);
    const i = Math.min(last - 1, Math.floor(st.s));
    const raw = Math.min(1, Math.max(0, st.s - i));
    const from = frames[i], to = frames[i + 1], next = SHOTS[i + 1];
    route(st.s, sample);
    tmp.pos.set(sample[0], sample[1], sample[2]);
    tmp.look.set(sample[3], sample[4], sample[5]);
    let fov = sample[6];
    let shiftX = sample[7];
    let shiftY = sample[8];
    const t = EASES.glide(raw);

    // Case study: the camera leaves the route and approaches the chosen project
    if (focus !== null) st.focusIndex = focus;
    st.focus = calm ? (focus === null ? 0 : 1) : THREE.MathUtils.damp(st.focus, focus === null ? 0 : 1, 3, dt);
    if (st.focus > 0.001) {
      const site = PROJECT_SITES[st.focusIndex];
      const k = EASES.glide(Math.min(1, st.focus));
      tmp.pos.lerp(tmp.c.set(site.subject[0] - site.side * 3, site.subject[1] + 2.5, site.subject[2] + 13), k);
      tmp.look.lerp(tmp.c.set(...site.subject), k);
      fov = THREE.MathUtils.lerp(fov, aspect < 0.95 ? 66 : 46, k);
      shiftX = THREE.MathUtils.lerp(shiftX, aspect < 0.95 ? 0 : 0.2, k);
      shiftY = THREE.MathUtils.lerp(shiftY, aspect < 0.95 ? -0.22 : 0, k);
    }

    if (!calm) {
      st.px = THREE.MathUtils.damp(st.px, st.tx, 3, dt);
      st.py = THREE.MathUtils.damp(st.py, st.ty, 3, dt);
      world.time.value += dt;
      // the camera is never quite still: a slow floating drift, plus pointer parallax
      const time = world.time.value;
      tmp.pos.x += st.px * 0.5 + Math.sin(time * 0.23) * 0.38;
      tmp.pos.y += st.py * 0.25 + Math.sin(time * 0.37) * 0.17;
      tmp.pos.z += Math.sin(time * 0.16) * 0.55;
      // opening shot: descend into the landscape (scrolling is never blocked by it)
      if (announced.current) st.intro = Math.min(1, st.intro + dt / 4.5);
      const away = Math.pow(1 - st.intro, 3) * Math.max(0, 1 - st.s);
      tmp.pos.y += away * 5;
      tmp.pos.z += away * 17;
      fov += away * 5;
    } else world.time.value += dt * 0.22; // reduced motion: the air barely stirs

    const cam = camera as THREE.PerspectiveCamera;
    cam.position.copy(tmp.pos);
    cam.lookAt(tmp.look);
    // a slight bank into sideways moves
    if (!calm) cam.rotateZ(bell(raw) * THREE.MathUtils.clamp((to.pos[0] - from.pos[0]) * -0.003, -0.05, 0.05));
    cam.fov = fov;
    cam.setViewOffset(size.width, size.height, -shiftX * size.width, -shiftY * size.height, size.width, size.height);
    cam.updateProjectionMatrix();

    // Environment: blend palettes by how far the story is between episodes
    const episode = THREE.MathUtils.lerp(SHOTS[i].episode, next.episode, EASES.glide(raw));
    const e = Math.min(PALETTES.length - 2, Math.floor(episode));
    const k = episode - e;
    const A = PALETTES[e], B = PALETTES[e + 1];
    const [top, horizon, sun, mountain] = tmp.colors;
    top.lerpColors(A.top, B.top, k);
    horizon.lerpColors(A.horizon, B.horizon, k);
    sun.lerpColors(A.sun, B.sun, k);
    mountain.lerpColors(A.mountain, B.mountain, k);
    if (light) {
      top.lerp(WHITE, 0.32);
      horizon.lerp(WHITE, 0.3);
      mountain.lerp(WHITE, 0.25);
    }
    uniforms.uTop.value.copy(top);
    uniforms.uHorizon.value.copy(horizon);
    uniforms.uSun.value.copy(sun);
    uniforms.uMountain.value.copy(mountain);
    uniforms.uStars.value = light ? 0 : THREE.MathUtils.lerp(A.stars, B.stars, k);
    uniforms.uClouds.value = THREE.MathUtils.lerp(A.clouds, B.clouds, k);
    const fog = scene.fog as THREE.Fog;
    fog.color.copy(horizon).multiplyScalar(0.82);
    fog.near = 26;
    fog.far = light ? 150 : 135;
    if (lights.current.hemi) {
      lights.current.hemi.color.copy(horizon).lerp(WHITE, 0.45);
      lights.current.hemi.groundColor.copy(top);
      lights.current.hemi.intensity = light ? 2 : 1.55;
    }
    if (lights.current.sun) lights.current.sun.color.copy(sun);
    sky.current?.position.set(cam.position.x, 0, cam.position.z);

    // Character: stays framed at waypoints, leaves and re-enters while the camera travels
    const spotA = spots[i], spotB = spots[i + 1];
    const mesh = hero.current, material = heroMaterial.current;
    if (mesh && material) {
      const arriving = raw > 0.5;
      const spot = arriving ? spotB : spotA;
      const pose = SHOTS[arriving ? i + 1 : i].pose;
      const moving = Math.abs(SHOTS[i].episode - next.episode) > 0 || next.via !== undefined;
      const near = arriving ? 1 - raw : raw;
      let opacity = spot ? 1 - THREE.MathUtils.smoothstep(near, moving ? 0.12 : 0.22, moving ? 0.42 : 0.48) : 0;
      // between two similar framings the character simply stays and glides
      if (!moving && spotA && spotB && SHOTS[i].pose === next.pose) opacity = 1;
      opacity *= 1 - st.focus;
      mesh.visible = opacity > 0.01 && !!spot && !!pose;
      if (shadow.current) shadow.current.visible = mesh.visible;
      if (rim.current) rim.current.visible = mesh.visible;
      if (mesh.visible && spot && pose) {
        if (!moving && spotA && spotB && SHOTS[i].pose === next.pose) {
          mesh.position.lerpVectors(spotA.position, spotB.position, t);
          mesh.quaternion.slerpQuaternions(spotA.quaternion, spotB.quaternion, t);
          mesh.scale.set(THREE.MathUtils.lerp(spotA.width, spotB.width, t), THREE.MathUtils.lerp(spotA.height, spotB.height, t), 1);
        } else {
          mesh.position.copy(spot.position);
          mesh.quaternion.copy(spot.quaternion);
          mesh.scale.set(spot.width, spot.height, 1);
        }
        // idle: a slow breath, anchored at the feet
        const breath = calm ? 0 : Math.sin(clock.elapsedTime * 1.15) * 0.006;
        mesh.position.addScaledVector(tmp.c.set(0, 1, 0).applyQuaternion(mesh.quaternion), mesh.scale.y * breath * 0.5 - (1 - opacity) * 0.5);
        mesh.scale.y *= 1 + breath;
        const texture = textures[POSES.indexOf(pose)];
        // swapping one prepared texture for another needs no shader rebuild
        material.map = texture;
        material.opacity = opacity;
        // the character takes on a little of each world's light, with a coloured rim behind
        material.color.copy(WHITE).lerp(horizon, light ? 0.06 : 0.16).multiplyScalar(0.94);
        if (rim.current && rimMaterial.current) {
          rim.current.position.copy(mesh.position).addScaledVector(tmp.c.set(0.012 * mesh.scale.y, 0.006 * mesh.scale.y, -0.04).applyQuaternion(mesh.quaternion), 1);
          rim.current.quaternion.copy(mesh.quaternion);
          rim.current.scale.copy(mesh.scale);
          rimMaterial.current.map = texture;
          rimMaterial.current.color.copy(sun);
          rimMaterial.current.opacity = opacity * 0.75;
        }
        if (shadow.current) {
          shadow.current.position.copy(mesh.position).addScaledVector(tmp.c.set(0, 1, 0).applyQuaternion(mesh.quaternion), -mesh.scale.y * 0.49);
          shadow.current.scale.set(mesh.scale.x * 0.42, mesh.scale.x * 0.14, 1);
          (shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.32 * opacity;
        }
      }
    }

    // SceneTransitionManager: light fills the lens while the camera passes through a threshold
    if (veil.current) {
      let strength = 0, color = "";
      if (!calm && st.focus < 0.1) {
        for (const v of VEILS) {
          const near = Math.max(0, 1 - Math.abs(cam.position.z - v.z) / 11);
          if (near > strength) {
            strength = near;
            color = v.color;
          }
        }
      }
      const key = Math.min(0.92, strength * strength * 1.15).toFixed(3) + color;
      // the page is only touched when something actually changes
      if (key !== st.veil) {
        st.veil = key;
        veil.current.style.opacity = key.slice(0, 5);
        if (color) veil.current.style.backgroundColor = color;
      }
    }
    const cine = calm || !next.via ? "0" : bell(raw).toFixed(3);
    if (cine !== st.cine) {
      st.cine = cine;
      bars.current?.style.setProperty("--cine", cine);
    }

    world.ticks.forEach((tick) => tick(world.time.value, cam.position.z));
    govern(delta);

    // the world is revealed once its shaders are ready and it has drawn a real frame
    if (warm() && !announced.current) {
      announced.current = true;
      onReady();
    }
  });

  return (
    <>
      <hemisphereLight ref={(l) => { lights.current.hemi = l; }} />
      <directionalLight ref={(l) => { lights.current.sun = l; }} position={[18, 26, 12]} intensity={1.7} />
      <group ref={sky}>
        <Sky uniforms={uniforms} />
        <Range uniforms={uniforms} radius={300} depth={0.45} seed={3.1} />
        <Range uniforms={uniforms} radius={270} depth={0.85} seed={11.7} />
      </group>
      <mesh ref={shadow} renderOrder={4}>
        <circleGeometry args={[1, 32]} />
        <meshBasicMaterial color="#0a0614" transparent depthWrite={false} />
      </mesh>
      <mesh ref={rim} renderOrder={4}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial ref={rimMaterial} map={textures[1]} transparent alphaTest={0.02} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
      </mesh>
      <mesh ref={hero} renderOrder={5}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial ref={heroMaterial} map={textures[1]} transparent alphaTest={0.02} fog={false} toneMapped={false} />
      </mesh>
    </>
  );
}

function CinematicWorld(props: Props) {
  // the waypoint the visitor arrives at: only what can be seen from there is built before the opening
  const [start] = useState(() => Math.max(0, Math.min(SHOTS.length - 1, Math.round(props.story.at(window.scrollY)))));
  const world = useMemo<WorldState>(() => ({ ticks: new Set(), time: { value: 0 }, target: null, ready: false, lowPower: false, startZ: SHOTS[start].pos[2] }), [start]);
  const [dpr, setDpr] = useState(1);
  const uniforms = useMemo(skyUniforms, []);
  const { compact } = props;
  return (
    <Canvas
      flat
      dpr={dpr}
      frameloop={props.paused ? "never" : "always"}
      camera={{ position: [0, 8, 36], fov: 56, near: 0.3, far: 620 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ scene, gl }) => {
        gl.domElement.addEventListener("webglcontextlost", () => {
          if (!world.ready) props.onFail();
        });
        // asking the driver for shader logs blocks the page until compilation ends
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
        scene.fog = new THREE.Fog("#ff9d6e", 26, 135);
      }}
    >
      <WorldContext.Provider value={world}>
        <Director {...props} uniforms={uniforms} world={world} onDpr={setDpr} start={start} />
        <Lights />
        <Ground />
        <Road />
        <Grass density={compact ? 16 : 46} />
        <Motes count={compact ? 120 : 300} />
        <Scenery towers={compact ? 60 : 130} />
        <Details compact={compact} />
        {compact ? <PlainRender /> : <Lens light={props.light} calm={props.calm} />}
      </WorldContext.Provider>
    </Canvas>
  );
}

// re-rendered only when something the world depends on changes, never for page-only updates
export default memo(CinematicWorld);
