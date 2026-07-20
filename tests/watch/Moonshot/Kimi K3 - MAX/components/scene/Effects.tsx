"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  DepthOfField,
  EffectComposer,
  Vignette,
} from "@react-three/postprocessing";
import type { DepthOfFieldEffect } from "postprocessing";
import { store } from "@/lib/store";
import { dimAmount } from "@/lib/timeline";
import { TIER_CONFIG } from "@/lib/quality";

/**
 * Restrained post: a fine vignette always, depth of field only during the
 * escapement beat (and only on capable hardware). No bloom — highlights are
 * earned by the lights, not the framebuffer.
 */
export function Effects() {
  const dof = useRef<DepthOfFieldEffect>(null!);
  const tier = TIER_CONFIG[store.quality];

  useFrame(() => {
    if (!dof.current || !tier.dof) return;
    /* Bokeh follows the escapement beat's dim curve: sharp before and after,
       shallow only while the eye is meant to live on the balance. The effect
       auto-focuses on `target`, which the frame loop keeps on the balance. */
    dof.current.bokehScale = 2.1 * dimAmount(store.smooth);
    const bal = store.anchors.get("balance");
    if (bal) {
      if (!dof.current.target) dof.current.target = new THREE.Vector3();
      bal.getWorldPosition(dof.current.target);
    }
  });

  if (store.quality === "low") return null;

  return (
    <EffectComposer multisampling={tier.multisampling}>
      {tier.dof ? (
        <DepthOfField ref={dof} focusRange={1.1} bokehScale={0} />
      ) : (
        <></>
      )}
      <Vignette eskil={false} offset={0.26} darkness={0.58} />
    </EffectComposer>
  );
}
