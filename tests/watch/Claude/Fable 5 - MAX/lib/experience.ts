"use client";

/**
 * Central mutable store for the 3D experience.
 *
 * Scroll progress and pointer data change every frame, so they are kept out of
 * React state entirely: the scene reads them inside useFrame via plain
 * property access, and DOM overlays read them inside their own rAF loops.
 * Only coarse values (mode, selection, quality) go through the subscription
 * path so React components can respond to them.
 */

export type Quality = "high" | "medium" | "low";
export type Mode = "story" | "explore";

export interface AnnotationScreenState {
  x: number;
  y: number;
  visible: boolean;
  opacity: number;
}

interface ExperienceState {
  /** Story scroll progress 0..1 (already smoothed). */
  progress: number;
  /** Raw (unsmoothed) story scroll progress 0..1. */
  rawProgress: number;
  /** The progress the scene actually renders: follows `progress` in story
   *  mode and eases toward the exploded pose in explore mode. */
  displayProgress: number;
  /** Normalized pointer, -1..1 on both axes. */
  pointerX: number;
  pointerY: number;
  mode: Mode;
  hovered: string | null;
  selected: string | null;
  quality: Quality;
  reducedMotion: boolean;
  /** True while the story pin or the final CTA section is on screen. */
  sceneVisible: boolean;
  /** True once the scene has produced its first frames. */
  ready: boolean;
  /** Screen-space state for each live annotation, written by the tracker. */
  annotations: Record<string, AnnotationScreenState>;
}

const state: ExperienceState = {
  progress: 0,
  rawProgress: 0,
  displayProgress: 0,
  pointerX: 0,
  pointerY: 0,
  mode: "story",
  hovered: null,
  selected: null,
  quality: "high",
  reducedMotion: false,
  sceneVisible: true,
  ready: false,
  annotations: {},
};

type Listener = () => void;
const listeners = new Set<Listener>();

/** Coarse snapshot used by useSyncExternalStore consumers. */
let snapshot = { mode: state.mode, selected: state.selected, hovered: state.hovered, ready: state.ready };

function refreshSnapshot() {
  snapshot = { mode: state.mode, selected: state.selected, hovered: state.hovered, ready: state.ready };
  listeners.forEach((l) => l());
}

export const experience = {
  state,
  /** Frame-rate values: mutate directly, no notification. */
  setProgress(raw: number) {
    state.rawProgress = raw;
  },
  setPointer(x: number, y: number) {
    state.pointerX = x;
    state.pointerY = y;
  },
  /** Coarse values: notify subscribers. */
  setMode(mode: Mode) {
    if (state.mode === mode) return;
    state.mode = mode;
    if (mode === "story") {
      state.hovered = null;
      state.selected = null;
    }
    refreshSnapshot();
  },
  setHovered(id: string | null) {
    if (state.hovered === id) return;
    state.hovered = id;
    refreshSnapshot();
  },
  setSelected(id: string | null) {
    if (state.selected === id) return;
    state.selected = id;
    refreshSnapshot();
  },
  setReady() {
    if (state.ready) return;
    state.ready = true;
    refreshSnapshot();
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  getSnapshot() {
    return snapshot;
  },
};

/** The scroll progress the 3D scene should render.
 *  In explore mode the story freezes at the full exploded pose. */
export const EXPLORE_POSE = 0.62;

export function effectiveProgress(): number {
  return state.mode === "explore" ? EXPLORE_POSE : state.progress;
}
