"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface CoffeeCupModelProps {
  reducedMotion?: boolean;
}

function createCremaTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const cx = size / 2;
  const cy = size / 2;
  const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, size * 0.5);
  grad.addColorStop(0, "#7c451c");
  grad.addColorStop(0.45, "#a6672f");
  grad.addColorStop(0.75, "#5e3114");
  grad.addColorStop(0.92, "#2f1709");
  grad.addColorStop(1, "#1c0d05");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle tiger-stripe crema swirls
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 42; i++) {
    const angle = (i / 42) * Math.PI * 2;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    const r0 = 28 + (i % 5) * 20;
    const r1 = 185 + (i % 7) * 9;
    ctx.moveTo(r0, 0);
    ctx.bezierCurveTo(
      r0 + 35,
      18 * Math.sin(i * 1.4),
      r1 - 45,
      -26 * Math.cos(i * 0.9),
      r1,
      8 * Math.sin(i)
    );
    ctx.strokeStyle =
      i % 2 === 0
        ? "rgba(218, 166, 98, 0.24)"
        : "rgba(38, 18, 7, 0.28)";
    ctx.lineWidth = 3 + (i % 4) * 2.4;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
  }

  // Delicate spiral latte-crema rosette ring near center
  ctx.beginPath();
  for (let t = 0; t < Math.PI * 4; t += 0.08) {
    const r = t * 11.5;
    const x = Math.cos(t) * r;
    const y = Math.sin(t) * r;
    if (t === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "rgba(232, 194, 134, 0.16)";
  ctx.lineWidth = 5;
  ctx.stroke();

  // Micro crema bubbles near rim
  for (let i = 0; i < 240; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 135 + Math.random() * 100;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    const br = 0.8 + Math.random() * 2.2;
    ctx.fillStyle =
      Math.random() > 0.45
        ? "rgba(240, 204, 146, 0.22)"
        : "rgba(42, 20, 8, 0.24)";
    ctx.beginPath();
    ctx.arc(x, y, br, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createCeramicBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const shade = 105 + Math.floor(Math.random() * 48);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  // Subtle horizontal wheel-thrown stoneware lines
  for (let y = 0; y < size; y += 3) {
    const v = 122 + Math.floor(Math.sin(y * 0.42) * 10);
    ctx.fillStyle = `rgba(${v},${v},${v},0.3)`;
    ctx.fillRect(0, y, size, 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.needsUpdate = true;
  return texture;
}

const steamVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float heightFactor = uv.y;
    float waveX = sin(heightFactor * 3.8 - uTime * 0.95 + uPhase) * 0.16 * heightFactor;
    float waveZ = cos(heightFactor * 2.7 - uTime * 0.72 + uPhase * 1.4) * 0.11 * heightFactor;
    pos.x += waveX;
    pos.z += waveZ;
    pos.x *= 1.0 + heightFactor * 0.85;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const steamFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    float n1 = noise(vec2(vUv.x * 3.2 + sin(uTime * 0.25 + uPhase) * 0.3, vUv.y * 3.0 - uTime * 0.42 + uPhase));
    float n2 = noise(vec2(vUv.x * 6.5 - uTime * 0.18, vUv.y * 5.2 - uTime * 0.65 + uPhase * 1.7));
    float wisp = n1 * 0.65 + n2 * 0.35;

    float horizFade = smoothstep(0.0, 0.42, vUv.x) * smoothstep(1.0, 0.58, vUv.x);
    float vertFade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
    float alpha = horizFade * vertFade * smoothstep(0.28, 0.85, wisp) * uOpacity;

    vec3 baseColor = mix(vec3(0.84, 0.72, 0.54), vec3(0.96, 0.92, 0.86), vUv.y);
    gl_FragColor = vec4(baseColor, alpha);
  }
`;

export function CoffeeCupModel({ reducedMotion = false }: CoffeeCupModelProps) {
  const cremaRef = useRef<THREE.Mesh>(null);
  const steamRefs = useRef<(THREE.ShaderMaterial | null)[]>([]);

  const { cupGeo, innerGeo, saucerGeo, handleGeo, cremaTex, bumpTex, steamLayers } =
    useMemo(() => {
      // Sculpted outer ceramic cup profile (LatheGeometry)
      const outerPoints = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.56, 0.0),
        new THREE.Vector2(0.61, 0.04),
        new THREE.Vector2(0.59, 0.12),
        new THREE.Vector2(0.68, 0.26),
        new THREE.Vector2(0.86, 0.62),
        new THREE.Vector2(0.96, 1.05),
        new THREE.Vector2(1.01, 1.38),
        new THREE.Vector2(0.99, 1.44),
        new THREE.Vector2(0.92, 1.45),
        new THREE.Vector2(0.89, 1.38),
      ];
      const cupGeometry = new THREE.LatheGeometry(outerPoints, 64);

      // Smooth glazed inner wall profile
      const innerPoints = [
        new THREE.Vector2(0.0, 0.22),
        new THREE.Vector2(0.46, 0.24),
        new THREE.Vector2(0.64, 0.44),
        new THREE.Vector2(0.82, 0.88),
        new THREE.Vector2(0.89, 1.38),
        new THREE.Vector2(0.92, 1.45),
      ];
      const innerGeometry = new THREE.LatheGeometry(innerPoints, 64);

      // Minimal luxury saucer profile
      const saucerPoints = [
        new THREE.Vector2(0.0, -0.06),
        new THREE.Vector2(0.76, -0.06),
        new THREE.Vector2(0.84, -0.01),
        new THREE.Vector2(1.16, 0.04),
        new THREE.Vector2(1.48, 0.16),
        new THREE.Vector2(1.56, 0.21),
        new THREE.Vector2(1.52, 0.24),
        new THREE.Vector2(1.38, 0.17),
        new THREE.Vector2(0.92, 0.03),
        new THREE.Vector2(0.55, 0.01),
        new THREE.Vector2(0.0, 0.01),
      ];
      const saucerGeometry = new THREE.LatheGeometry(saucerPoints, 64);

      // Graceful ergonomic handle
      const handleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.93, 1.18, 0),
        new THREE.Vector3(1.29, 1.21, 0),
        new THREE.Vector3(1.48, 0.96, 0),
        new THREE.Vector3(1.37, 0.64, 0),
        new THREE.Vector3(1.06, 0.46, 0),
        new THREE.Vector3(0.78, 0.42, 0),
      ]);
      const handleGeometry = new THREE.TubeGeometry(handleCurve, 44, 0.088, 20, false);

      const crema = createCremaTexture();
      const bump = createCeramicBumpTexture();

      const layers = [
        { phase: 0.2, rotY: 0.0, opacity: 0.22, height: 1.85, width: 1.1, y: 2.15 },
        { phase: 1.7, rotY: 0.8, opacity: 0.17, height: 2.15, width: 0.95, y: 2.3 },
        { phase: 3.1, rotY: 1.6, opacity: 0.15, height: 1.95, width: 1.2, y: 2.2 },
        { phase: 4.4, rotY: 2.4, opacity: 0.18, height: 2.35, width: 0.9, y: 2.4 },
        { phase: 5.5, rotY: -0.7, opacity: 0.13, height: 2.05, width: 1.05, y: 2.25 },
      ];

      return {
        cupGeo: cupGeometry,
        innerGeo: innerGeometry,
        saucerGeo: saucerGeometry,
        handleGeo: handleGeometry,
        cremaTex: crema,
        bumpTex: bump,
        steamLayers: layers,
      };
    }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (cremaRef.current && !reducedMotion) {
      cremaRef.current.rotation.z += delta * 0.07;
    }
    steamRefs.current.forEach((mat) => {
      if (mat && !reducedMotion) {
        mat.uniforms.uTime.value = t;
      }
    });
  });

  return (
    <group name="koraput-cup-assembly" position={[0, -0.68, 0]}>
      {/* Sculpted Saucer */}
      <mesh geometry={saucerGeo} castShadow receiveShadow position={[0, -0.01, 0]}>
        <meshStandardMaterial
          color="#17100b"
          roughness={0.44}
          metalness={0.1}
          bumpMap={bumpTex}
          bumpScale={0.012}
        />
      </mesh>

      {/* Saucer Antique Gold Rim Filament */}
      <mesh position={[0, 0.222, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.54, 0.016, 16, 96]} />
        <meshStandardMaterial
          color="#c9a461"
          metalness={0.94}
          roughness={0.22}
        />
      </mesh>

      {/* Outer Cup Body */}
      <mesh geometry={cupGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#1d140e"
          roughness={0.4}
          metalness={0.1}
          bumpMap={bumpTex}
          bumpScale={0.015}
        />
      </mesh>

      {/* Glazed Interior */}
      <mesh geometry={innerGeo} receiveShadow>
        <meshStandardMaterial
          color="#241710"
          roughness={0.2}
          metalness={0.08}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Brushed Gold Upper Rim */}
      <mesh position={[0, 1.445, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.955, 0.022, 18, 96]} />
        <meshStandardMaterial
          color="#d2af6b"
          metalness={0.95}
          roughness={0.2}
        />
      </mesh>

      {/* Subtle Gold Signature Foot Band */}
      <mesh position={[0, 0.26, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.684, 0.014, 14, 72]} />
        <meshStandardMaterial
          color="#b88f4a"
          metalness={0.92}
          roughness={0.28}
        />
      </mesh>

      {/* Handle */}
      <mesh geometry={handleGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color="#1d140e"
          roughness={0.38}
          metalness={0.12}
          bumpMap={bumpTex}
          bumpScale={0.012}
        />
      </mesh>

      {/* Rich Espresso Crema Surface */}
      <mesh
        ref={cremaRef}
        position={[0, 1.24, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.855, 64]} />
        <meshPhysicalMaterial
          map={cremaTex}
          roughness={0.18}
          metalness={0.05}
          clearcoat={0.78}
          clearcoatRoughness={0.18}
        />
      </mesh>

      {/* Soft Rising Volumetric Steam Wisps */}
      {!reducedMotion &&
        steamLayers.map((layer, idx) => (
          <mesh
            key={idx}
            position={[0, layer.y, 0]}
            rotation={[0, layer.rotY, 0]}
          >
            <planeGeometry args={[layer.width, layer.height, 14, 24]} />
            <shaderMaterial
              ref={(el) => {
                steamRefs.current[idx] = el;
              }}
              vertexShader={steamVertexShader}
              fragmentShader={steamFragmentShader}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
              uniforms={{
                uTime: { value: 0 },
                uPhase: { value: layer.phase },
                uOpacity: { value: layer.opacity },
              }}
            />
          </mesh>
        ))}

      {/* Subtle Warm Espresso Pool Reflection Light inside rim */}
      <pointLight
        position={[0, 1.65, 0]}
        intensity={1.1}
        distance={3.4}
        color="#d9a157"
      />
    </group>
  );
}
