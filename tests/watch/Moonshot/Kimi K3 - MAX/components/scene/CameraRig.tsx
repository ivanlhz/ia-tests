"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { store } from "@/lib/store";
import { clamp01, easeInOutCubic, sampleCamera } from "@/lib/timeline";

const EXPLORE_POS = new THREE.Vector3(2.35, 1.5, 3.15);
const EXPLORE_TGT = new THREE.Vector3(0, -0.28, 0);
const EXPLORE_FOV = 32;

/**
 * Keyframed cinematic camera. While guided, the camera pose is a pure
 * function of scroll progress. Explore mode hands control to OrbitControls
 * with a smooth, damped handoff in both directions.
 */
export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const mode = useRef<"scroll" | "enter" | "orbit" | "exit">("scroll");

  const curTgt = useRef(new THREE.Vector3(0.16, 0, 0));
  const fromPos = useRef(new THREE.Vector3());
  const fromTgt = useRef(new THREE.Vector3());
  const balWorld = useRef(new THREE.Vector3(0, -0.24, 0.38));
  const lastFov = useRef(0);

  const vPos = useRef(new THREE.Vector3());
  const vTgt = useRef(new THREE.Vector3());
  const vGoal = useRef(new THREE.Vector3());

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const cam = state.camera as THREE.PerspectiveCamera;
    const p = store.smooth;
    const explore = store.discrete.explore;
    const blend = store.exploreBlend;
    const mobile = store.isMobile;

    /* --- sample the guided timeline --- */
    const bal = store.anchors.get("balance");
    if (bal) bal.getWorldPosition(balWorld.current);
    const s = sampleCamera(p, [
      balWorld.current.x,
      balWorld.current.y,
      balWorld.current.z,
    ]);

    const pos = vPos.current.set(s.pos[0], s.pos[1], s.pos[2]);
    const tgt = vTgt.current.set(s.tgt[0], s.tgt[1], s.tgt[2]);
    let fov = s.fov;
    if (mobile) {
      /* narrow viewport: lift the watch clear of the lower copy block and
         pull back so the whole piece fits between nav and headline */
      tgt.x *= 0.2;
      tgt.y += 0.52;
      pos.sub(tgt).multiplyScalar(1.58).add(tgt);
      fov += 9;
    }

    const explorePos = vGoal.current.copy(EXPLORE_POS);
    if (mobile) explorePos.multiplyScalar(1.28);

    /* --- mode machine --- */
    if (mode.current === "scroll" && explore) {
      mode.current = "enter";
      fromPos.current.copy(cam.position);
      fromTgt.current.copy(curTgt.current);
    }

    if (mode.current === "enter") {
      const e = easeInOutCubic(clamp01(blend));
      cam.position.lerpVectors(fromPos.current, explorePos, e);
      curTgt.current.lerpVectors(fromTgt.current, EXPLORE_TGT, e);
      fov = THREE.MathUtils.lerp(fov, EXPLORE_FOV, e);
      if (blend > 0.985 && controlsRef.current) {
        mode.current = "orbit";
        const c = controlsRef.current;
        c.enabled = true;
        c.target.copy(EXPLORE_TGT);
        c.update();
      }
    } else if (mode.current === "orbit") {
      const c = controlsRef.current;
      if (!explore) {
        mode.current = "exit";
        if (c) {
          c.enabled = false;
          fromPos.current.copy(cam.position);
          fromTgt.current.copy(c.target);
        }
      } else if (c) {
        // gently re-focus on the selected component
        const goal =
          store.discrete.selected && store.anchors.get(store.discrete.selected)
            ? store.anchors
                .get(store.discrete.selected)!
                .getWorldPosition(vGoal.current)
            : vGoal.current.copy(EXPLORE_TGT);
        c.target.lerp(goal, 1 - Math.exp(-3.5 * dt));
        curTgt.current.copy(c.target);
        fov = EXPLORE_FOV;
      }
    } else if (mode.current === "exit") {
      const e = easeInOutCubic(clamp01(blend));
      cam.position.lerpVectors(pos, fromPos.current, e);
      curTgt.current.lerpVectors(tgt, fromTgt.current, e);
      if (blend < 0.01) mode.current = "scroll";
    } else {
      // guided scroll — deterministic placement
      cam.position.copy(pos);
      curTgt.current.copy(tgt);
    }

    cam.lookAt(curTgt.current);
    if (Math.abs(fov - lastFov.current) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
      lastFov.current = fov;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={false}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      rotateSpeed={0.55}
      minDistance={1.1}
      maxDistance={7}
      enablePan={false}
    />
  );
}
