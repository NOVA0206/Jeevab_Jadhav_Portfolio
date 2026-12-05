"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

interface FloatingGeometryProps {
  reducedMotion?: boolean;
  simplified?: boolean;
}

export function FloatingGeometry({
  reducedMotion = false,
  simplified = false,
}: FloatingGeometryProps) {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    if (outerRef.current) {
      outerRef.current.rotation.y += dt * 0.18;
      outerRef.current.rotation.x += dt * 0.07;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= dt * 0.28;
      innerRef.current.rotation.z += dt * 0.12;
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += dt * 0.14;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.x -= dt * 0.11;
    }
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.4}
      rotationIntensity={reducedMotion ? 0 : 0.22}
      floatIntensity={reducedMotion ? 0 : 0.45}
    >
      <group>
        {/* Outer Architectural Wireframe / Brushed Metal Polyhedron */}
        <mesh ref={outerRef}>
          <icosahedronGeometry args={[1.65, simplified ? 0 : 1]} />
          <meshStandardMaterial
            color="#22252e"
            metalness={0.88}
            roughness={0.28}
            wireframe
            transparent
            opacity={0.55}
          />
        </mesh>

        {/* Translucent Glass Mid-Shell */}
        <mesh ref={innerRef}>
          <octahedronGeometry args={[1.18, 0]} />
          <meshPhysicalMaterial
            color="#17191F"
            metalness={0.2}
            roughness={0.12}
            transmission={simplified ? 0 : 0.65}
            transparent
            opacity={simplified ? 0.7 : 0.88}
            thickness={0.9}
            ior={1.45}
          />
        </mesh>

        {/* Inner Glowing Electric Orange Core */}
        <mesh>
          <dodecahedronGeometry args={[0.46, 0]} />
          <meshStandardMaterial
            color="#F97316"
            emissive="#F97316"
            emissiveIntensity={2.1}
            roughness={0.2}
            metalness={0.4}
          />
        </mesh>

        {/* Precision Orbital Rings */}
        <mesh ref={ringARef} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[2.25, 0.012, 12, simplified ? 48 : 96]} />
          <meshStandardMaterial
            color="#F97316"
            emissive="#F97316"
            emissiveIntensity={0.85}
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>

        {!simplified && (
          <mesh ref={ringBRef} rotation={[-Math.PI / 4, 0.5, 0.3]}>
            <torusGeometry args={[2.65, 0.008, 12, 96]} />
            <meshStandardMaterial
              color="#525663"
              metalness={0.95}
              roughness={0.25}
              transparent
              opacity={0.55}
            />
          </mesh>
        )}
      </group>
    </Float>
  );
}
