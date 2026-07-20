"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { MatMap } from "@/lib/materials";
import { latheGeometry } from "./primitives";
import { PartGroup } from "./PartGroup";
import { usePartMats } from "./usePartMats";

/* Case middle — brushed titanium cup with polished bevel band and lugs. */
function CaseMiddle({ mats }: { mats: MatMap }) {
  const [titanium, polished, rehaut] = usePartMats("case", mats, [
    "titanium",
    "polished",
    "rehaut",
  ]);

  const caseGeo = useMemo(
    () =>
      latheGeometry([
        [0.6, -0.545],
        [0.9, -0.545],
        [0.97, -0.5],
        [0.997, -0.4],
        [1.006, -0.18],
        [1.006, 0.02],
        [0.99, 0.14],
        [0.955, 0.24],
        [0.93, 0.29],
        [0.885, 0.29],
        [0.875, 0.2],
        [0.868, -0.42],
        [0.62, -0.45],
        [0.6, -0.545],
      ]),
    [],
  );

  const bevelGeo = useMemo(
    () =>
      latheGeometry([
        [0.988, 0.04],
        [1.007, 0.075],
        [1.007, 0.115],
        [0.99, 0.145],
      ]),
    [],
  );

  const rehautGeo = useMemo(
    () =>
      latheGeometry([
        [0.862, 0.15],
        [0.906, 0.29],
      ]),
    [],
  );

  const lugGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.02, 0.09);
    s.lineTo(0.22, 0.06);
    s.lineTo(0.31, -0.01);
    s.lineTo(0.3, -0.09);
    s.lineTo(0.02, -0.09);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.15,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
      curveSegments: 4,
    });
    g.center();
    g.rotateY(Math.PI / 2); // lug extends along Z
    return g;
  }, []);

  const lugs: { pos: [number, number, number]; tilt: number }[] = [
    { pos: [0.3, 0.0, 0.95], tilt: 0.14 },
    { pos: [-0.3, 0.0, 0.95], tilt: 0.14 },
    { pos: [0.3, 0.0, -0.95], tilt: -0.14 },
    { pos: [-0.3, 0.0, -0.95], tilt: -0.14 },
  ];

  return (
    <PartGroup id="case">
      <mesh geometry={caseGeo} material={titanium} castShadow receiveShadow />
      <mesh geometry={bevelGeo} material={polished} castShadow />
      <mesh geometry={rehautGeo} material={rehaut} />
      {lugs.map((l, i) => (
        <mesh
          key={i}
          geometry={lugGeo}
          material={titanium}
          position={l.pos}
          rotation={[l.tilt, 0, 0]}
          castShadow
        />
      ))}
    </PartGroup>
  );
}

/* Bezel — polished ring with a sloped outer profile. */
function Bezel({ mats }: { mats: MatMap }) {
  const [polished, titanium] = usePartMats("bezel", mats, [
    "polished",
    "titanium",
  ]);
  const geo = useMemo(
    () =>
      latheGeometry([
        [0.925, 0.29],
        [1.048, 0.29],
        [1.052, 0.365],
        [1.005, 0.435],
        [0.928, 0.452],
      ]),
    [],
  );
  const gripGeo = useMemo(
    () =>
      latheGeometry([
        [1.046, 0.295],
        [1.05, 0.33],
        [1.05, 0.36],
        [1.046, 0.375],
      ]),
    [],
  );
  return (
    <PartGroup id="bezel">
      <mesh geometry={geo} material={polished} castShadow />
      <mesh geometry={gripGeo} material={titanium} castShadow />
    </PartGroup>
  );
}

/* Sapphire crystal — box-domed, transmissive. */
function Crystal({ mats }: { mats: MatMap }) {
  const [sapphire] = usePartMats("crystal", mats, ["sapphire"]);
  sapphire.side = THREE.DoubleSide;
  const geo = useMemo(
    () =>
      latheGeometry([
        [0.001, 0.3],
        [0.9, 0.3],
        [0.918, 0.34],
        [0.895, 0.425],
        [0.72, 0.487],
        [0.001, 0.505],
      ]),
    [],
  );
  return (
    <PartGroup id="crystal">
      <mesh geometry={geo} material={sapphire} />
    </PartGroup>
  );
}

/* Crown — fluted, screw-down, with a gold cap. */
function Crown({ mats }: { mats: MatMap }) {
  const [crownMat, gold] = usePartMats("crown", mats, ["crown", "gold"]);
  return (
    <PartGroup id="crown">
      {/* tube */}
      <mesh material={crownMat} position={[1.0, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.034, 0.034, 0.14, 24]} />
      </mesh>
      {/* head */}
      <mesh
        material={crownMat}
        position={[1.12, 0.02, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.088, 0.088, 0.1, 32]} />
      </mesh>
      {/* cap */}
      <mesh material={gold} position={[1.176, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.052, 0.062, 0.014, 32]} />
      </mesh>
    </PartGroup>
  );
}

/* Chronograph pushers at 2 and 4 o'clock. */
function Pushers({ mats }: { mats: MatMap }) {
  const [polished, titanium] = usePartMats("pushers", mats, [
    "polished",
    "titanium",
  ]);
  const pushers = [
    { angle: Math.PI / 5.2 },
    { angle: -Math.PI / 5.2 },
  ];
  return (
    <PartGroup id="pushers">
      {pushers.map((p, i) => {
        const x = Math.cos(p.angle);
        const z = Math.sin(p.angle);
        return (
          <group
            key={i}
            position={[x * 1.0, 0.02, z * 1.0]}
            rotation={[0, -p.angle, 0]}
          >
            <mesh material={titanium} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.03, 0.03, 0.1, 20]} />
            </mesh>
            <mesh
              material={polished}
              position={[0.075, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
              castShadow
            >
              <cylinderGeometry args={[0.052, 0.052, 0.075, 24]} />
            </mesh>
            <mesh material={titanium} position={[0.115, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.042, 0.048, 0.012, 24]} />
            </mesh>
          </group>
        );
      })}
    </PartGroup>
  );
}

/* Exhibition case back with sapphire window and screws. */
function CaseBack({ mats }: { mats: MatMap }) {
  const [darkSteel, polished, sapphire, screwMat] = usePartMats(
    "caseback",
    mats,
    ["darkSteel", "polished", "sapphire", "polished"],
  );
  sapphire.side = THREE.DoubleSide;

  const ringGeo = useMemo(
    () =>
      latheGeometry([
        [0.56, -0.552],
        [0.965, -0.552],
        [0.995, -0.505],
        [0.995, -0.462],
        [0.56, -0.462],
      ]),
    [],
  );

  const screws = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      arr.push([Math.cos(a) * 0.72, -0.558, Math.sin(a) * 0.72]);
    }
    return arr;
  }, []);

  return (
    <PartGroup id="caseback">
      <mesh geometry={ringGeo} material={darkSteel} receiveShadow />
      {/* decorative engraved ring */}
      <mesh material={polished} position={[0, -0.553, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.62, 0.9, 96]} />
      </mesh>
      {/* sapphire window */}
      <mesh material={sapphire} position={[0, -0.53, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.03, 64]} />
      </mesh>
      {screws.map((p, i) => (
        <mesh key={i} material={screwMat} position={p}>
          <cylinderGeometry args={[0.02, 0.02, 0.014, 12]} />
        </mesh>
      ))}
    </PartGroup>
  );
}

export function CaseParts({ mats }: { mats: MatMap }) {
  return (
    <>
      <CaseMiddle mats={mats} />
      <Bezel mats={mats} />
      <Crystal mats={mats} />
      <Crown mats={mats} />
      <Pushers mats={mats} />
      <CaseBack mats={mats} />
    </>
  );
}
