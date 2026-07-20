import * as THREE from "three";

/**
 * Deterministic scroll timeline.
 *
 * Every animated group has a keyframe track: position/rotation tuples at
 * fixed progress values. Sampling is a pure function of progress, so the
 * story is identical scrolling forward, backward, fast, or by dragging the
 * scrollbar. Easing is applied per segment (easeInOutCubic) which gives the
 * mechanical, non-bouncy motion of a technical assembly diagram.
 */

export type V3 = [number, number, number];

export interface Key {
  t: number;
  p?: V3;
  r?: V3;
}

export interface Track {
  keys: Key[];
}

const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

const ZERO: V3 = [0, 0, 0];

function sampleTuple(a: V3, b: V3, k: number, out: THREE.Vector3 | THREE.Euler) {
  if (out instanceof THREE.Vector3) {
    out.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
  } else {
    out.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k);
  }
}

/** Sample a track at progress t into position/rotation objects. */
export function sampleTrack(track: Track, t: number, pos: THREE.Vector3, rot: THREE.Euler) {
  const keys = track.keys;
  if (keys.length === 0) return;
  let i = 0;
  while (i < keys.length - 1 && t > keys[i + 1].t) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const span = b.t - a.t;
  const k = span <= 0 ? 0 : easeInOutCubic(Math.min(1, Math.max(0, (t - a.t) / span)));
  sampleTuple(a.p ?? ZERO, b.p ?? ZERO, k, pos);
  sampleTuple(a.r ?? ZERO, b.r ?? ZERO, k, rot);
}

/* ------------------------------------------------------------------ */
/* Part tracks. Positions are offsets from the assembled pose (origin  */
/* of each group inside the watch), so [0,0,0] means fully assembled.  */
/* Watch axis: +Z faces the viewer (dial side).                        */
/* ------------------------------------------------------------------ */

const hold = (t: number): Key => ({ t });

/** Exterior parts explode in beat 2 (0.15–0.32), separate further during
 *  the movement beats, and return during beat 6 (0.84–0.96). Reassembly is
 *  staggered from the inside out: movement first, dial, then case, strap. */
export const PART_TRACKS: Record<string, Track> = {
  crystal: {
    keys: [hold(0.16), { t: 0.3, p: [0, 0, 2.1] }, { t: 0.44, p: [0, 0, 2.7] }, { t: 0.6, p: [0, 0, 3.4] },
      { t: 0.84, p: [0, 0, 3.4] }, { t: 0.945, p: [0, 0, 0] }, hold(1)],
  },
  bezel: {
    keys: [hold(0.17), { t: 0.31, p: [0, 0, 1.55] }, { t: 0.44, p: [0, 0, 2.1] }, { t: 0.6, p: [0, 0, 2.7] },
      { t: 0.84, p: [0, 0, 2.7] }, { t: 0.94, p: [0, 0, 0] }, hold(1)],
  },
  caseBand: {
    keys: [hold(0.18), { t: 0.32, p: [0, 0, 0.55] }, { t: 0.6, p: [0, 0, 0.75] },
      { t: 0.84, p: [0, 0, 0.75] }, { t: 0.935, p: [0, 0, 0] }, hold(1)],
  },
  crown: {
    keys: [hold(0.18), { t: 0.32, p: [1.35, 0, 0.55], r: [0, 0, -0.9] }, { t: 0.6, p: [1.8, 0, 0.75], r: [0, 0, -1.4] },
      { t: 0.84, p: [1.8, 0, 0.75], r: [0, 0, -1.4] }, { t: 0.94, p: [0, 0, 0] }, hold(1)],
  },
  pusherTop: {
    keys: [hold(0.19), { t: 0.32, p: [1.0, 0.5, 0.55] }, { t: 0.6, p: [1.35, 0.7, 0.75] },
      { t: 0.84, p: [1.35, 0.7, 0.75] }, { t: 0.94, p: [0, 0, 0] }, hold(1)],
  },
  pusherBottom: {
    keys: [hold(0.19), { t: 0.32, p: [1.0, -0.5, 0.55] }, { t: 0.6, p: [1.35, -0.7, 0.75] },
      { t: 0.84, p: [1.35, -0.7, 0.75] }, { t: 0.94, p: [0, 0, 0] }, hold(1)],
  },
  caseBack: {
    keys: [hold(0.17), { t: 0.31, p: [0, 0, -1.7] }, { t: 0.5, p: [0, 0, -2.5] }, { t: 0.62, p: [0, 0, -3.1] },
      { t: 0.84, p: [0, 0, -3.1] }, { t: 0.94, p: [0, 0, 0] }, hold(1)],
  },
  strapTop: {
    keys: [hold(0.155), { t: 0.3, p: [0, 1.15, 0.15], r: [0.22, 0, 0] }, { t: 0.6, p: [0, 1.5, 0.2], r: [0.3, 0, 0] },
      { t: 0.86, p: [0, 1.5, 0.2], r: [0.3, 0, 0] }, { t: 0.955, p: [0, 0, 0] }, hold(1)],
  },
  strapBottom: {
    keys: [hold(0.155), { t: 0.3, p: [0, -1.15, 0.15], r: [-0.22, 0, 0] }, { t: 0.6, p: [0, -1.5, 0.2], r: [-0.3, 0, 0] },
      { t: 0.86, p: [0, -1.5, 0.2], r: [-0.3, 0, 0] }, { t: 0.955, p: [0, 0, 0] }, hold(1)],
  },

  /* Dial stack — separates in beat 3 (0.32–0.48). */
  dial: {
    keys: [hold(0.33), { t: 0.46, p: [0, 0, 1.15] }, { t: 0.6, p: [0, 0, 1.5] },
      { t: 0.84, p: [0, 0, 1.5] }, { t: 0.925, p: [0, 0, 0] }, hold(1)],
  },
  markers: {
    keys: [hold(0.34), { t: 0.47, p: [0, 0, 1.5] }, { t: 0.6, p: [0, 0, 1.95] },
      { t: 0.84, p: [0, 0, 1.95] }, { t: 0.925, p: [0, 0, 0] }, hold(1)],
  },
  handHour: {
    keys: [hold(0.35), { t: 0.47, p: [0, 0, 1.8] }, { t: 0.6, p: [0, 0, 2.3] },
      { t: 0.84, p: [0, 0, 2.3] }, { t: 0.93, p: [0, 0, 0] }, hold(1)],
  },
  handMinute: {
    keys: [hold(0.36), { t: 0.475, p: [0, 0, 2.05] }, { t: 0.6, p: [0, 0, 2.62] },
      { t: 0.84, p: [0, 0, 2.62] }, { t: 0.93, p: [0, 0, 0] }, hold(1)],
  },
  handChrono: {
    keys: [hold(0.37), { t: 0.48, p: [0, 0, 2.3] }, { t: 0.6, p: [0, 0, 2.95] },
      { t: 0.84, p: [0, 0, 2.95] }, { t: 0.935, p: [0, 0, 0] }, hold(1)],
  },

  /* Movement — separates in beat 4 (0.48–0.70), returns first. */
  rotor: {
    keys: [hold(0.49), { t: 0.62, p: [0, 0, -2.05], r: [0, 0, 1.2] },
      { t: 0.84, p: [0, 0, -2.05], r: [0, 0, 1.2] }, { t: 0.905, p: [0, 0, 0] }, hold(1)],
  },
  bridgeBack: {
    keys: [hold(0.5), { t: 0.63, p: [0, 0, -1.35] },
      { t: 0.84, p: [0, 0, -1.35] }, { t: 0.91, p: [0, 0, 0] }, hold(1)],
  },
  bridgeFront: {
    keys: [hold(0.5), { t: 0.63, p: [0, 0, 0.75] },
      { t: 0.84, p: [0, 0, 0.75] }, { t: 0.915, p: [0, 0, 0] }, hold(1)],
  },
  mainPlate: { keys: [hold(1)] },
  barrel: {
    keys: [hold(0.51), { t: 0.64, p: [-0.85, 0.35, -0.65] },
      { t: 0.84, p: [-0.85, 0.35, -0.65] }, { t: 0.9, p: [0, 0, 0] }, hold(1)],
  },
  gearCenter: {
    keys: [hold(0.52), { t: 0.645, p: [-0.3, -0.1, 0.5] },
      { t: 0.84, p: [-0.3, -0.1, 0.5] }, { t: 0.9, p: [0, 0, 0] }, hold(1)],
  },
  gearThird: {
    keys: [hold(0.525), { t: 0.65, p: [0.35, 0.45, -0.45] },
      { t: 0.84, p: [0.35, 0.45, -0.45] }, { t: 0.9, p: [0, 0, 0] }, hold(1)],
  },
  gearFourth: {
    keys: [hold(0.53), { t: 0.655, p: [0.7, 0.05, 0.4] },
      { t: 0.84, p: [0.7, 0.05, 0.4] }, { t: 0.895, p: [0, 0, 0] }, hold(1)],
  },
  escapeWheel: {
    keys: [hold(0.535), { t: 0.66, p: [0.55, -0.5, -0.3] },
      { t: 0.86, p: [0.55, -0.5, -0.3] }, { t: 0.895, p: [0, 0, 0] }, hold(1)],
  },
  palletFork: {
    keys: [hold(0.54), { t: 0.665, p: [0.28, -0.72, 0.3] },
      { t: 0.86, p: [0.28, -0.72, 0.3] }, { t: 0.895, p: [0, 0, 0] }, hold(1)],
  },
  balance: {
    keys: [hold(0.54), { t: 0.665, p: [-0.15, -0.55, -0.7] },
      { t: 0.86, p: [-0.15, -0.55, -0.7] }, { t: 0.89, p: [0, 0, 0] }, hold(1)],
  },
  screws: {
    keys: [hold(0.55), { t: 0.67, p: [0, 0, -1.75] },
      { t: 0.84, p: [0, 0, -1.75] }, { t: 0.905, p: [0, 0, 0] }, hold(1)],
  },
  jewels: {
    keys: [hold(0.55), { t: 0.67, p: [0, 0, 0.55] },
      { t: 0.84, p: [0, 0, 0.55] }, { t: 0.905, p: [0, 0, 0] }, hold(1)],
  },
};

/* ------------------------------------------------------------------ */
/* Camera path                                                         */
/* ------------------------------------------------------------------ */

export interface CameraKey {
  t: number;
  pos: V3;
  target: V3;
  fov: number;
}

/** The balance wheel sits near (-0.15,-0.55) exploded; beat 5 frames it. */
export const CAMERA_KEYS: CameraKey[] = [
  { t: 0.0, pos: [3.3, 1.05, 6.2], target: [0, -0.62, 0], fov: 38 },
  { t: 0.15, pos: [2.3, 0.55, 5.4], target: [0, -0.42, 0], fov: 36 },
  { t: 0.24, pos: [3.4, 1.5, 5.6], target: [0, 0, 0.4], fov: 40 },
  { t: 0.32, pos: [2.6, 1.9, 5.9], target: [0, 0, 0.5], fov: 40 },
  { t: 0.4, pos: [1.0, 1.9, 5.0], target: [0, 0.15, 1.4], fov: 34 },
  { t: 0.48, pos: [-0.4, 1.5, 5.4], target: [0, 0, 1.2], fov: 36 },
  { t: 0.58, pos: [-2.9, 0.9, 5.2], target: [0, 0, -0.4], fov: 40 },
  { t: 0.7, pos: [-3.4, -0.4, 4.2], target: [0.1, -0.2, -0.5], fov: 40 },
  { t: 0.78, pos: [-1.5, -1.1, 1.9], target: [-0.15, -0.55, -0.7], fov: 30 },
  { t: 0.84, pos: [-0.9, -1.0, 1.5], target: [-0.15, -0.55, -0.7], fov: 28 },
  { t: 0.92, pos: [-1.6, 0.6, 5.2], target: [0, 0, 0], fov: 38 },
  { t: 0.965, pos: [0, 0.5, 6.3], target: [0, 0, 0], fov: 36 },
  { t: 1.0, pos: [0, 0.12, 5.6], target: [0, 0, 0], fov: 34 },
];

export function sampleCamera(t: number, pos: THREE.Vector3, target: THREE.Vector3): number {
  const keys = CAMERA_KEYS;
  let i = 0;
  while (i < keys.length - 1 && t > keys[i + 1].t) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const span = b.t - a.t;
  const k = span <= 0 ? 0 : easeInOutCubic(Math.min(1, Math.max(0, (t - a.t) / span)));
  sampleTuple(a.pos, b.pos, k, pos);
  sampleTuple(a.target, b.target, k, target);
  return a.fov + (b.fov - a.fov) * k;
}

/* ------------------------------------------------------------------ */
/* Scalar envelopes derived from progress                              */
/* ------------------------------------------------------------------ */

const ramp = (t: number, a: number, b: number) =>
  Math.min(1, Math.max(0, (t - a) / (b - a)));

/** 1 while the watch is assembled enough to ground it with a shadow. */
export function groundShadowStrength(t: number): number {
  return 1 - ramp(t, 0.15, 0.24) + ramp(t, 0.9, 0.965);
}

/** 0..1 — how dimmed the non-escapement components are (beat 5). */
export function escapementFocus(t: number): number {
  return ramp(t, 0.7, 0.76) * (1 - ramp(t, 0.84, 0.9));
}

/** 0..1 — the travelling highlight sweep, active in beats 1, 6 and 7. */
export function lightSweep(t: number): { strength: number; angle: number } {
  const intro = (1 - ramp(t, 0.1, 0.18)) * ramp(t, 0.0, 0.02);
  const finale = ramp(t, 0.88, 0.96);
  const strength = Math.max(intro, finale);
  // Angle travels with progress inside each active window.
  const angle = intro > 0 ? -0.9 + ramp(t, 0, 0.15) * 2.2 : -0.9 + ramp(t, 0.88, 1) * 2.2;
  return { strength, angle };
}

/** Pointer parallax authority — only during intro and final product beats. */
export function parallaxAmount(t: number): number {
  return Math.max(1 - ramp(t, 0.1, 0.16), ramp(t, 0.955, 0.985));
}

/** Hover/selection interactivity window (full exploded view). */
export function hoverWindow(t: number): boolean {
  return t >= 0.5 && t <= 0.72;
}
