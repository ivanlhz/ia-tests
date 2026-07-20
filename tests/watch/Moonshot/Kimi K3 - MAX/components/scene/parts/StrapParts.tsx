"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { MatMap } from "@/lib/materials";
import { bentStrapGeometry } from "./primitives";
import { PartGroup } from "./PartGroup";
import { usePartMats } from "./usePartMats";
import { explodeAmount, PART_MAP } from "@/lib/timeline";
import { store } from "@/lib/store";

const STRAP_LEN = 1.2;
const BEND_R = 1.7;
const END_ANGLE = STRAP_LEN / BEND_R;
const END_Z = Math.sin(END_ANGLE) * BEND_R;
const END_DROP = (1 - Math.cos(END_ANGLE)) * BEND_R;

/* Leather strap in two pieces with a titanium pin buckle. */
export function StrapParts({ mats }: { mats: MatMap }) {
  const [leather, titanium, gold] = usePartMats("strap", mats, [
    "leather",
    "polished",
    "gold",
  ]);
  const lowerRef = useRef<THREE.Group>(null!);
  const upperRef = useRef<THREE.Group>(null!);

  const strapGeo = useMemo(() => {
    const g = bentStrapGeometry(STRAP_LEN, 0.62, 0.055, BEND_R);
    g.translate(0, 0, STRAP_LEN / 2); // lug end at local origin
    return g;
  }, []);

  const loopGeo = useMemo(() => new THREE.TorusGeometry(0.17, 0.022, 8, 32), []);
  const buckleFrame = useMemo(() => new THREE.TorusGeometry(0.16, 0.028, 10, 40), []);

  /* The strap is one part but separates along ±Z from the lugs. */
  useFrame(() => {
    const def = PART_MAP.get("strap");
    if (!def) return;
    const amt = Math.max(explodeAmount(store.smooth, def), store.exploreBlend);
    if (lowerRef.current) lowerRef.current.position.z = 0.99 + amt * 0.5;
    if (upperRef.current) upperRef.current.position.z = -0.99 - amt * 0.5;
  });

  return (
    <PartGroup id="strap">
      {/* 6 o'clock side */}
      <group ref={lowerRef} position={[0, -0.05, 0.99]}>
        <mesh geometry={strapGeo} material={leather} castShadow receiveShadow />
        {/* keeper loop */}
        <mesh
          geometry={loopGeo}
          material={leather}
          position={[0, -(1 - Math.cos(0.45 / BEND_R)) * BEND_R, 0.45]}
          rotation={[Math.PI / 2 - 0.45 / BEND_R, 0, 0]}
        />
      </group>
      {/* 12 o'clock side with buckle */}
      <group ref={upperRef} position={[0, -0.05, -0.99]} rotation={[0, Math.PI, 0]}>
        <mesh geometry={strapGeo} material={leather} castShadow receiveShadow />
        <group position={[0, -END_DROP, END_Z - 0.04]} rotation={[END_ANGLE, 0, 0]}>
          <mesh
            geometry={buckleFrame}
            material={titanium}
            rotation={[Math.PI / 2 - 0.35, 0, 0]}
            scale={[1.55, 1, 1]}
            castShadow
          />
          <mesh material={gold} rotation={[0, 0, Math.PI / 2]} position={[0, 0.02, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.3, 10]} />
          </mesh>
        </group>
      </group>
    </PartGroup>
  );
}
