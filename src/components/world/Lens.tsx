"use client";

/* The cinematic lens: bloom around light sources, then a soft vignette and film grain */

import { useEffect, useMemo, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

const GRADE = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uShade: { value: 0.36 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uShade; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(luma), c, 1.12);
      c += (vec3(0.012, 0.004, 0.028)) * (1.0 - smoothstep(0.0, 0.45, luma));
      vec2 d = vUv - 0.5;
      c *= 1.0 - uShade * smoothstep(0.18, 0.78, dot(d, d) * 2.1);
      float grain = fract(sin(dot(vUv * 913.7 + fract(uTime) * 17.0, vec2(12.9898, 78.233))) * 43758.5453);
      c += (grain - 0.5) * 0.028;
      gl_FragColor = vec4(c, 1.0);
    }`,
};

export function Lens({ light, calm }: { light: boolean; calm: boolean }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const ratio = useThree((s) => s.viewport.dpr);

  // 0 = full lens, 1 = lighter lens, 2 = plain rendering; steps down if the device cannot keep up
  const [level, setLevel] = useState(0);
  const meter = useMemo(() => ({ frames: 0, time: 0, warmup: 0 }), []);

  const rig = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 });
    const composer = new EffectComposer(gl, target);
    composer.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.55, 0.9);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
    const grade = new ShaderPass(GRADE);
    composer.addPass(grade);
    return { composer, bloom, grade, target };
  }, [gl, scene, camera]);

  useEffect(() => {
    const scale = level === 0 ? Math.min(ratio, 1.2) : 0.85;
    rig.composer.setPixelRatio(scale);
    rig.composer.setSize(size.width, size.height);
    // the glow is soft by nature, so it is computed at half resolution
    rig.bloom.setSize((size.width * scale) / 2, (size.height * scale) / 2);
  }, [rig, size, ratio, level]);

  useEffect(
    () => () => {
      rig.composer.dispose();
      rig.target.dispose();
    },
    [rig],
  );

  // priority 1: runs after the director has moved the camera, and takes over drawing
  useFrame((state, delta) => {
    meter.warmup += delta;
    if (meter.warmup > 3 && delta < 0.5 && level < 2) {
      meter.frames += 1;
      meter.time += delta;
      if (meter.time > 2.5) {
        if (meter.frames / meter.time < 42) setLevel((l) => l + 1);
        meter.frames = 0;
        meter.time = 0;
        meter.warmup = 2;
      }
    }
    if (level === 2) {
      state.gl.setRenderTarget(null);
      state.gl.render(state.scene, state.camera);
      return;
    }
    rig.bloom.strength = light ? 0.22 : 0.55;
    rig.bloom.threshold = light ? 1.05 : 0.86;
    rig.grade.uniforms.uShade.value = light ? 0.16 : 0.38;
    rig.grade.uniforms.uTime.value = calm ? 0 : state.clock.elapsedTime;
    rig.composer.render();
  }, 1);

  return null;
}
