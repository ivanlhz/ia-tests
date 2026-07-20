"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { experience } from "@/lib/experience";
import { sampleCamera, escapementFocus } from "./timeline";
import { partRegistry } from "./registry";

/**
 * Scroll-driven cinematic camera. The path is a pure function of progress;
 * a light exponential damp removes scroll-step aliasing without breaking
 * determinism. During the escapement beat the target and framing blend
 * toward the balance wheel's actual world position, so the close-up stays
 * correct regardless of exploded-pose tuning. Inactive in explore mode
 * (OrbitControls owns the camera there).
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const balanceWorld = useMemo(() => new THREE.Vector3(), []);
  const currentTarget = useRef(new THREE.Vector3(0, 0, 0));
  const initialized = useRef(false);

  useFrame((_, delta) => {
    // OrbitControls own the camera in explore mode; on exit the damped lerp
    // below carries the camera smoothly back onto the story path.
    if (experience.state.mode === "explore") return;
    const t = experience.state.displayProgress;
    let fov = sampleCamera(t, pos, target);

    // Close-up on the real balance-wheel position during beat 5, framed a
    // touch off-centre so the pallet fork and escape wheel stay in shot.
    const focus = escapementFocus(t);
    if (focus > 0) {
      const balance = partRegistry.get("balance");
      if (balance) {
        balance.group.getWorldPosition(balanceWorld);
        target.lerp(new THREE.Vector3(balanceWorld.x + 0.3, balanceWorld.y + 0.14, balanceWorld.z + 0.15), focus);
        pos.lerp(new THREE.Vector3(balanceWorld.x - 0.55, balanceWorld.y - 0.62, balanceWorld.z + 2.1), focus);
        fov = fov + (27 - fov) * focus;
      }
    }

    // Portrait screens sit farther back so the watch never crops.
    const aspect = size.width / size.height;
    if (aspect < 1) {
      const back = 1 + (1 - aspect) * 0.75;
      pos.multiplyScalar(back);
    }

    const damp = initialized.current ? 1 - Math.exp(-9 * Math.min(delta, 0.1)) : 1;
    camera.position.lerp(pos, damp);
    currentTarget.current.lerp(target, damp);
    camera.lookAt(currentTarget.current);
    camera.fov += (fov - camera.fov) * damp;
    camera.updateProjectionMatrix();
    initialized.current = true;
  });

  return null;
}
