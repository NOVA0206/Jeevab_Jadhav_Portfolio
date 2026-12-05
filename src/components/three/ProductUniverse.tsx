"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ProductUniverseProps {
  activeLayerIndex: number;
  reducedMotion?: boolean;
  simplified?: boolean;
}

export function ProductUniverse({
  activeLayerIndex,
  reducedMotion = false,
  simplified = false,
}: ProductUniverseProps) {
  const orbitRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (orbitRef.current) {
      orbitRef.current.rotation.y += dt * 0.16;
    }
    if (coreRef.current) {
      coreRef.current.rotation.x += dt * 0.2;
      coreRef.current.rotation.y -= dt * 0.15;
    }
  });

  const layerCount = 6;
  const radius = 2.6;

  return (
    <group position={[1.8, 0, -20]}>
      <pointLight
        position={[0, 1, 1.5]}
        color="#F97316"
        intensity={16}
        distance={14}
        decay={2}
      />

      {/* Central Deal Intelligence Core */}
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.82, simplified ? 0 : 1]} />
        <meshStandardMaterial
          color="#1e2028"
          metalness={0.9}
          roughness={0.22}
          wireframe
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.38, 24, 24]} />
        <meshStandardMaterial
          color="#F97316"
          emissive="#F97316"
          emissiveIntensity={1.9}
        />
      </mesh>

      {/* Orbital Ring */}
      <mesh rotation={[Math.PI / 2.2, 0.15, 0]}>
        <torusGeometry args={[radius, 0.012, 12, 72]} />
        <meshBasicMaterial color="#F97316" transparent opacity={0.28} />
      </mesh>

      {/* 6 Ecosystem Layer Satellites */}
      <group ref={orbitRef}>
        {Array.from({ length: layerCount }).map((_, idx) => {
          const angle = (idx / layerCount) * Math.PI * 2;
          const x = Math.cos(angle) * radius;
          const z = Math.sin(angle) * radius;
          const y = Math.sin(angle * 2) * 0.45;
          const isActive = idx === activeLayerIndex;

          return (
            <mesh key={idx} position={[x, y, z]} scale={isActive ? 1.45 : 1}>
              <boxGeometry args={[0.34, 0.34, 0.34]} />
              <meshStandardMaterial
                color={isActive ? "#F97316" : "#262933"}
                emissive={isActive ? "#F97316" : "#000000"}
                emissiveIntensity={isActive ? 1.4 : 0}
                metalness={0.8}
                roughness={0.25}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
