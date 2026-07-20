"use client";

import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { MatMap } from "@/lib/materials";
import {
  bridgeGeometry,
  gearGeometry,
  hairspringGeometry,
} from "./primitives";
import { PartGroup } from "./PartGroup";
import { usePartMats } from "./usePartMats";

export interface MovementRefs {
  center: RefObject<THREE.Group | null>;
  third: RefObject<THREE.Group | null>;
  fourth: RefObject<THREE.Group | null>;
  barrel: RefObject<THREE.Group | null>;
  escape: RefObject<THREE.Group | null>;
  pallet: RefObject<THREE.Group | null>;
  balanceOsc: RefObject<THREE.Group | null>;
  hairspring: RefObject<THREE.Group | null>;
  rotor: RefObject<THREE.Group | null>;
}

/* Wheel positions in the movement frame (x right, z toward 6 o'clock).
   Adjacent wheels sit at tip-circle contact so the train reads meshed. */
const POS = {
  center: [0, -0.125, 0] as const,
  third: [-0.3, -0.118, 0.1] as const,
  fourth: [-0.112, -0.125, 0.257] as const,
  barrel: [0.42, -0.14, -0.3] as const,
  escape: [0.053, -0.118, 0.352] as const,
  pallet: [-0.1, -0.125, 0.42] as const,
  balance: [-0.28, -0.24, 0.38] as const,
  rotor: [0.18, -0.31, -0.02] as const,
};

/* Main plate — perlage-finished foundation. */
function Plate({ mats }: { mats: MatMap }) {
  const [plate, polished] = usePartMats("plate", mats, ["plate", "polished"]);
  const chamfer = useMemo(() => new THREE.TorusGeometry(0.815, 0.008, 8, 96), []);
  return (
    <PartGroup id="plate">
      <mesh material={plate} position={[0, -0.06, 0]} receiveShadow>
        <cylinderGeometry args={[0.82, 0.82, 0.05, 96]} />
      </mesh>
      <mesh
        geometry={chamfer}
        material={polished}
        position={[0, -0.087, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />
    </PartGroup>
  );
}

/* Bridges, cocks, screws and jewels (all move as one assembly layer). */
function Bridges({ mats }: { mats: MatMap }) {
  const [bridge, polished, ruby, screwMat] = usePartMats("bridges", mats, [
    "bridge",
    "polished",
    "ruby",
    "polished",
  ]);

  const trainGeo = useMemo(
    () =>
      bridgeGeometry(
        [
          [0.22, -0.18],
          [0.3, 0.02],
          [0.18, 0.3],
          [0.02, 0.42],
          [-0.24, 0.4],
          [-0.44, 0.26],
          [-0.48, -0.02],
          [-0.34, -0.14],
          [-0.08, -0.2],
        ],
        0.04,
      ),
    [],
  );
  const barrelGeo = useMemo(
    () =>
      bridgeGeometry(
        [
          [0.22, -0.48],
          [0.42, -0.58],
          [0.62, -0.48],
          [0.66, -0.26],
          [0.54, -0.1],
          [0.34, -0.1],
          [0.2, -0.24],
        ],
        0.04,
      ),
    [],
  );
  const cockGeo = useMemo(
    () =>
      bridgeGeometry(
        [
          [-0.06, 0.28],
          [-0.1, 0.52],
          [-0.3, 0.62],
          [-0.56, 0.56],
          [-0.62, 0.38],
          [-0.48, 0.24],
          [-0.22, 0.2],
        ],
        0.04,
      ),
    [],
  );
  const palletCockGeo = useMemo(
    () =>
      bridgeGeometry(
        [
          [-0.2, 0.36],
          [-0.02, 0.34],
          [0.02, 0.48],
          [-0.04, 0.52],
          [-0.18, 0.5],
        ],
        0.03,
      ),
    [],
  );

  const jewelRef = useRef<THREE.InstancedMesh>(null!);
  const screwRef = useRef<THREE.InstancedMesh>(null!);

  const jewels = useMemo(
    () => [
      new THREE.Vector3(0, -0.148, 0),
      new THREE.Vector3(-0.3, -0.148, 0.1),
      new THREE.Vector3(-0.112, -0.148, 0.257),
      new THREE.Vector3(0.42, -0.178, -0.3),
      new THREE.Vector3(-0.1, -0.144, 0.42),
    ],
    [],
  );
  const screws = useMemo(
    () => [
      new THREE.Vector3(0.14, -0.15, -0.14),
      new THREE.Vector3(-0.4, -0.15, 0.2),
      new THREE.Vector3(0.06, -0.15, 0.34),
      new THREE.Vector3(0.52, -0.18, -0.44),
      new THREE.Vector3(-0.52, -0.184, 0.46),
      new THREE.Vector3(0.0, -0.144, 0.44),
    ],
    [],
  );

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    jewels.forEach((p, i) => {
      m.makeTranslation(p.x, p.y, p.z);
      jewelRef.current.setMatrixAt(i, m);
    });
    jewelRef.current.instanceMatrix.needsUpdate = true;
    screws.forEach((p, i) => {
      m.makeTranslation(p.x, p.y, p.z);
      screwRef.current.setMatrixAt(i, m);
    });
    screwRef.current.instanceMatrix.needsUpdate = true;
  }, [jewels, screws]);

  return (
    <PartGroup id="bridges">
      <mesh geometry={trainGeo} material={bridge} position={[0, -0.155, 0]} castShadow />
      <mesh geometry={barrelGeo} material={bridge} position={[0, -0.185, 0]} castShadow />
      <mesh geometry={cockGeo} material={bridge} position={[0, -0.19, 0]} castShadow />
      <mesh geometry={palletCockGeo} material={bridge} position={[0, -0.15, 0]} />
      <instancedMesh ref={jewelRef} args={[undefined, undefined, jewels.length]} material={ruby}>
        <cylinderGeometry args={[0.024, 0.024, 0.012, 16]} />
      </instancedMesh>
      <instancedMesh ref={screwRef} args={[undefined, undefined, screws.length]} material={screwMat}>
        <cylinderGeometry args={[0.02, 0.02, 0.014, 12]} />
      </instancedMesh>
      {/* polished sink rings around two jewels */}
      <mesh material={polished} position={[0, -0.152, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.035, 0.006, 8, 24]} />
      </mesh>
      <mesh material={polished} position={[-0.3, -0.152, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.035, 0.006, 8, 24]} />
      </mesh>
    </PartGroup>
  );
}

/* Going train — centre, third and fourth wheels with pinions. */
function GearTrain({ mats, refs }: { mats: MatMap; refs: MovementRefs }) {
  const [steel, brass] = usePartMats("geartrain", mats, ["gearSteel", "gearBrass"]);

  const centerGeo = useMemo(
    () => gearGeometry({ radius: 0.19, teeth: 42, thickness: 0.022, holeRadius: 0.045, spokes: 4 }),
    [],
  );
  const thirdGeo = useMemo(
    () => gearGeometry({ radius: 0.13, teeth: 32, thickness: 0.02, holeRadius: 0.032, spokes: 4 }),
    [],
  );
  const fourthGeo = useMemo(
    () => gearGeometry({ radius: 0.115, teeth: 30, thickness: 0.018, holeRadius: 0.028, spokes: 3 }),
    [],
  );

  return (
    <PartGroup id="geartrain">
      <group ref={refs.center} position={[...POS.center]}>
        <mesh geometry={centerGeo} material={brass} castShadow />
        <mesh material={steel} position={[0, 0.028, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.05, 16]} />
        </mesh>
      </group>
      <group ref={refs.third} position={[...POS.third]}>
        <mesh geometry={thirdGeo} material={steel} castShadow />
        <mesh material={brass} position={[0, -0.022, 0]}>
          <cylinderGeometry args={[0.022, 0.022, 0.04, 14]} />
        </mesh>
      </group>
      <group ref={refs.fourth} position={[...POS.fourth]}>
        <mesh geometry={fourthGeo} material={brass} castShadow />
        <mesh material={steel} position={[0, 0.022, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 0.04, 12]} />
        </mesh>
      </group>
    </PartGroup>
  );
}

/* Mainspring barrel with toothed drum and winding ratchet. */
function Barrel({ mats, refs }: { mats: MatMap; refs: MovementRefs }) {
  const [brass, steel, gold] = usePartMats("barrel", mats, [
    "gearBrass",
    "gearSteel",
    "gold",
  ]);
  const teethGeo = useMemo(
    () =>
      gearGeometry({
        radius: 0.295,
        teeth: 72,
        thickness: 0.03,
        toothDepth: 0.022,
        holeRadius: 0.27,
      }),
    [],
  );
  const ratchetGeo = useMemo(
    () =>
      gearGeometry({
        radius: 0.13,
        teeth: 36,
        thickness: 0.018,
        toothDepth: 0.02,
        holeRadius: 0.03,
        sharp: true,
      }),
    [],
  );
  return (
    <PartGroup id="barrel">
      <group ref={refs.barrel} position={[...POS.barrel]}>
        {/* drum */}
        <mesh material={brass} castShadow>
          <cylinderGeometry args={[0.27, 0.27, 0.085, 64]} />
        </mesh>
        {/* toothed ring */}
        <mesh geometry={teethGeo} material={brass} position={[0, 0.028, 0]} />
        {/* ratchet wheel */}
        <mesh geometry={ratchetGeo} material={steel} position={[0, -0.056, 0]} />
        {/* arbor nut */}
        <mesh material={gold} position={[0, -0.068, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.016, 6]} />
        </mesh>
        {/* drum cover */}
        <mesh material={steel} position={[0, 0.045, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.008, 64]} />
        </mesh>
      </group>
    </PartGroup>
  );
}

/* Swiss lever escapement — escape wheel + pallet fork with ruby stones. */
function Escapement({ mats, refs }: { mats: MatMap; refs: MovementRefs }) {
  const [steel, brass, ruby] = usePartMats("escapement", mats, [
    "gearSteel",
    "gearBrass",
    "ruby",
  ]);
  const escapeGeo = useMemo(
    () =>
      gearGeometry({
        radius: 0.075,
        teeth: 15,
        thickness: 0.014,
        toothDepth: 0.028,
        holeRadius: 0.018,
        spokes: 4,
        sharp: true,
      }),
    [],
  );

  return (
    <PartGroup id="escapement">
      <group ref={refs.escape} position={[...POS.escape]}>
        <mesh geometry={escapeGeo} material={steel} castShadow />
        <mesh material={brass} position={[0, -0.016, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.03, 10]} />
        </mesh>
      </group>
      <group ref={refs.pallet} position={[...POS.pallet]}>
        {/* fork body */}
        <mesh material={steel}>
          <boxGeometry args={[0.028, 0.012, 0.14]} />
        </mesh>
        {/* arms toward the escape wheel */}
        <mesh material={steel} position={[0.035, 0, -0.055]} rotation={[0, 0.5, 0]}>
          <boxGeometry args={[0.02, 0.012, 0.09]} />
        </mesh>
        <mesh material={steel} position={[-0.02, 0, -0.06]} rotation={[0, -0.4, 0]}>
          <boxGeometry args={[0.02, 0.012, 0.085]} />
        </mesh>
        {/* ruby pallet stones */}
        <mesh material={ruby} position={[0.062, 0, -0.088]} rotation={[0, 0.5, 0]}>
          <boxGeometry args={[0.014, 0.014, 0.03]} />
        </mesh>
        <mesh material={ruby} position={[-0.043, 0, -0.092]} rotation={[0, -0.4, 0]}>
          <boxGeometry args={[0.014, 0.014, 0.03]} />
        </mesh>
        {/* guard pin */}
        <mesh material={steel} position={[0, -0.005, 0.075]}>
          <cylinderGeometry args={[0.006, 0.006, 0.02, 8]} />
        </mesh>
      </group>
    </PartGroup>
  );
}

/* Balance wheel, hairspring, roller with impulse jewel, cap jewel. */
function Balance({ mats, refs }: { mats: MatMap; refs: MovementRefs }) {
  const [steel, gold, ruby, spring, blued] = usePartMats("balance", mats, [
    "gearSteel",
    "goldBright",
    "ruby",
    "hairspring",
    "blued",
  ]);

  const ringGeo = useMemo(() => new THREE.TorusGeometry(0.235, 0.016, 12, 72), []);
  const springGeo = useMemo(() => hairspringGeometry(5.5, 0.022, 0.185, 0.0045), []);

  const rimScrews = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      arr.push([Math.cos(a) * 0.245, 0, Math.sin(a) * 0.245]);
    }
    return arr;
  }, []);

  return (
    <PartGroup id="balance">
      <group position={[...POS.balance]}>
        {/* staff */}
        <mesh material={steel}>
          <cylinderGeometry args={[0.012, 0.012, 0.14, 10]} />
        </mesh>
        {/* oscillating assembly */}
        <group ref={refs.balanceOsc}>
          <mesh geometry={ringGeo} material={steel} rotation={[Math.PI / 2, 0, 0]} castShadow />
          {/* crossing arms */}
          <mesh material={steel}>
            <boxGeometry args={[0.47, 0.012, 0.05]} />
          </mesh>
          <mesh material={steel} rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[0.47, 0.012, 0.05]} />
          </mesh>
          {/* hub */}
          <mesh material={steel}>
            <cylinderGeometry args={[0.035, 0.035, 0.03, 20]} />
          </mesh>
          {/* gold timing screws on the rim */}
          {rimScrews.map((p, i) => (
            <mesh key={i} material={gold} position={p}>
              <cylinderGeometry args={[0.012, 0.012, 0.024, 10]} />
            </mesh>
          ))}
          {/* roller with impulse jewel */}
          <mesh material={blued} position={[0, -0.024, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.012, 20]} />
          </mesh>
          <mesh material={ruby} position={[0.04, -0.024, 0]}>
            <cylinderGeometry args={[0.007, 0.007, 0.024, 8]} />
          </mesh>
        </group>
        {/* hairspring (breathes in antiphase with the balance) */}
        <group ref={refs.hairspring} position={[0, 0.032, 0]}>
          <mesh geometry={springGeo} material={spring} />
          {/* stud */}
          <mesh material={blued} position={[0.185, 0.008, 0]}>
            <boxGeometry args={[0.02, 0.02, 0.02]} />
          </mesh>
        </group>
        {/* cap jewel */}
        <mesh material={ruby} position={[0, 0.062, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.01, 12]} />
        </mesh>
      </group>
    </PartGroup>
  );
}

/* Oscillating weight — half-disc with tungsten rim. */
function Rotor({ mats, refs }: { mats: MatMap; refs: MovementRefs }) {
  const [bridge, gold, steel] = usePartMats("rotor", mats, [
    "bridge",
    "gold",
    "gearSteel",
  ]);

  const rotorGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.66, -Math.PI / 2, Math.PI / 2, false);
    s.lineTo(0.14, 0);
    s.closePath();
    // decorative lightening arcs
    const h1 = new THREE.Path();
    h1.absarc(0.38, 0, 0.12, 0, Math.PI * 2, true);
    const h2 = new THREE.Path();
    h2.absarc(0.34, 0.34, 0.07, 0, Math.PI * 2, true);
    const h3 = new THREE.Path();
    h3.absarc(0.34, -0.34, 0.07, 0, Math.PI * 2, true);
    s.holes.push(h1, h2, h3);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.008,
      bevelSegments: 1,
      curveSegments: 24,
    });
    g.rotateX(Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }, []);

  const rimGeo = useMemo(() => {
    const g = new THREE.TorusGeometry(0.645, 0.02, 10, 64, Math.PI);
    g.rotateZ(-Math.PI / 2); // arc through +X, matching the half-disc
    g.rotateX(Math.PI / 2); // lay flat into the XZ plane
    return g;
  }, []);

  return (
    <PartGroup id="rotor">
      <group ref={refs.rotor} position={[...POS.rotor]}>
        <mesh geometry={rotorGeo} material={bridge} castShadow />
        <mesh geometry={rimGeo} material={gold} />
        {/* ball-bearing hub */}
        <mesh material={steel}>
          <cylinderGeometry args={[0.07, 0.07, 0.045, 24]} />
        </mesh>
        <mesh material={gold} position={[0, -0.026, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.012, 16]} />
        </mesh>
      </group>
    </PartGroup>
  );
}

export function MovementParts({ mats, refs }: { mats: MatMap; refs: MovementRefs }) {
  return (
    <>
      <Plate mats={mats} />
      <GearTrain mats={mats} refs={refs} />
      <Barrel mats={mats} refs={refs} />
      <Escapement mats={mats} refs={refs} />
      <Balance mats={mats} refs={refs} />
      <Bridges mats={mats} />
      <Rotor mats={mats} refs={refs} />
    </>
  );
}
