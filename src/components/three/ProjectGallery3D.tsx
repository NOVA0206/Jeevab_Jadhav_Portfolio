"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ProjectGallery3DProps {
  selectedProjectIndex: number;
  reducedMotion?: boolean;
}

const ARTIFACT_POSITIONS: [number, number, number][] = [
  [-2.1, 0.7, -30.5],
  [2.1, 0.7, -31.0],
  [-1.9, -0.8, -32.2],
  [2.0, -0.7, -31.8],
];

export function ProjectGallery3D({
  selectedProjectIndex,
  reducedMotion = false,
}: ProjectGallery3DProps) {
  const refs = useRef<(THREE.Group | null)[]>([]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    refs.current.forEach((group, idx) => {
      if (!group) return;
      const speed = idx === selectedProjectIndex ? 0.45 : 0.15;
      group.rotation.y += dt * speed;
      group.rotation.x += dt * (speed * 0.35);
    });
  });

  return (
    <group>
      <pointLight
        position={[0, 1.5, -29]}
        color="#F97316"
        intensity={16}
        distance={16}
        decay={2}
      />

      {ARTIFACT_POSITIONS.map((pos, idx) => {
        const isSelected = idx === selectedProjectIndex;
        return (
          <group
            key={idx}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            position={pos}
            scale={isSelected ? 1.32 : 0.92}
          >
            {idx === 0 && (
              <mesh>
                <boxGeometry args={[0.85, 0.85, 0.85]} />
                <meshStandardMaterial
                  color={isSelected ? "#F97316" : "#22252e"}
                  emissive={isSelected ? "#F97316" : "#000000"}
                  emissiveIntensity={isSelected ? 0.9 : 0}
                  metalness={0.85}
                  roughness={0.22}
                  wireframe={!isSelected}
                />
              </mesh>
            )}
            {idx === 1 && (
              <mesh>
                <octahedronGeometry args={[0.68, 0]} />
                <meshStandardMaterial
                  color={isSelected ? "#F97316" : "#242730"}
                  emissive={isSelected ? "#F97316" : "#000000"}
                  emissiveIntensity={isSelected ? 0.95 : 0}
                  metalness={0.9}
                  roughness={0.2}
                />
              </mesh>
            )}
            {idx === 2 && (
              <mesh>
                <torusGeometry args={[0.55, 0.14, 16, 48]} />
                <meshStandardMaterial
                  color={isSelected ? "#F97316" : "#242730"}
                  emissive={isSelected ? "#F97316" : "#000000"}
                  emissiveIntensity={isSelected ? 0.95 : 0}
                  metalness={0.85}
                  roughness={0.22}
                />
              </mesh>
            )}
            {idx === 3 && (
              <mesh>
                <dodecahedronGeometry args={[0.64, 0]} />
                <meshStandardMaterial
                  color={isSelected ? "#F97316" : "#242730"}
                  emissive={isSelected ? "#F97316" : "#000000"}
                  emissiveIntensity={isSelected ? 1.05 : 0}
                  metalness={0.88}
                  roughness={0.18}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
