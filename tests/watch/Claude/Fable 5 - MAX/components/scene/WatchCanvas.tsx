"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { Watch } from "./Watch";
import { Lights } from "./Lights";
import { CameraRig } from "./CameraRig";
import { AnnotationTracker } from "./AnnotationTracker";
import { experience, type Quality } from "@/lib/experience";
import { useExperience } from "@/lib/hooks";

/** Signals readiness once the scene has rendered a few real frames, and
 *  pauses the loop entirely while the scene is off screen. */
function FrameGate() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);
  const frames = useRef(0);
  useFrame(() => {
    frames.current++;
    const threshold = experience.state.reducedMotion ? 1 : 4;
    if (frames.current === threshold) experience.setReady();
    // Halt rendering when neither the story pin nor the final section is
    // visible (solid editorial sections fully cover the canvas there).
    if (
      !experience.state.reducedMotion &&
      frames.current > 4 &&
      !experience.state.sceneVisible &&
      experience.state.mode === "story"
    ) {
      setFrameloop("never");
    }
  });
  useEffect(() => {
    if (experience.state.reducedMotion) {
      // Demand mode: nudge a few frames so env map + materials settle.
      const timers = Array.from({ length: 6 }, (_, i) => setTimeout(() => invalidate(), i * 150));
      return () => timers.forEach(clearTimeout);
    }
    const id = setInterval(() => {
      if (experience.state.sceneVisible || experience.state.mode === "explore") setFrameloop("always");
    }, 250);
    return () => clearInterval(id);
  }, [setFrameloop, invalidate]);
  return null;
}

/** Touch behaviour: vertical swipes over the canvas must scroll the page in
 *  story mode; explore mode captures gestures for orbiting. */
function TouchAction() {
  const gl = useThree((s) => s.gl);
  const { mode } = useExperience();
  useEffect(() => {
    gl.domElement.style.touchAction = mode === "explore" ? "none" : "pan-y";
  }, [gl, mode]);
  return null;
}

function ExploreControls() {
  const { mode } = useExperience();
  const camera = useThree((s) => s.camera);
  // Enter exploration from a three-quarter overview that clears the
  // exploded stack, wherever the story camera happened to be.
  useEffect(() => {
    if (mode === "explore") {
      camera.position.set(3.6, 1.8, 7.2);
      camera.lookAt(0, 0, 0);
    }
  }, [mode, camera]);
  if (mode !== "explore") return null;
  return (
    <OrbitControls
      enableDamping
      dampingFactor={0.08}
      enablePan={false}
      minDistance={3}
      maxDistance={10}
      minPolarAngle={Math.PI * 0.12}
      maxPolarAngle={Math.PI * 0.88}
      target={[0, 0, 0]}
    />
  );
}

export function WatchCanvas({ quality, reducedMotion }: { quality: Quality; reducedMotion: boolean }) {
  const dpr: [number, number] = quality === "high" ? [1, 2] : quality === "medium" ? [1, 1.5] : [1, 1.25];

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      experience.setPointer(
        (e.clientX / window.innerWidth) * 2 - 1,
        (e.clientY / window.innerHeight) * 2 - 1,
      );
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => window.removeEventListener("pointermove", onPointer);
  }, []);

  return (
    <Canvas
      dpr={dpr}
      shadows={quality === "high"}
      frameloop={reducedMotion ? "demand" : "always"}
      camera={{ position: [3.1, 1.3, 4.9], fov: 38, near: 0.1, far: 60 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
      }}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden="true"
      fallback={
        <div className="flex h-full items-center justify-center p-8 text-center text-sm text-[rgba(244,240,232,0.62)]">
          The AURELIS Chronographe No. 01 — a 40 mm titanium chronograph with the
          hand-finished automatic Calibre A01, 312 components, 72-hour reserve.
        </div>
      }
    >
      <CameraRig />
      <Lights quality={quality} />
      <Watch />
      <AnnotationTracker />
      <FrameGate />
      <TouchAction />
      <ExploreControls />
      {quality === "high" && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={1.05} intensity={0.22} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
