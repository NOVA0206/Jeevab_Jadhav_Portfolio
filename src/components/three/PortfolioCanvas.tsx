"use client";

import { Suspense, useEffect, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { PROJECTS } from "@/data/portfolio";
import { PerformanceProfile } from "@/hooks/useDevicePerformance";
import { HeroEnvironment } from "./HeroEnvironment";
import { ParticleField } from "./ParticleField";
import { TimelineEnvironment } from "./TimelineEnvironment";
import { ProductUniverse } from "./ProductUniverse";
import { ProjectGallery3D } from "./ProjectGallery3D";
import { CapabilityNodes } from "./CapabilityNodes";
import { FinalPortal } from "./FinalPortal";

interface PortfolioCanvasProps {
  /** Continuous chapter position: 0 = entry, 6 = contact */
  journeyRef: RefObject<number>;
  selectedProjectId: string;
  activeLayerIndex: number;
  activeCapabilityIndex: number;
  performance: PerformanceProfile;
  skipMotion: boolean;
}

// Camera depth for each of the seven chapters, framed against the scene objects
const CHAPTER_DEPTHS = [5.5, -3.5, -13.5, -24, -35.5, -45, -54];

// Slight camera lean toward the selected project artifact (Chapter 04)
const PROJECT_LEAN: [number, number][] = [
  [-0.6, 0.2],
  [0.6, 0.2],
  [-0.55, -0.25],
  [0.6, -0.2],
];

function CameraRig({
  journeyRef,
  selectedProjectIndex,
  reducedMotion,
  isTouch,
}: {
  journeyRef: RefObject<number>;
  selectedProjectIndex: number;
  reducedMotion: boolean;
  isTouch: boolean;
}) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(0, 0, 5.5));
  const pointer = useRef({ x: 0, y: 0 });

  // The page content sits above the canvas, so track the pointer on window
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = 1 - (e.clientY / window.innerHeight) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, delta) => {
    const last = CHAPTER_DEPTHS.length - 1;
    const journey = Math.max(0, Math.min(last, journeyRef.current));
    const i = Math.min(last - 1, Math.floor(journey));
    const desiredZ = THREE.MathUtils.lerp(
      CHAPTER_DEPTHS[i],
      CHAPTER_DEPTHS[i + 1],
      journey - i
    );
    const progress = journey / last;
    let desiredX = Math.sin(progress * Math.PI * 3) * 0.65;
    let desiredY = Math.cos(progress * Math.PI * 2) * 0.28;

    if (!isTouch && !reducedMotion) {
      desiredX += pointer.current.x * 0.45;
      desiredY += pointer.current.y * 0.25;
    }

    const lean = PROJECT_LEAN[selectedProjectIndex];
    if (lean && Math.abs(journey - 3) < 0.6) {
      desiredX += lean[0];
      desiredY += lean[1];
    }

    const lerpFactor = reducedMotion ? 1 : Math.min(1, delta * 4.5);
    targetPos.current.set(desiredX, desiredY, desiredZ);
    camera.position.lerp(targetPos.current, lerpFactor);
    camera.lookAt(camera.position.x * 0.35, camera.position.y * 0.35, camera.position.z - 8);
  });

  return null;
}

export default function PortfolioCanvas({
  journeyRef,
  selectedProjectId,
  activeLayerIndex,
  activeCapabilityIndex,
  performance,
  skipMotion,
}: PortfolioCanvasProps) {
  const selectedProjectIndex = PROJECTS.findIndex((p) => p.id === selectedProjectId);
  const effectiveReducedMotion = performance.reducedMotion || skipMotion;
  const simplified = performance.tier !== "desktop";

  if (!performance.webglSupported || skipMotion) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-[#08090C]"
      >
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(circle at 72% 28%, rgba(249,115,22,0.16), transparent 48%), radial-gradient(circle at 22% 78%, rgba(23,25,31,0.9), transparent 55%)",
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    >
      <Canvas
        dpr={performance.dpr}
        camera={{ position: [0, 0, 5.5], fov: simplified ? 54 : 46, near: 0.1, far: 160 }}
        gl={{
          antialias: performance.tier === "desktop",
          powerPreference: "high-performance",
          alpha: false,
        }}
      >
        <color attach="background" args={["#08090C"]} />
        <fog attach="fog" args={["#08090C", 8, 36]} />

        <ambientLight intensity={0.32} />
        <directionalLight position={[5, 8, 5]} intensity={0.65} color="#EDEDED" />

        <Suspense fallback={null}>
          <CameraRig
            journeyRef={journeyRef}
            selectedProjectIndex={selectedProjectIndex}
            reducedMotion={effectiveReducedMotion}
            isTouch={performance.isTouch}
          />

          <ParticleField
            count={performance.particleCount}
            reducedMotion={effectiveReducedMotion}
          />

          <HeroEnvironment
            reducedMotion={effectiveReducedMotion}
            simplified={simplified}
          />

          <TimelineEnvironment reducedMotion={effectiveReducedMotion} />

          <ProductUniverse
            activeLayerIndex={activeLayerIndex}
            reducedMotion={effectiveReducedMotion}
            simplified={simplified}
          />

          <ProjectGallery3D
            selectedProjectIndex={selectedProjectIndex}
            reducedMotion={effectiveReducedMotion}
          />

          <CapabilityNodes
            activeCapabilityIndex={activeCapabilityIndex}
            reducedMotion={effectiveReducedMotion}
          />

          <FinalPortal reducedMotion={effectiveReducedMotion} />
        </Suspense>
      </Canvas>
    </div>
  );
}
