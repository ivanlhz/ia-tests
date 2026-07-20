import type { QualityTier } from "./store";

/**
 * Coarse device capability tier. Runs once on the client; rendering starts
 * behind the loader so there is no hydration-visible flash.
 */
export function detectQuality(): QualityTier {
  if (typeof navigator === "undefined") return "high";
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory ?? 8;
  const mobile = /Android|webOS|iPhone|iPad|iPod|Mobi/i.test(
    navigator.userAgent,
  );
  if (mobile && (cores <= 6 || memory <= 4)) return "low";
  if (mobile || cores <= 4 || memory <= 4) return "medium";
  return "high";
}

export function detectMobileViewport(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 768;
}

export function detectWebGL(): boolean {
  if (typeof document === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export const TIER_CONFIG = {
  high: {
    dpr: [1, 2] as [number, number],
    shadows: true,
    shadowMapSize: 2048,
    transmission: true,
    dof: true,
    multisampling: 4,
    gearTeethDetail: 1,
    envResolution: 256,
  },
  medium: {
    dpr: [1, 1.5] as [number, number],
    shadows: true,
    shadowMapSize: 1024,
    transmission: true,
    dof: false,
    multisampling: 2,
    gearTeethDetail: 1,
    envResolution: 128,
  },
  low: {
    dpr: [1, 1.25] as [number, number],
    shadows: false,
    shadowMapSize: 512,
    transmission: false,
    dof: false,
    multisampling: 0,
    gearTeethDetail: 0.75,
    envResolution: 64,
  },
} as const;
