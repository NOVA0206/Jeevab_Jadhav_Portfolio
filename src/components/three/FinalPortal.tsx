"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface FinalPortalProps {
  reducedMotion?: boolean;
}

export function FinalPortal({ reducedMotion = false }: FinalPortalProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (ringRef.current) {
      ringRef.current.rotation.z += dt * 0.15;
    }
    if (innerRef.current) {
      innerRef.current.rotation.z -= dt * 0.22;
    }
  });

  return (
    <group position={[0, 0, -61]}>
      <pointLight
        position={[0, 0, 2]}
        color="#F97316"
        intensity={24}
        distance={18}
        decay={2}
      />

      {/* Outer Architectural Portal Ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[2.35, 0.06, 20, 96]} />
        <meshStandardMaterial
          color="#F97316"
          emissive="#F97316"
          emissiveIntensity={2.0}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Secondary Graphite Frame */}
      <mesh ref={innerRef}>
        <torusGeometry args={[1.85, 0.025, 16, 72]} />
        <meshStandardMaterial
          color="#3a3f4d"
          metalness={0.95}
          roughness={0.2}
        />
      </mesh>

      {/* Subtle Translucent Threshold Disc */}
      <mesh>
        <circleGeometry args={[1.8, 64]} />
        <meshBasicMaterial
          color="#F97316"
          transparent
          opacity={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
