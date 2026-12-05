"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";

interface CapabilityNodesProps {
  activeCapabilityIndex: number;
  reducedMotion?: boolean;
}

const NODE_POSITIONS: [number, number, number][] = [
  [-1.9, 1.0, 0],
  [1.9, 1.0, -0.4],
  [-1.7, -1.0, 0.3],
  [1.8, -1.0, -0.2],
];

const CONNECTIONS: [[number, number, number], [number, number, number]][] = [
  [NODE_POSITIONS[0], NODE_POSITIONS[1]],
  [NODE_POSITIONS[0], NODE_POSITIONS[2]],
  [NODE_POSITIONS[1], NODE_POSITIONS[3]],
  [NODE_POSITIONS[2], NODE_POSITIONS[3]],
  [NODE_POSITIONS[0], NODE_POSITIONS[3]],
  [NODE_POSITIONS[1], NODE_POSITIONS[2]],
];

export function CapabilityNodes({
  activeCapabilityIndex,
  reducedMotion = false,
}: CapabilityNodesProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.14;
  });

  return (
    <group ref={groupRef} position={[0, 0, -42]}>
      <pointLight
        position={[0, 0.8, 2]}
        color="#F97316"
        intensity={14}
        distance={14}
        decay={2}
      />

      {CONNECTIONS.map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color="#F97316"
          lineWidth={1}
          transparent
          opacity={0.22}
        />
      ))}

      {NODE_POSITIONS.map((pos, idx) => {
        const isActive = idx === activeCapabilityIndex;
        return (
          <group key={idx} position={pos}>
            <mesh scale={isActive ? 1.35 : 1}>
              <icosahedronGeometry args={[0.36, 0]} />
              <meshStandardMaterial
                color={isActive ? "#F97316" : "#232630"}
                emissive={isActive ? "#F97316" : "#000000"}
                emissiveIntensity={isActive ? 1.3 : 0}
                metalness={0.85}
                roughness={0.22}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
