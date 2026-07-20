"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { experience, type Quality } from "./experience";

/** Coarse experience values (mode, selection) with React subscription. */
export function useExperience() {
  return useSyncExternalStore(experience.subscribe, experience.getSnapshot, experience.getSnapshot);
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReduced(mq.matches);
      experience.state.reducedMotion = mq.matches;
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Rough device tier used to scale rendering cost. Evaluated once on mount. */
export function useDeviceQuality(): Quality {
  const [quality, setQuality] = useState<Quality>("high");
  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const width = Math.min(window.innerWidth, window.innerHeight);
    const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
    const cores = navigator.hardwareConcurrency ?? 8;
    let q: Quality = "high";
    if (coarse && width < 500) q = "low";
    else if (coarse || memory <= 4 || cores <= 4) q = "medium";
    setQuality(q);
    experience.state.quality = q;
  }, []);
  return quality;
}

/** WebGL availability probe — drives the static fallback. */
export function useWebGLSupport(): boolean | null {
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      setSupported(!!gl);
    } catch {
      setSupported(false);
    }
  }, []);
  return supported;
}
