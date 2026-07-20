"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { getMaterials, applyEscapementDim } from "./materials";
import { handGeometry, chronoHandGeometry, caseBandGeometry, strapGeometry } from "./geometry";
import { partRegistry, mechanics } from "./registry";
import { Part } from "./Part";
import { Movement } from "./Movement";
import { experience, effectiveProgress } from "@/lib/experience";
import { PART_TRACKS, sampleTrack, escapementFocus, parallaxAmount, hoverWindow } from "./timeline";
import { syncHighlights } from "./interaction";

/**
 * AURELIS Chronographe No. 01 — procedural placeholder model.
 *
 * Every component the story addresses is an independent named group driven
 * by the scroll timeline; a production GLB (Draco/Meshopt compressed, nodes
 * named after the same track ids) can replace this file without touching
 * the timeline, camera, annotations or interaction systems.
 */

const HOUR_BASE = 10 + 9.5 / 60; // 10:09:30 — classic catalogue time
const MARKER_ANGLES = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);

function Markers({ material }: { material: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.BoxGeometry(0.045, 0.2, 0.028), []);
  useEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const axis = new THREE.Vector3(0, 0, 1);
    MARKER_ANGLES.forEach((a, i) => {
      q.setFromAxisAngle(axis, -a);
      m.compose(
        new THREE.Vector3(Math.sin(a) * 0.95, Math.cos(a) * 0.95, 0),
        q,
        new THREE.Vector3(1, 1, 1),
      );
      ref.current!.setMatrixAt(i, m);
    });
    ref.current!.instanceMatrix.needsUpdate = true;
    return () => geometry.dispose();
  }, [geometry]);
  return <instancedMesh ref={ref} args={[geometry, material, 12]} />;
}

export function Watch() {
  const mat = getMaterials();
  const rootRef = useRef<THREE.Group>(null);

  const geo = useMemo(() => ({
    crystal: new THREE.CylinderGeometry(1.18, 1.22, 0.07, 72).rotateX(Math.PI / 2),
    bezel: new THREE.TorusGeometry(1.28, 0.1, 14, 80),
    chamfer: new THREE.TorusGeometry(1.42, 0.022, 8, 80),
    lug: new THREE.BoxGeometry(0.24, 0.44, 0.26),
    // Non-indexed + recomputed normals → faceted sides that read as fluting.
    crownBody: (() => {
      const g = new THREE.CylinderGeometry(0.15, 0.15, 0.17, 16, 1).rotateZ(Math.PI / 2).toNonIndexed();
      g.computeVertexNormals();
      return g;
    })(),
    crownNeck: new THREE.CylinderGeometry(0.07, 0.07, 0.14, 12).rotateZ(Math.PI / 2),
    pusherBody: new THREE.BoxGeometry(0.2, 0.12, 0.16),
    pusherCap: new THREE.CylinderGeometry(0.075, 0.075, 0.1, 16).rotateZ(Math.PI / 2),
    backRing: new THREE.CylinderGeometry(1.26, 1.2, 0.1, 64).rotateX(Math.PI / 2),
    backGlass: new THREE.CylinderGeometry(0.92, 0.92, 0.03, 48).rotateX(Math.PI / 2),
    backTrim: new THREE.TorusGeometry(1.06, 0.02, 8, 64),
    dialPlate: new THREE.CylinderGeometry(1.14, 1.14, 0.028, 72).rotateX(Math.PI / 2),
    subdial: new THREE.CylinderGeometry(0.3, 0.3, 0.012, 40).rotateX(Math.PI / 2),
    subdialRing: new THREE.TorusGeometry(0.3, 0.011, 8, 40),
    logoPlate: new THREE.BoxGeometry(0.3, 0.08, 0.014),
    handCap: new THREE.CylinderGeometry(0.07, 0.07, 0.032, 20).rotateX(Math.PI / 2),
    chronoWeight: new THREE.CylinderGeometry(0.05, 0.05, 0.016, 14).rotateX(Math.PI / 2),
    stitch: new THREE.BoxGeometry(0.02, 1.9, 0.02),
    keeper: new THREE.BoxGeometry(0.98, 0.14, 0.16),
    buckle: new THREE.TorusGeometry(0.3, 0.045, 8, 28),
  }), []);

  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  /* -------------------------------------------------------------- */
  /* Master frame loop: timeline transforms + running mechanics.     */
  /* -------------------------------------------------------------- */
  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpRot = useMemo(() => new THREE.Euler(), []);

  useFrame((state, delta) => {
    const s = experience.state;
    // Smooth the raw scroll progress here — this useFrame is the first to
    // run inside the scene, so every other system reads the settled value.
    const k = 1 - Math.exp(-(s.reducedMotion ? 30 : 7) * Math.min(delta, 0.1));
    s.progress += (s.rawProgress - s.progress) * k;
    if (Math.abs(s.rawProgress - s.progress) < 0.0004) s.progress = s.rawProgress;

    // Display progress eases toward the mode target, so entering/leaving
    // explore mode reassembles gracefully instead of snapping.
    const modeK = 1 - Math.exp(-3.4 * Math.min(delta, 0.1));
    s.displayProgress += (effectiveProgress() - s.displayProgress) * modeK;
    if (Math.abs(effectiveProgress() - s.displayProgress) < 0.0004) s.displayProgress = effectiveProgress();
    const t = s.displayProgress;

    // Interaction is only live in the exploded window / explore mode —
    // clear stale hover or selection when the story moves on.
    if (s.mode === "story" && !hoverWindow(t) && (s.hovered || s.selected)) {
      experience.setHovered(null);
      experience.setSelected(null);
      syncHighlights();
      document.body.style.cursor = "";
    }

    // 1 — scroll timeline → part groups
    for (const id in PART_TRACKS) {
      const entry = partRegistry.get(id);
      if (!entry) continue;
      sampleTrack(PART_TRACKS[id], t, tmpPos, tmpRot);
      entry.group.position.set(entry.base.x + tmpPos.x, entry.base.y + tmpPos.y, entry.base.z + tmpPos.z);
      entry.group.rotation.set(entry.baseRot.x + tmpRot.x, entry.baseRot.y + tmpRot.y, entry.baseRot.z + tmpRot.z);
    }

    // 2 — running mechanics (frozen under reduced motion)
    const time = s.reducedMotion ? 8.72 : state.clock.elapsedTime;
    const m = mechanics;
    const minutes = 9.5 + time / 60;
    if (m.handHour) m.handHour.rotation.z = -((HOUR_BASE + time / 3600) / 12) * Math.PI * 2;
    if (m.handMinute) m.handMinute.rotation.z = -(minutes / 60) * Math.PI * 2;
    if (m.smallSeconds) m.smallSeconds.rotation.z = -((time % 60) / 60) * Math.PI * 2;

    const beatPhase = time * Math.PI * 2 * 4; // 28,800 vph → 4 Hz oscillation
    if (m.balanceWheel) m.balanceWheel.rotation.z = Math.sin(beatPhase) * 0.9;
    if (m.hairspring) {
      const b = 1 + Math.sin(beatPhase) * 0.045;
      m.hairspring.scale.set(b, b, 1);
    }
    if (m.palletFork) m.palletFork.rotation.z = Math.tanh(Math.sin(beatPhase + Math.PI / 2) * 3) * 0.11;
    if (m.escapeWheel) {
      const f = time * 8;
      const step = Math.floor(f);
      const fr = Math.min(1, (f - step) * 3.2);
      const eased = fr * fr * (3 - 2 * fr);
      m.escapeWheel.rotation.z = -(step + eased) * (Math.PI / 15);
    }
    if (m.gearFourth) m.gearFourth.rotation.z = (time / 60) * Math.PI * 2;
    if (m.gearThird) m.gearThird.rotation.z = -(time / 60) * Math.PI * 2 * 0.16 + 0.2;
    if (m.gearCenter) m.gearCenter.rotation.z = (time / 3600) * Math.PI * 2 + 0.55;
    if (m.barrelRatchet) m.barrelRatchet.rotation.z = time * 0.004;
    if (m.rotor) m.rotor.rotation.z = Math.sin(time * 0.4) * 0.7 - 0.4;

    // 3 — pointer parallax (intro + final product beats only)
    const root = rootRef.current;
    if (root) {
      const amount = s.mode === "explore" ? 0 : parallaxAmount(t);
      const targetRX = -s.pointerY * 0.055 * amount;
      const targetRY = s.pointerX * 0.09 * amount;
      const damp = 1 - Math.exp(-4 * Math.min(delta, 0.1));
      root.rotation.x += (targetRX - root.rotation.x) * damp;
      root.rotation.y += (targetRY - root.rotation.y) * damp;
      if (!s.reducedMotion) root.rotation.z = Math.sin(time * 0.18) * 0.006;
    }

    // 4 — escapement focus dims everything except the regulating organ
    applyEscapementDim(mat, escapementFocus(t));
  });

  return (
    <group ref={rootRef} name="watchRoot">
      {/* ------------------------- exterior ------------------------- */}
      <Part id="caseBand" position={[0, 0, 0]} selectable>
        <mesh geometry={caseBandGeometry()} material={mat.caseSteel} castShadow />
        <mesh geometry={geo.chamfer} material={mat.polishedSteel} position={[0, 0, 0.26]} />
        {[[-0.58, 1.28, -0.18], [0.58, 1.28, -0.18], [-0.58, -1.28, 0.18], [0.58, -1.28, 0.18]].map(([x, y, rx], i) => (
          <mesh key={i} geometry={geo.lug} material={mat.caseSteel} position={[x, y, -0.02]} rotation={[rx, 0, 0]} castShadow />
        ))}
      </Part>

      <Part id="bezel" position={[0, 0, 0.34]} selectable>
        <mesh geometry={geo.bezel} material={mat.polishedSteel} scale={[1, 1, 0.62]} castShadow />
      </Part>

      <Part id="crystal" position={[0, 0, 0.46]} selectable>
        <mesh geometry={geo.crystal} material={mat.sapphire} />
      </Part>

      <Part id="crown" position={[1.56, 0, 0]} selectable>
        <mesh geometry={geo.crownBody} material={mat.caseSteel} position={[0.09, 0, 0]} />
        <mesh geometry={geo.crownNeck} material={mat.polishedSteel} position={[-0.06, 0, 0]} />
      </Part>

      <Part id="pusherTop" position={[1.34, 0.66, 0]} rotation={[0, 0, 0.45]}>
        <mesh geometry={geo.pusherBody} material={mat.caseSteel} />
        <mesh geometry={geo.pusherCap} material={mat.polishedSteel} position={[0.14, 0, 0]} />
      </Part>
      <Part id="pusherBottom" position={[1.34, -0.66, 0]} rotation={[0, 0, -0.45]}>
        <mesh geometry={geo.pusherBody} material={mat.caseSteel} />
        <mesh geometry={geo.pusherCap} material={mat.polishedSteel} position={[0.14, 0, 0]} />
      </Part>

      <Part id="caseBack" position={[0, 0, -0.4]} selectable>
        <mesh geometry={geo.backRing} material={mat.caseSteel} />
        <mesh geometry={geo.backGlass} material={mat.sapphire} />
        <mesh geometry={geo.backTrim} material={mat.polishedSteel} />
      </Part>

      {/* --------------------------- dial --------------------------- */}
      <Part id="dial" position={[0, 0, 0.3]} selectable>
        <mesh geometry={geo.dialPlate} material={mat.dial} />
        <mesh geometry={geo.subdial} material={mat.dialRecess} position={[0.55, 0, 0.014]} />
        <mesh geometry={geo.subdial} material={mat.dialRecess} position={[-0.55, 0, 0.014]} />
        <mesh geometry={geo.subdialRing} material={mat.gold} position={[0.55, 0, 0.02]} />
        <mesh geometry={geo.subdialRing} material={mat.gold} position={[-0.55, 0, 0.02]} />
        <mesh geometry={geo.logoPlate} material={mat.gold} position={[0, 0.55, 0.022]} />
        {/* running small seconds at 9, 30-minute counter hand at 3 */}
        <group ref={(o) => { mechanics.smallSeconds = o; }} position={[-0.55, 0, 0.032]}>
          <mesh geometry={chronoHandGeometry(0.24)} material={mat.gold} />
        </group>
        <group position={[0.55, 0, 0.032]} rotation={[0, 0, 0.4]}>
          <mesh geometry={chronoHandGeometry(0.22)} material={mat.gold} />
        </group>
      </Part>

      <Part id="markers" position={[0, 0, 0.33]}>
        <Markers material={mat.gold} />
      </Part>

      {/* --------------------------- hands -------------------------- */}
      <Part id="handHour" position={[0, 0, 0.375]} selectable>
        <group ref={(o) => { mechanics.handHour = o; }}>
          <mesh geometry={handGeometry(0.58, 0.09, "hour")} material={mat.gold} />
        </group>
      </Part>
      <Part id="handMinute" position={[0, 0, 0.405]}>
        <group ref={(o) => { mechanics.handMinute = o; }}>
          <mesh geometry={handGeometry(0.88, 0.075, "minute")} material={mat.gold} />
        </group>
        <mesh geometry={geo.handCap} material={mat.gold} position={[0, 0, 0.01]} />
      </Part>
      <Part id="handChrono" position={[0, 0, 0.435]}>
        <mesh geometry={chronoHandGeometry(1.0)} material={mat.gold} />
        <mesh geometry={geo.chronoWeight} material={mat.gold} position={[0, -0.34, 0]} />
      </Part>

      {/* --------------------------- strap -------------------------- */}
      <Part id="strapTop" position={[0, 1.34, -0.03]} selectable>
        <mesh geometry={strapGeometry()} material={mat.leather} position={[0, 1.05, 0]} castShadow />
        <mesh geometry={geo.stitch} material={mat.leatherStitch} position={[-0.4, 1.0, 0.065]} />
        <mesh geometry={geo.stitch} material={mat.leatherStitch} position={[0.4, 1.0, 0.065]} />
        <mesh geometry={geo.keeper} material={mat.leather} position={[0, 1.35, -0.02]} />
      </Part>
      <Part id="strapBottom" position={[0, -1.34, -0.03]} rotation={[0, 0, Math.PI]} selectable>
        <mesh geometry={strapGeometry()} material={mat.leather} position={[0, 1.05, 0]} castShadow />
        <mesh geometry={geo.stitch} material={mat.leatherStitch} position={[-0.4, 1.0, 0.065]} />
        <mesh geometry={geo.stitch} material={mat.leatherStitch} position={[0.4, 1.0, 0.065]} />
        <mesh geometry={geo.buckle} material={mat.polishedSteel} position={[0, 2.05, -0.28]} rotation={[0.5, 0, 0]} scale={[1.15, 1, 1]} />
      </Part>

      {/* ------------------------- movement ------------------------- */}
      <Movement />
    </group>
  );
}
