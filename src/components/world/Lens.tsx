"use client";

/* The cinematic lens: bloom around light sources, then colour grade, vignette and film grain in one final pass */

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { useWorld } from "./kit";

const GRADE = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uShade: { value: 0.36 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uShade; varying vec2 vUv;
    vec3 toScreen(vec3 v){ return mix(pow(v, vec3(0.41666)) * 1.055 - 0.055, v * 12.92, vec3(lessThanEqual(v, vec3(0.0031308)))); }
    void main(){
      vec3 c = toScreen(clamp(texture2D(tDiffuse, vUv).rgb, 0.0, 1.0));
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(luma), c, 1.12);
      c += vec3(0.012, 0.004, 0.028) * (1.0 - smoothstep(0.0, 0.45, luma));
      vec2 d = vUv - 0.5;
      c *= 1.0 - uShade * smoothstep(0.18, 0.78, dot(d, d) * 2.1);
      float grain = fract(sin(dot(vUv * 913.7 + fract(uTime) * 17.0, vec2(12.9898, 78.233))) * 43758.5453);
      c += (grain - 0.5) * 0.028;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

/** Drawing without the lens, for small screens */
export function PlainRender() {
  const world = useWorld();
  useFrame((state) => {
    if (world.ready) state.gl.render(state.scene, state.camera);
  }, 1);
  return null;
}

export function Lens({ light, calm }: { light: boolean; calm: boolean }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const ratio = useThree((s) => s.viewport.dpr);
  const world = useWorld();

  const rig = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 });
    const composer = new EffectComposer(gl, target);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.55, 0.9);
    composer.addPass(bloom);
    const grade = new ShaderPass(GRADE);
    composer.addPass(grade);
    return { composer, bloom, grade, target };
  }, [gl, scene, camera]);

  useEffect(() => {
    rig.composer.setPixelRatio(ratio);
    rig.composer.setSize(size.width, size.height);
    // the glow is soft by nature, so it is computed at half resolution
    rig.bloom.setSize((size.width * ratio) / 2, (size.height * ratio) / 2);
  }, [rig, size, ratio]);

  useEffect(() => {
    // shaders are prepared against the same kind of target they will draw into
    world.target = rig.composer.readBuffer;
    return () => {
      world.target = null;
      rig.composer.dispose();
      rig.target.dispose();
      rig.bloom.dispose();
      rig.grade.dispose();
    };
  }, [rig, world]);

  // priority 1: runs after the director has moved the camera, and takes over drawing
  useFrame((state) => {
    if (!world.ready) return;
    rig.bloom.enabled = !world.lowPower;
    rig.bloom.strength = light ? 0.22 : 0.55;
    rig.bloom.threshold = light ? 1.05 : 0.86;
    rig.grade.uniforms.uShade.value = light ? 0.16 : 0.38;
    rig.grade.uniforms.uTime.value = calm ? 0 : state.clock.elapsedTime;
    rig.composer.render();
  }, 1);

  return null;
}
