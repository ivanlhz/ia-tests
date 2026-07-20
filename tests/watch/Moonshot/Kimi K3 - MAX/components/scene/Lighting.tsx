"use client";

import { useRef } from "react";
import type * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { store } from "@/lib/store";
import { finalEdgeLight, lightSweepAngle, lightSweepIntensity } from "@/lib/timeline";
import { TIER_CONFIG } from "@/lib/quality";

/**
 * Dark showroom studio: soft overhead key, narrow warm rim, cool fill,
 * a roaming highlight that sweeps the case during the opening and finale,
 * and a custom Lightformer environment for metal reflections (no external
 * HDR fetch — everything renders locally).
 */
export function Lighting() {
  const sweep = useRef<THREE.SpotLight>(null!);
  const edge = useRef<THREE.PointLight>(null!);
  const tier = TIER_CONFIG[store.quality];

  useFrame(() => {
    const p = store.smooth;
    const a = lightSweepAngle(p) + 0.55;
    if (sweep.current) {
      sweep.current.position.set(Math.sin(a) * 3.6, 2.3, Math.cos(a) * 3.6);
      sweep.current.intensity = 55 * lightSweepIntensity(p);
    }
    if (edge.current) {
      edge.current.intensity = 18 * finalEdgeLight(p);
    }
  });

  return (
    <>
      <ambientLight intensity={0.1} />
      <hemisphereLight args={["#2a241c", "#050505", 0.4]} />

      {/* key — soft overhead */}
      <spotLight
        position={[2.4, 4.4, 2.2]}
        angle={0.55}
        penumbra={1}
        intensity={48}
        color="#fff3e0"
        castShadow={tier.shadows}
        shadow-mapSize={[tier.shadowMapSize, tier.shadowMapSize]}
        shadow-bias={-0.00018}
        shadow-camera-near={1.5}
        shadow-camera-far={12}
      />

      {/* rim — narrow warm from behind-left */}
      <spotLight
        position={[-3.6, 1.9, -2.4]}
        angle={0.42}
        penumbra={0.9}
        intensity={90}
        color="#eec27f"
      />

      {/* fill — controlled cool side */}
      <pointLight position={[-2.8, 0.7, 2.6]} intensity={5.5} color="#93a0b4" />

      {/* roaming warm highlight */}
      <spotLight
        ref={sweep}
        position={[3.6, 2.3, 1.2]}
        angle={0.32}
        penumbra={1}
        intensity={0}
        color="#ffd9a0"
      />

      {/* champagne edge light for the final product shot */}
      <pointLight ref={edge} position={[0.2, 0.5, 2.6]} intensity={0} color="#e2c98f" />

      {/* studio reflections */}
      <Environment resolution={tier.envResolution} frames={1} background={false}>
        <color attach="background" args={["#060504"]} />
        {/* overhead softbox */}
        <Lightformer
          intensity={1.15}
          position={[0, 4, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[7, 7, 1]}
          color="#d4d9e2"
        />
        {/* warm vertical strip, right */}
        <Lightformer
          intensity={1.7}
          position={[4, 1, 1.2]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[4.5, 0.55, 1]}
          color="#eac07f"
        />
        {/* cool strip, left */}
        <Lightformer
          intensity={0.8}
          position={[-4, 0.6, -1]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[4, 0.45, 1]}
          color="#8fa0b8"
        />
        {/* low frontal strip for the dial */}
        <Lightformer
          intensity={0.45}
          position={[0, 0.5, 4.6]}
          scale={[6, 0.3, 1]}
          color="#fff2dd"
        />
        {/* faint warm bounce from below */}
        <Lightformer
          intensity={0.35}
          position={[0, -1.2, -3.5]}
          scale={[5, 0.4, 1]}
          color="#c8a66a"
        />
      </Environment>
    </>
  );
}
