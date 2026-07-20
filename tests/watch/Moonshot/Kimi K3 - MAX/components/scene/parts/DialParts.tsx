"use client";

import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { MatMap } from "@/lib/materials";
import { handGeometry } from "./primitives";
import { PartGroup } from "./PartGroup";
import { usePartMats } from "./usePartMats";

export interface HandRefs {
  hour: RefObject<THREE.Group | null>;
  minute: RefObject<THREE.Group | null>;
  chrono: RefObject<THREE.Group | null>;
  smallSeconds: RefObject<THREE.Group | null>;
  chronoMinutes: RefObject<THREE.Group | null>;
}

const HOUR_ANGLE = -((10 + 9.5 / 60) / 12) * Math.PI * 2;
const MINUTE_ANGLE = -(9.5 / 60) * Math.PI * 2;

/* Dial with twin recessed counters and applied gold indices. */
function Dial({ mats }: { mats: MatMap }) {
  const [dialMat, subChrono, subSeconds, gold, darkSteel] = usePartMats(
    "dial",
    mats,
    ["dial", "subdial", "subdialSeconds", "goldBright", "darkSteel"],
  );

  const ringGeo = useMemo(() => new THREE.TorusGeometry(0.207, 0.006, 10, 64), []);

  return (
    <PartGroup id="dial">
      {/* main dial disc */}
      <mesh
        material={[darkSteel, dialMat, darkSteel]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <cylinderGeometry args={[0.862, 0.862, 0.04, 96]} />
      </mesh>
      {/* 30-minute counter at 3h */}
      <mesh material={[darkSteel, subChrono, darkSteel]} position={[0.4, 0.022, 0]}>
        <cylinderGeometry args={[0.205, 0.205, 0.014, 64]} />
      </mesh>
      <mesh
        geometry={ringGeo}
        material={gold}
        position={[0.4, 0.028, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      {/* small seconds at 9h */}
      <mesh material={[darkSteel, subSeconds, darkSteel]} position={[-0.4, 0.022, 0]}>
        <cylinderGeometry args={[0.205, 0.205, 0.014, 64]} />
      </mesh>
      <mesh
        geometry={ringGeo}
        material={gold}
        position={[-0.4, 0.028, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />
    </PartGroup>
  );
}

/* Applied baton indices (instanced, double baton at 12). */
function Indices({ mats }: { mats: MatMap }) {
  const [gold] = usePartMats("indices", mats, ["goldBright"]);
  const instRef = useRef<THREE.InstancedMesh>(null!);

  const placements = useMemo(() => {
    const arr: { pos: THREE.Vector3; rotY: number }[] = [];
    for (let i = 0; i < 12; i++) {
      if (i === 3 || i === 9) continue; // counters live there
      const theta = (i / 12) * Math.PI * 2;
      const r = 0.7;
      const mk = (dx: number) => ({
        pos: new THREE.Vector3(
          Math.sin(theta) * r + Math.cos(theta) * dx,
          0.026,
          -Math.cos(theta) * r + Math.sin(theta) * dx,
        ),
        rotY: theta,
      });
      if (i === 0) {
        arr.push(mk(-0.045));
        arr.push(mk(0.045));
      } else {
        arr.push(mk(0));
      }
    }
    return arr;
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const s = new THREE.Vector3(1, 1, 1);
    placements.forEach((p, i) => {
      q.setFromEuler(e.set(0, p.rotY, 0));
      m.compose(p.pos, q, s);
      instRef.current.setMatrixAt(i, m);
    });
    instRef.current.instanceMatrix.needsUpdate = true;
  }, [placements]);

  return (
    <PartGroup id="indices">
      <instancedMesh
        ref={instRef}
        args={[undefined, undefined, placements.length]}
        material={gold}
        castShadow
      >
        <boxGeometry args={[0.016, 0.018, 0.058]} />
      </instancedMesh>
    </PartGroup>
  );
}

/* Hands — dauphine hour/minute, stick chronograph, counter hands. */
function Hands({ mats, refs }: { mats: MatMap; refs: HandRefs }) {
  const [gold, goldBright, darkSteel] = usePartMats("hands", mats, [
    "gold",
    "goldBright",
    "darkSteel",
  ]);

  const hourGeo = useMemo(() => handGeometry(0.4, 0.052, 0.085, 0.012), []);
  const minuteGeo = useMemo(() => handGeometry(0.64, 0.042, 0.1, 0.01), []);
  const chronoGeo = useMemo(() => handGeometry(0.76, 0.012, 0.0, 0.006), []);
  const counterGeo = useMemo(() => handGeometry(0.15, 0.016, 0.04, 0.005), []);

  return (
    <PartGroup id="hands">
      {/* hour */}
      <group ref={refs.hour} position={[0, 0.048, 0]} rotation={[0, HOUR_ANGLE, 0]}>
        <mesh geometry={hourGeo} material={gold} castShadow />
      </group>
      {/* minute */}
      <group
        ref={refs.minute}
        position={[0, 0.066, 0]}
        rotation={[0, MINUTE_ANGLE, 0]}
      >
        <mesh geometry={minuteGeo} material={gold} castShadow />
      </group>
      {/* central chronograph seconds */}
      <group ref={refs.chrono} position={[0, 0.09, 0]}>
        <mesh geometry={chronoGeo} material={goldBright} />
        {/* counterweight */}
        <mesh material={goldBright} position={[0, 0, 0.13]}>
          <cylinderGeometry args={[0.03, 0.03, 0.008, 24]} />
        </mesh>
      </group>
      {/* centre cap */}
      <mesh material={goldBright} position={[0, 0.096, 0]}>
        <cylinderGeometry args={[0.034, 0.04, 0.026, 32]} />
      </mesh>
      {/* counter hands */}
      <group ref={refs.chronoMinutes} position={[0.4, 0.042, 0]}>
        <mesh geometry={counterGeo} material={goldBright} />
        <mesh material={darkSteel} position={[0, -0.006, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.01, 20]} />
        </mesh>
      </group>
      <group ref={refs.smallSeconds} position={[-0.4, 0.042, 0]}>
        <mesh geometry={counterGeo} material={goldBright} />
        <mesh material={darkSteel} position={[0, -0.006, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.01, 20]} />
        </mesh>
      </group>
    </PartGroup>
  );
}

export function DialParts({ mats, refs }: { mats: MatMap; refs: HandRefs }) {
  return (
    <>
      <Dial mats={mats} />
      <Indices mats={mats} />
      <Hands mats={mats} refs={refs} />
    </>
  );
}
