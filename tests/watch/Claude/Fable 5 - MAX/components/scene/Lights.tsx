"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { experience } from "@/lib/experience";
import { lightSweep, groundShadowStrength, escapementFocus } from "./timeline";
import { partRegistry } from "./registry";

/**
 * Cinematic studio setup: a procedural dark environment (no network HDR),
 * a soft key with shadows on capable devices, a warm rim, a cool fill, and
 * a travelling highlight spot that sweeps the case in beats 1, 6 and 7.
 * During the escapement beat a narrow warm spot isolates the balance.
 */

function groundShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(0,0,0,0.62)");
  g.addColorStop(0.55, "rgba(0,0,0,0.28)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

export function Lights({ quality }: { quality: string }) {
  const sweepRef = useRef<THREE.SpotLight>(null);
  const focusRef = useRef<THREE.SpotLight>(null);
  const shadowRef = useRef<THREE.Mesh>(null);
  const shadowMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: groundShadowTexture(), transparent: true, depthWrite: false }),
    [],
  );
  const balanceWorld = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const t = experience.state.displayProgress;

    // Travelling highlight across the case.
    const sweep = lightSweep(t);
    const spot = sweepRef.current;
    if (spot) {
      spot.intensity = sweep.strength * 26;
      spot.position.set(Math.sin(sweep.angle) * 3.4, 1.4, 3.1);
      spot.target.position.set(0, 0, 0.4);
      spot.target.updateMatrixWorld();
    }

    // Escapement isolation spot follows the balance wheel.
    const focus = escapementFocus(t);
    const fSpot = focusRef.current;
    if (fSpot) {
      fSpot.intensity = focus * 30;
      const balance = partRegistry.get("balance");
      if (balance) {
        balance.group.getWorldPosition(balanceWorld);
        fSpot.position.set(balanceWorld.x - 0.7, balanceWorld.y - 0.5, balanceWorld.z + 2.2);
        fSpot.target.position.copy(balanceWorld);
        fSpot.target.updateMatrixWorld();
      }
    }

    // Grounding shadow only while the watch reads as assembled.
    const shadow = shadowRef.current;
    if (shadow) {
      const s = Math.min(1, Math.max(0, groundShadowStrength(t)));
      (shadow.material as THREE.MeshBasicMaterial).opacity = s * 0.55;
      const explore = experience.state.mode === "explore";
      shadow.visible = s > 0.02 && !explore;
    }
  });

  const shadows = quality === "high";

  return (
    <>
      <ambientLight intensity={0.14} color="#f2ead9" />

      {/* Key — soft overhead */}
      <directionalLight
        position={[1.8, 4.2, 3.4]}
        intensity={1.15}
        color="#fff4e2"
        castShadow={shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0004}
      />

      {/* Warm narrow rim */}
      <spotLight position={[-3.6, 0.8, -2.6]} angle={0.5} penumbra={0.9} intensity={9} color="#C8A66A" />
      {/* Controlled cool side fill */}
      <directionalLight position={[-3.2, -0.6, 2.6]} intensity={0.32} color="#c9d2da" />

      {/* Travelling highlight (beats 1, 6, 7) */}
      <spotLight ref={sweepRef} angle={0.32} penumbra={1} intensity={0} color="#ffedcf" distance={14} />
      {/* Escapement focus (beat 5) */}
      <spotLight ref={focusRef} angle={0.24} penumbra={0.85} intensity={0} color="#ffe3b8" distance={12} />

      {/* Grounding shadow */}
      <mesh ref={shadowRef} position={[0, -3.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7, 7]} />
        <primitive object={shadowMat} attach="material" />
      </mesh>

      {/* Dark studio environment — fully procedural, no external HDR fetch */}
      <Environment resolution={quality === "low" ? 64 : 256} frames={1}>
        <color attach="background" args={["#050403"]} />
        <Lightformer form="rect" intensity={3.2} position={[0, 4.5, 2]} rotation-x={Math.PI / 2} scale={[6.5, 3, 1]} color="#fff4e0" />
        <Lightformer form="rect" intensity={1.1} position={[-4.5, 0.8, 2.5]} rotation-y={Math.PI / 2} scale={[2, 4.5, 1]} color="#dfe3e8" />
        <Lightformer form="rect" intensity={2.6} position={[4.5, 0.2, -1.5]} rotation-y={-Math.PI / 2} scale={[0.7, 5.5, 1]} color="#C8A66A" />
        <Lightformer form="rect" intensity={0.5} position={[0, -4.5, -2]} rotation-x={-Math.PI / 2} scale={[5, 2.5, 1]} color="#2c261c" />
      </Environment>
    </>
  );
}
