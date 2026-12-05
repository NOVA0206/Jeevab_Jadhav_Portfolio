"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface TimelineEnvironmentProps {
  reducedMotion?: boolean;
}

export function TimelineEnvironment({
  reducedMotion = false,
}: TimelineEnvironmentProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.25) * 0.04;
  });

  const nodes: [number, number, number][] = [
    [-2.4, 0.8, -8.5],
    [0.2, -0.2, -10.5],
    [2.5, 0.6, -12.5],
  ];

  return (
    <group ref={groupRef}>
      <pointLight
        position={[0, 1.5, -10]}
        color="#F97316"
        intensity={12}
        distance={14}
        decay={2}
      />

      {nodes.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh>
            <octahedronGeometry args={[0.38, 0]} />
            <meshStandardMaterial
              color={idx === 1 ? "#F97316" : "#242730"}
              emissive={idx === 1 ? "#F97316" : "#000000"}
              emissiveIntensity={idx === 1 ? 1.2 : 0}
              metalness={0.85}
              roughness={0.25}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.65, 0.01, 10, 48]} />
            <meshBasicMaterial color="#F97316" transparent opacity={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
