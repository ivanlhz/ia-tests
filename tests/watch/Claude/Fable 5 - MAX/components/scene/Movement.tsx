"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { getMaterials } from "./materials";
import {
  gearGeometry, escapeWheelGeometry, hairspringGeometry,
  palletForkGeometry, rotorGeometry, bridgeGeometry,
} from "./geometry";
import { mechanics } from "./registry";
import { Part } from "./Part";

/** Calibre A01 — main plate, barrel, gear train, escapement, balance,
 *  bridges, rotor, screws and jewels. Groups are named after their
 *  timeline tracks; continuously moving wheels are child refs. */

const SCREW_SPOTS: [number, number, number][] = [
  [-0.9, 0.55, -0.22], [0.9, 0.6, -0.22], [0.95, -0.55, -0.22], [-0.85, -0.6, -0.22],
  [-0.15, 0.95, -0.22], [0.1, -0.95, -0.22], [-0.55, 0.1, -0.24], [0.6, 0.15, -0.24],
  [-0.42, 0.62, 0.19], [0.5, 0.55, 0.19], [0.35, -0.75, 0.19], [-0.6, -0.45, 0.19],
  [0.0, 0.35, -0.24], [-0.25, -0.2, -0.24],
];

const JEWEL_SPOTS: [number, number, number][] = [
  [-0.42, 0.3, -0.17], [0.02, 0, -0.17], [0.44, 0.3, -0.17], [0.62, -0.16, -0.17],
  [0.34, -0.5, -0.17], [0.1, -0.58, -0.17], [-0.3, -0.48, -0.2], [-0.3, -0.48, 0.05],
  [0.55, 0.02, 0.18], [-0.5, -0.05, 0.18],
];

function InstancedSet({ spots, geometry, material, name }: {
  spots: [number, number, number][];
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  name: string;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = new THREE.Matrix4();
    spots.forEach((p, i) => {
      m.makeTranslation(p[0], p[1], p[2]);
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [spots]);
  return <instancedMesh ref={ref} name={name} args={[geometry, material, spots.length]} />;
}

export function Movement() {
  const mat = getMaterials();

  const geo = useMemo(() => ({
    plate: new THREE.CylinderGeometry(1.08, 1.08, 0.09, 64).rotateX(Math.PI / 2),
    pipe: new THREE.CylinderGeometry(0.055, 0.055, 0.62, 16).rotateX(Math.PI / 2),
    barrelDrum: new THREE.CylinderGeometry(0.4, 0.4, 0.11, 40).rotateX(Math.PI / 2),
    axle: new THREE.CylinderGeometry(0.035, 0.035, 0.14, 10).rotateX(Math.PI / 2),
    balanceRim: new THREE.TorusGeometry(0.3, 0.032, 10, 48),
    spoke: new THREE.BoxGeometry(0.56, 0.045, 0.02),
    cock: new THREE.BoxGeometry(0.52, 0.13, 0.035),
    hub: new THREE.CylinderGeometry(0.11, 0.11, 0.06, 24).rotateX(Math.PI / 2),
    bearing: new THREE.TorusGeometry(0.15, 0.02, 8, 24),
    screw: new THREE.CylinderGeometry(0.032, 0.032, 0.026, 10).rotateX(Math.PI / 2),
    jewel: new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12).rotateX(Math.PI / 2),
  }), []);

  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  return (
    <>
      <Part id="mainPlate" position={[0, 0, 0]}>
        <mesh geometry={geo.plate} material={mat.movementSteel} />
        <mesh geometry={geo.pipe} material={mat.polishedSteel} position={[0, 0, 0.1]} />
      </Part>

      <Part id="bridgeFront" position={[0, 0, 0.17]}>
        <mesh geometry={bridgeGeometry(1.5, 0.5, 0.05, "front")} material={mat.movementSteel} rotation={[0, 0, 0.35]} position={[0, 0.3, 0]} />
        <mesh geometry={bridgeGeometry(0.95, 0.4, 0.05, "front2")} material={mat.movementSteel} rotation={[0, 0, -0.7]} position={[0.15, -0.45, 0]} />
      </Part>

      <Part id="barrel" position={[-0.42, 0.3, -0.08]} selectable>
        <mesh geometry={geo.barrelDrum} material={mat.brass} />
        <mesh ref={(o) => { mechanics.barrelRatchet = o; }} geometry={gearGeometry(0.34, 36, 0.03)} material={mat.brass} position={[0, 0, -0.075]} />
      </Part>

      <Part id="gearCenter" position={[0.02, 0, -0.08]} selectable>
        <mesh ref={(o) => { mechanics.gearCenter = o; }} geometry={gearGeometry(0.3, 32, 0.028)} material={mat.brass} />
        <mesh geometry={geo.axle} material={mat.polishedSteel} />
      </Part>

      <Part id="gearThird" position={[0.44, 0.3, -0.11]}>
        <mesh ref={(o) => { mechanics.gearThird = o; }} geometry={gearGeometry(0.22, 28, 0.025)} material={mat.brass} />
        <mesh geometry={geo.axle} material={mat.polishedSteel} />
      </Part>

      <Part id="gearFourth" position={[0.62, -0.16, -0.08]}>
        <mesh ref={(o) => { mechanics.gearFourth = o; }} geometry={gearGeometry(0.19, 24, 0.025)} material={mat.brass} />
        <mesh geometry={geo.axle} material={mat.polishedSteel} />
      </Part>

      <Part id="escapeWheel" position={[0.34, -0.5, -0.1]} selectable>
        <mesh ref={(o) => { mechanics.escapeWheel = o; }} geometry={escapeWheelGeometry(0.16, 0.02)} material={mat.movementSteel} />
      </Part>

      <Part id="palletFork" position={[0.1, -0.58, -0.1]} rotation={[0, 0, -1.2]}>
        <group ref={(o) => { mechanics.palletFork = o; }}>
          <mesh geometry={palletForkGeometry()} material={mat.polishedSteel} />
        </group>
      </Part>

      <Part id="balance" position={[-0.3, -0.48, -0.16]} selectable>
        <group ref={(o) => { mechanics.balanceWheel = o; }}>
          <mesh geometry={geo.balanceRim} material={mat.gold} />
          <mesh geometry={geo.spoke} material={mat.gold} />
          <mesh geometry={geo.spoke} material={mat.gold} rotation={[0, 0, Math.PI / 2]} />
        </group>
        <mesh ref={(o) => { mechanics.hairspring = o; }} geometry={hairspringGeometry()} material={mat.blackPolish} position={[0, 0, -0.05]} />
        <mesh geometry={geo.cock} material={mat.movementSteel} position={[0.26, 0, -0.09]} rotation={[0, 0, 0.5]} />
      </Part>

      <Part id="bridgeBack" position={[0, 0, -0.19]} selectable>
        <mesh geometry={bridgeGeometry(1.7, 0.55, 0.05, "back")} material={mat.movementSteel} rotation={[0, 0, -0.35]} position={[0, 0.25, 0]} />
        <mesh geometry={bridgeGeometry(1.1, 0.45, 0.05, "back2")} material={mat.movementSteel} rotation={[0, 0, 0.55]} position={[0.3, -0.35, 0]} />
      </Part>

      <Part id="rotor" position={[0, 0, -0.3]} selectable>
        <group ref={(o) => { mechanics.rotor = o; }}>
          <mesh geometry={rotorGeometry()} material={mat.gold} />
          <mesh geometry={geo.bearing} material={mat.polishedSteel} />
        </group>
        <mesh geometry={geo.hub} material={mat.polishedSteel} />
      </Part>

      <Part id="screws" position={[0, 0, 0]}>
        <InstancedSet spots={SCREW_SPOTS} geometry={geo.screw} material={mat.blackPolish} name="screwSet" />
      </Part>

      <Part id="jewels" position={[0, 0, 0]}>
        <InstancedSet spots={JEWEL_SPOTS} geometry={geo.jewel} material={mat.ruby} name="jewelSet" />
      </Part>
    </>
  );
}
