"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { setDiscrete, store, type QualityTier } from "@/lib/store";
import {
  detectMobileViewport,
  detectQuality,
  detectWebGL,
  TIER_CONFIG,
} from "@/lib/quality";

const SceneRoot = dynamic(() => import("./SceneRoot"), { ssr: false });

/**
 * Fixed full-screen WebGL layer behind the interface. Lazy-loaded, adaptive
 * quality, pauses when the tab is hidden or no scene-revealing region of the
 * page is in view.
 */
export default function WatchCanvas() {
  const [tier] = useState<QualityTier>(() => detectQuality());
  const [webgl] = useState(() => detectWebGL());
  const [frameloop, setFrameloop] = useState<"always" | "never">("always");
  const cfg = TIER_CONFIG[tier];

  /* environment + preferences */
  useEffect(() => {
    store.quality = tier;
    store.isMobile = detectMobileViewport();
    setDiscrete({ webgl });

    const onResize = () => {
      store.isMobile = detectMobileViewport();
    };
    window.addEventListener("resize", onResize);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const applyMotion = () => {
      store.reducedMotion = mq.matches;
      setDiscrete({ reduced: mq.matches });
    };
    applyMotion();
    mq.addEventListener("change", applyMotion);

    return () => {
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", applyMotion);
    };
  }, [tier, webgl]);

  /* pause rendering when hidden or out of view */
  useEffect(() => {
    if (!webgl) return;
    let docVisible = !document.hidden;
    const visibleRegions = new Set<Element>();
    const apply = () =>
      setFrameloop(
        docVisible && visibleRegions.size > 0 ? "always" : "never",
      );

    const onVis = () => {
      docVisible = !document.hidden;
      apply();
    };
    document.addEventListener("visibilitychange", onVis);

    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visibleRegions.add(e.target);
          else visibleRegions.delete(e.target);
        }
        apply();
      },
      { threshold: 0.01 },
    );
    for (const id of ["story", "request", "story-reduced"]) {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    }

    return () => {
      document.removeEventListener("visibilitychange", onVis);
      obs.disconnect();
    };
  }, [webgl]);

  if (!webgl) return null;

  return (
    <div
      className="fixed inset-0 z-0"
      role="img"
      aria-label="Real-time 3D model of the AURELIS Chronographe No. 01. Scroll to disassemble the watch and explore its mechanical movement."
      onPointerMove={(e) => {
        if (store.reducedMotion) return;
        store.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        store.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      }}
    >
      <Canvas
        dpr={cfg.dpr}
        camera={{ fov: 31, near: 0.1, far: 40, position: [1.62, 1.02, 3.6] }}
        gl={{
          antialias: cfg.multisampling === 0,
          powerPreference: "high-performance",
          alpha: true,
          stencil: false,
        }}
        shadows={cfg.shadows}
        frameloop={frameloop}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.02;
          store.boot = Math.max(store.boot, 0.5);
          if (typeof window !== "undefined")
            (window as unknown as Record<string, unknown>).__aurelis = store;
        }}
        onPointerMissed={() => {
          if (store.discrete.selected) setDiscrete({ selected: null });
          store.hovered = null;
        }}
      >
        <SceneRoot />
      </Canvas>
    </div>
  );
}
