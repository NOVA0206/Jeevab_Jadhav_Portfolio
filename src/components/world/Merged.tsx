"use client";

/*
 * Draws every rigid group of toon objects (and their ink outlines) in as few calls as possible.
 * Meshes that share a look are baked into one geometry; groups marked `dynamic` keep their own motion
 * and are baked separately. The picture is identical.
 */

import { useEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

function lookOf(mesh: THREE.Mesh) {
  const material = mesh.material as THREE.Material;
  if (Array.isArray(mesh.material) || (mesh as THREE.InstancedMesh).isInstancedMesh || material.transparent) return null;
  if (material instanceof THREE.MeshToonMaterial) {
    return material.map ? null : `toon ${material.color.getHexString()} ${material.emissive.getHexString()} ${material.emissiveIntensity}`;
  }
  const uniforms = (material as THREE.ShaderMaterial).uniforms;
  if (uniforms?.thickness && uniforms.color) return `ink ${uniforms.thickness.value} ${(uniforms.color.value as THREE.Color).getHexString()}`;
  return null;
}

export function Merged({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);

  useEffect(() => {
    const root = ref.current!;
    root.updateWorldMatrix(true, true);
    const inverse = root.matrixWorld.clone().invert();
    const groups = new Map<string, THREE.Mesh[]>();
    const visit = (object: THREE.Object3D) => {
      for (const child of object.children) {
        if (child.userData.dynamic || !child.visible) continue;
        const mesh = child as THREE.Mesh;
        const look = mesh.isMesh ? lookOf(mesh) : null;
        if (look) groups.set(look, [...(groups.get(look) ?? []), mesh]);
        visit(child);
      }
    };
    visit(root);

    const added: THREE.Mesh[] = [];
    const hidden: THREE.Mesh[] = [];
    groups.forEach((meshes) => {
      if (meshes.length < 2) return;
      const parts = meshes.map((mesh) => {
        const source = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        const part = new THREE.BufferGeometry();
        part.setAttribute("position", source.attributes.position);
        part.setAttribute("normal", source.attributes.normal);
        return part.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld));
      });
      const geometry = mergeGeometries(parts);
      parts.forEach((part) => part.dispose());
      if (!geometry) return;
      const merged = new THREE.Mesh(geometry, meshes[0].material);
      merged.renderOrder = meshes[0].renderOrder;
      merged.matrixAutoUpdate = false;
      merged.userData.dynamic = true;
      added.push(merged);
      hidden.push(...meshes);
    });
    // hiding a mesh would also hide its outline child, which has been merged on its own
    const skip = () => {};
    const originals = hidden.map((mesh) => mesh.updateMatrixWorld);
    hidden.forEach((mesh) => {
      mesh.visible = false;
      mesh.updateMatrixWorld = skip;
    });
    added.forEach((mesh) => root.add(mesh));

    return () => {
      added.forEach((mesh) => {
        root.remove(mesh);
        mesh.geometry.dispose();
      });
      hidden.forEach((mesh, i) => {
        mesh.visible = true;
        mesh.updateMatrixWorld = originals[i];
      });
    };
  }, []);

  return <group ref={ref}>{children}</group>;
}
