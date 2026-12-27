"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface BeanData {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  speed: number;
  bobOffset: number;
  bobAmp: number;
  color: string;
}

function createCoffeeBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.16, 26, 20);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);

    // Elongate into coffee bean oval
    v.y *= 1.42;
    v.x *= 0.98;
    v.z *= 0.72;

    // Flatten the cleft face (z > 0 side) and carve S-shaped crease
    if (v.z > 0) {
      v.z *= 0.54;
      const ny = v.y / 0.23;
      const creaseCenter = Math.sin(ny * 1.9) * 0.022;
      const dist = Math.abs(v.x - creaseCenter);
      const groove = Math.exp(-Math.pow(dist / 0.036, 2.0));
      const verticalMask = Math.max(0, 1.0 - Math.pow(Math.abs(ny) * 0.92, 4.0));
      v.z -= groove * 0.068 * verticalMask;
    } else {
      // Gently round the back dome
      v.z *= 1.06;
    }

    pos.setXYZ(i, v.x, v.y, v.z);
  }

  geo.computeVertexNormals();
  return geo;
}

const BEAN_PRESETS: BeanData[] = [
  // Right framing cluster around cup
  { position: [2.7, 1.45, 0.8], rotation: [0.4, 0.8, 0.6], scale: 1.05, speed: 0.28, bobOffset: 0.2, bobAmp: 0.14, color: "#3d2214" },
  { position: [3.4, 0.2, -0.4], rotation: [1.1, 0.3, -0.5], scale: 1.22, speed: 0.21, bobOffset: 1.4, bobAmp: 0.18, color: "#2b160c" },
  { position: [1.95, 2.0, -0.7], rotation: [-0.5, 1.4, 0.2], scale: 0.92, speed: 0.34, bobOffset: 2.5, bobAmp: 0.12, color: "#4e2d1a" },
  { position: [2.9, -1.3, 0.6], rotation: [0.8, -0.4, 1.2], scale: 1.15, speed: 0.25, bobOffset: 3.1, bobAmp: 0.15, color: "#331c10" },
  { position: [1.45, -1.85, 1.1], rotation: [0.2, 2.1, -0.8], scale: 0.84, speed: 0.31, bobOffset: 0.9, bobAmp: 0.11, color: "#58341f" },
  // Left atmospheric drift beans
  { position: [-2.85, 1.55, -0.2], rotation: [0.7, 1.2, -0.3], scale: 1.12, speed: 0.23, bobOffset: 4.0, bobAmp: 0.16, color: "#3b2113" },
  { position: [-3.5, -0.25, 0.7], rotation: [-0.8, 0.5, 0.9], scale: 1.28, speed: 0.19, bobOffset: 2.0, bobAmp: 0.18, color: "#26140b" },
  { position: [-2.1, -1.65, -0.8], rotation: [1.3, -0.9, 0.4], scale: 0.96, speed: 0.29, bobOffset: 5.1, bobAmp: 0.13, color: "#4a2a18" },
  { position: [-1.4, 2.15, -1.4], rotation: [0.3, -1.5, 0.7], scale: 0.88, speed: 0.36, bobOffset: 1.7, bobAmp: 0.12, color: "#321b0f" },
  // Deep background parallax beans
  { position: [0.4, 2.4, -2.5], rotation: [0.9, 0.2, -1.1], scale: 0.78, speed: 0.18, bobOffset: 3.7, bobAmp: 0.12, color: "#2a160c" },
  { position: [-0.7, -2.2, -2.1], rotation: [-0.4, 1.8, 0.5], scale: 0.82, speed: 0.22, bobOffset: 0.6, bobAmp: 0.14, color: "#3e2315" },
  { position: [4.2, -0.9, -1.8], rotation: [0.5, -0.7, 1.0], scale: 1.0, speed: 0.2, bobOffset: 2.8, bobAmp: 0.16, color: "#2c170d" },
  { position: [-4.1, 0.9, -1.9], rotation: [-0.6, 0.9, -0.5], scale: 0.95, speed: 0.24, bobOffset: 4.5, bobAmp: 0.15, color: "#462717" },
  { position: [1.1, 1.1, 1.7], rotation: [0.6, 2.3, 0.4], scale: 0.66, speed: 0.39, bobOffset: 1.2, bobAmp: 0.1, color: "#52301c" },
  { position: [-1.6, 0.4, 1.9], rotation: [-0.7, 0.4, 1.3], scale: 0.62, speed: 0.35, bobOffset: 3.3, bobAmp: 0.09, color: "#361e11" },
];

interface FloatingBeansProps {
  scrollProgress: React.MutableRefObject<number>;
  reducedMotion?: boolean;
}

export function FloatingBeans({
  scrollProgress,
  reducedMotion = false,
}: FloatingBeansProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const beanGeo = useMemo(() => createCoffeeBeanGeometry(), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = scrollProgress.current;

    if (groupRef.current) {
      // Gentle vertical parallax drift tied to scroll
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        (p - 0.15) * 1.4,
        0.05
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        p * Math.PI * 0.65,
        0.04
      );
    }

    if (reducedMotion) return;

    meshRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const b = BEAN_PRESETS[i];
      mesh.rotation.x += delta * b.speed * 0.45;
      mesh.rotation.y += delta * b.speed * 0.65;
      mesh.position.y = b.position[1] + Math.sin(t * 0.8 + b.bobOffset) * b.bobAmp;
    });
  });

  return (
    <group ref={groupRef} name="floating-coffee-beans">
      {BEAN_PRESETS.map((bean, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          geometry={beanGeo}
          position={bean.position}
          rotation={bean.rotation}
          scale={bean.scale}
        >
          <meshStandardMaterial
            color={bean.color}
            roughness={0.46}
            metalness={0.08}
          />
        </mesh>
      ))}
    </group>
  );
}
