"use client";

import React, { Component, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { CoffeeCupModel } from "./CoffeeCupModel";
import { FloatingBeans } from "./FloatingBeans";

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

interface RigProps {
  /** Normalized progress across Hero (0–1) and RitualStage (1–2). >2 means past the 3D showcase. */
  stageProgress: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}

function SceneRig({ stageProgress, pointerRef, reducedMotion }: RigProps) {
  const cupGroup = useRef<THREE.Group>(null);
  const { size } = useThree();
  const isMobile = size.width < 768;

  useFrame((state, delta) => {
    if (!cupGroup.current) return;
    const sp = stageProgress.current;
    const mx = reducedMotion ? 0 : pointerRef.current.x;
    const my = reducedMotion ? 0 : pointerRef.current.y;

    let targetX = isMobile ? 0.0 : 1.72;
    let targetY = isMobile ? -1.08 : -0.14;
    let targetZ = isMobile ? -0.95 : 0.28;
    let targetRotX = 0.26;
    let targetRotY = -0.58;
    let targetRotZ = -0.05;
    let targetScale = isMobile ? 0.56 : 0.96;

    if (sp <= 1.0) {
      // Phase A (Hero -> Ritual opening): cup glides smoothly from right hero into center-right showcase
      const k = THREE.MathUtils.clamp(sp, 0, 1);
      const ease = k * k * (3 - 2 * k);
      targetX = THREE.MathUtils.lerp(
        isMobile ? 0.0 : 1.72,
        isMobile ? 0.0 : 0.95,
        ease
      );
      targetY = THREE.MathUtils.lerp(
        isMobile ? -1.08 : -0.14,
        isMobile ? -0.05 : -0.08,
        ease
      );
      targetZ = THREE.MathUtils.lerp(isMobile ? -0.95 : 0.28, 0.35, ease);
      targetRotX = THREE.MathUtils.lerp(0.26, 0.42, ease);
      targetRotY = THREE.MathUtils.lerp(-0.58, 0.42, ease);
      targetRotZ = THREE.MathUtils.lerp(-0.05, 0.04, ease);
      targetScale = THREE.MathUtils.lerp(
        isMobile ? 0.56 : 0.96,
        isMobile ? 0.72 : 1.02,
        ease
      );
    } else if (sp <= 1.65) {
      // Phase B (Mid Ritual): dramatic tilt & sweep leftward revealing swirling crema top
      const k = (sp - 1.0) / 0.65;
      const ease = k * k * (3 - 2 * k);
      targetX = THREE.MathUtils.lerp(
        isMobile ? 0.0 : 0.95,
        isMobile ? 0.0 : -0.88,
        ease
      );
      targetY = THREE.MathUtils.lerp(isMobile ? -0.05 : -0.08, 0.14, ease);
      targetZ = THREE.MathUtils.lerp(0.35, 0.52, ease);
      targetRotX = THREE.MathUtils.lerp(0.42, 0.88, ease);
      targetRotY = THREE.MathUtils.lerp(0.42, 2.05, ease);
      targetRotZ = THREE.MathUtils.lerp(0.04, -0.06, ease);
      targetScale = THREE.MathUtils.lerp(
        isMobile ? 0.72 : 1.02,
        isMobile ? 0.7 : 0.98,
        ease
      );
    } else {
      // Phase C (Ritual exit into Plantation Story): graceful pull-back & profile finish
      const k = THREE.MathUtils.clamp((sp - 1.65) / 0.7, 0, 1);
      const ease = k * k * (3 - 2 * k);
      targetX = THREE.MathUtils.lerp(isMobile ? 0.0 : -0.88, 0.25, ease);
      targetY = THREE.MathUtils.lerp(0.14, -0.45, ease);
      targetZ = THREE.MathUtils.lerp(0.52, -0.85, ease);
      targetRotX = THREE.MathUtils.lerp(0.88, 0.28, ease);
      targetRotY = THREE.MathUtils.lerp(2.05, 3.65, ease);
      targetRotZ = THREE.MathUtils.lerp(-0.06, 0.0, ease);
      targetScale = THREE.MathUtils.lerp(
        isMobile ? 0.7 : 0.98,
        isMobile ? 0.52 : 0.78,
        ease
      );
    }

    const damp = Math.min(1, delta * 4.4);
    cupGroup.current.position.x = THREE.MathUtils.lerp(
      cupGroup.current.position.x,
      targetX + mx * 0.22,
      damp
    );
    cupGroup.current.position.y = THREE.MathUtils.lerp(
      cupGroup.current.position.y,
      targetY - my * 0.14,
      damp
    );
    cupGroup.current.position.z = THREE.MathUtils.lerp(
      cupGroup.current.position.z,
      targetZ,
      damp
    );

    const idleSpin = reducedMotion
      ? 0
      : Math.sin(state.clock.elapsedTime * 0.35) * 0.07;
    cupGroup.current.rotation.x = THREE.MathUtils.lerp(
      cupGroup.current.rotation.x,
      targetRotX + my * 0.1,
      damp
    );
    cupGroup.current.rotation.y = THREE.MathUtils.lerp(
      cupGroup.current.rotation.y,
      targetRotY + mx * 0.22 + idleSpin,
      damp
    );
    cupGroup.current.rotation.z = THREE.MathUtils.lerp(
      cupGroup.current.rotation.z,
      targetRotZ,
      damp
    );
    const nextScale = THREE.MathUtils.lerp(
      cupGroup.current.scale.x,
      targetScale,
      damp
    );
    cupGroup.current.scale.setScalar(nextScale);
  });

  // Normalized 0..1 scroll progress for floating beans
  const beanScrollRef = useRef(0);
  useFrame(() => {
    beanScrollRef.current = THREE.MathUtils.clamp(stageProgress.current / 2.2, 0, 1);
  });

  return (
    <>
      <ambientLight intensity={0.44} color="#e7d6be" />
      <directionalLight
        position={[4.5, 5.2, 3.8]}
        intensity={2.75}
        color="#ffdcb0"
        castShadow
      />
      <directionalLight
        position={[-5.0, 2.0, -2.5]}
        intensity={1.25}
        color="#6a9578"
      />
      <pointLight position={[-1.5, 3.5, -3.5]} intensity={14} color="#d9aa62" />

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.9}
          color="#f4d49c"
          position={[5, 4, 2]}
          scale={[6, 4, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.35}
          color="#6d9278"
          position={[-5, 2, -2]}
          scale={8}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#462b1d"
          position={[0, -4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[12, 12, 1]}
        />
      </Environment>

      <group ref={cupGroup} position={[isMobile ? 0 : 1.72, isMobile ? -1.08 : -0.14, 0.28]}>
        <Float
          speed={reducedMotion ? 0 : 1.35}
          rotationIntensity={reducedMotion ? 0 : 0.08}
          floatIntensity={reducedMotion ? 0 : 0.16}
        >
          <CoffeeCupModel reducedMotion={reducedMotion} />
        </Float>
      </group>

      <FloatingBeans
        scrollProgress={beanScrollRef}
        reducedMotion={reducedMotion}
      />
    </>
  );
}

export function CoffeeScene() {
  const stageProgress = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      if (!gl) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }

    const updateScroll = () => {
      const heroEl = document.getElementById("top");
      const ritualEl = document.getElementById("ritual");
      const storyEl = document.getElementById("story");
      const y = window.scrollY;

      const heroHeight = heroEl?.offsetHeight || window.innerHeight;
      const ritualTop = ritualEl?.offsetTop ?? heroHeight;
      const storyTop = storyEl?.offsetTop ?? ritualTop + window.innerHeight * 1.6;
      const ritualSpan = Math.max(1, storyTop - ritualTop);

      if (y <= heroHeight) {
        stageProgress.current = y / Math.max(1, heroHeight);
      } else {
        stageProgress.current = 1 + (y - ritualTop) / ritualSpan;
      }

      // Smoothly fade the entire 3D showcase out as PlantationStory glides in
      if (containerRef.current) {
        const fadeStart = storyTop - window.innerHeight * 0.72;
        const fadeEnd = storyTop - window.innerHeight * 0.12;
        let opacity = 0.96;
        if (y > fadeStart) {
          const t = Math.min(1, (y - fadeStart) / Math.max(1, fadeEnd - fadeStart));
          opacity = 0.96 * (1 - t);
        }
        containerRef.current.style.opacity = opacity.toFixed(3);
        containerRef.current.style.visibility = opacity <= 0.01 ? "hidden" : "visible";
      }
    };

let scrollFrame = 0;

const scheduleScrollUpdate = () => {
  if (scrollFrame) return;

  scrollFrame = window.requestAnimationFrame(() => {
    scrollFrame = 0;
    updateScroll();
  });
};


    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    updateScroll();
    window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", updateScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", scheduleScrollUpdate);
  if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener("resize", updateScroll);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  if (!mounted || !webglOk) {
    return null;
  }

  return (
    <SceneErrorBoundary>
      <div
        ref={containerRef}
        className="pointer-events-none fixed inset-0 z-[15] transition-[opacity] duration-150"
        style={{ pointerEvents: "none" }}
        aria-hidden="true"
      >
        <Canvas
          shadows
          dpr={[1, 1.25]}
          camera={{ position: [0, 0.35, 6.2], fov: 36, near: 0.1, far: 40 }}
          gl={{
            antialias: false,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
            powerPreference: "high-performance",
          }}
          style={{ background: "transparent", pointerEvents: "none" }}
        >
          <SceneRig
            stageProgress={stageProgress}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
