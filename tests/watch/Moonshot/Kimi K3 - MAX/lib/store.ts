/**
 * Central mutable frame store.
 *
 * All per-frame values (scroll progress, pointer, camera handles, anchor
 * objects) live here and are mutated from inside the R3F loop. React state
 * is never written per frame — only discrete UI facts (beat index, explore
 * mode, selection, boot progress) are published through a versioned
 * subscription consumed with useSyncExternalStore.
 */
import type * as THREE from "three";

export type QualityTier = "high" | "medium" | "low";

export interface AnnEls {
  root: HTMLDivElement;
  dot: HTMLDivElement;
  label: HTMLDivElement;
  line: SVGPolylineElement;
}

export interface DiscreteState {
  beat: number;
  explore: boolean;
  selected: string | null;
  bootDone: boolean;
  webgl: boolean;
  reduced: boolean;
  menuOpen: boolean;
  requestOpen: boolean;
}

export const store = {
  /** Raw scroll progress of the pinned story section, 0..1. */
  progress: 0,
  /** Smoothed progress used by the rig (fast critically-damped follow). */
  smooth: 0,
  /** 0 = guided scroll experience, 1 = free explore mode. */
  exploreBlend: 0,
  /** The pinned story section element (progress source). */
  sectionEl: null as HTMLElement | null,
  /** Normalized pointer position, -1..1 (for parallax). */
  pointer: { x: 0, y: 0 },
  /** Part id currently hovered by the pointer (exploded views only). */
  hovered: null as string | null,

  quality: "high" as QualityTier,
  reducedMotion: false,
  isMobile: false,

  /** Three.js handles, published by the canvas-side bridge each frame. */
  camera: null as THREE.PerspectiveCamera | null,
  size: { width: 1, height: 1 },
  /** Named 3D anchors (parts) for annotation projection. */
  anchors: new Map<string, THREE.Object3D>(),
  /** DOM elements of the annotation layer, driven from inside the canvas. */
  annEls: new Map<string, AnnEls>(),

  /** 0..1 staged boot progress for the loader. */
  boot: 0,

  discrete: {
    beat: 0,
    explore: false,
    selected: null,
    bootDone: false,
    webgl: true,
    reduced: false,
    menuOpen: false,
    requestOpen: false,
  } as DiscreteState,

  version: 0,
  listeners: new Set<() => void>(),
};

export function setDiscrete(patch: Partial<DiscreteState>) {
  let changed = false;
  for (const key of Object.keys(patch) as (keyof DiscreteState)[]) {
    if (store.discrete[key] !== patch[key]) {
      changed = true;
      break;
    }
  }
  if (!changed) return;
  /* Replace the object — React 19's useSyncExternalStore compares the
     snapshot by reference, so in-place mutation would never re-render. */
  store.discrete = { ...store.discrete, ...patch };
  store.version++;
  store.listeners.forEach((fn) => fn());
}

export function subscribe(fn: () => void) {
  store.listeners.add(fn);
  return () => {
    store.listeners.delete(fn);
  };
}

export function getSnapshot(): DiscreteState {
  return store.discrete;
}
