"use client";

import { FloatingGeometry } from "./FloatingGeometry";

interface HeroEnvironmentProps {
  reducedMotion?: boolean;
  simplified?: boolean;
}

export function HeroEnvironment({
  reducedMotion = false,
  simplified = false,
}: HeroEnvironmentProps) {
  return (
    <group position={[0, 0, 0]}>
      {/* Volumetric-style orange key light & cool rim */}
      <pointLight
        position={[1.8, 1.2, 2.5]}
        color="#F97316"
        intensity={18}
        distance={14}
        decay={2}
      />
      <pointLight
        position={[-3.2, -1.8, 1.5]}
        color="#3b82f6"
        intensity={3.5}
        distance={12}
        decay={2}
      />

      <group position={[1.45, 0.1, -0.4]}>
        <FloatingGeometry
          reducedMotion={reducedMotion}
          simplified={simplified}
        />
      </group>

      {/* Subtle architectural horizon ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.6, -1]}>
        <ringGeometry args={[3.2, 3.24, 64]} />
        <meshBasicMaterial color="#F97316" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}
