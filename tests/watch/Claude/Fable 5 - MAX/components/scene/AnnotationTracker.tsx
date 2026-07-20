"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { experience } from "@/lib/experience";
import { ANNOTATIONS, ANNOTATION_WINDOWS } from "@/lib/annotations";
import { partRegistry } from "./registry";

/**
 * Projects annotation anchors from 3D to screen space every frame and writes
 * the result into the experience store. The DOM layer consumes it in its own
 * rAF loop — no React state, no re-renders. Labels hide when their anchor is
 * behind the camera or outside the viewport.
 */
export function AnnotationTracker() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const s = experience.state;
    const t = s.displayProgress;
    const inStory = s.mode === "story";

    for (const def of ANNOTATIONS) {
      let state = s.annotations[def.id];
      if (!state) {
        state = { x: 0, y: 0, visible: false, opacity: 0 };
        s.annotations[def.id] = state;
      }

      const [start, end] = ANNOTATION_WINDOWS[def.beat];
      const fadeIn = Math.min(1, Math.max(0, (t - start) / 0.018));
      const fadeOut = Math.min(1, Math.max(0, (end - t) / 0.018));
      const opacity = inStory ? Math.min(fadeIn, fadeOut) : 0;

      if (opacity <= 0.01) {
        state.visible = false;
        state.opacity = 0;
        continue;
      }

      const entry = partRegistry.get(def.part);
      if (!entry) {
        state.visible = false;
        continue;
      }

      tmp.set(def.anchor[0], def.anchor[1], def.anchor[2]);
      entry.group.localToWorld(tmp);
      tmp.project(camera);

      // Behind the camera or outside the frustum → hidden.
      if (tmp.z > 1 || Math.abs(tmp.x) > 1.05 || Math.abs(tmp.y) > 1.05) {
        state.visible = false;
        state.opacity = 0;
        continue;
      }

      state.x = (tmp.x * 0.5 + 0.5) * size.width;
      state.y = (-tmp.y * 0.5 + 0.5) * size.height;
      state.visible = true;
      state.opacity = opacity;
    }
  });

  return null;
}
