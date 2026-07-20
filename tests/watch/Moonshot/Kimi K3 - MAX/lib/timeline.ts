/**
 * The deterministic scroll timeline — single source of truth for the whole
 * choreography. Every value sampled here is a pure function of scroll
 * progress `p ∈ [0,1]`, so forward, backward and direct scrollbar jumps all
 * land on identical states.
 */

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth01 = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
export const easeInOutCubic = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/* ------------------------------------------------------------------ */
/* Story beats                                                         */
/* ------------------------------------------------------------------ */

export interface Beat {
  index: number;
  id: string;
  start: number;
  end: number;
  label: string;
  headline: string;
  body?: string;
  align: "left" | "right" | "center";
}

export const BEATS: Beat[] = [
  {
    index: 0,
    id: "intro",
    start: 0,
    end: 0.15,
    label: "AURELIS / CHRONOGRAPHE NO. 01",
    headline: "Time, engineered by hand.",
    body: "A mechanical chronograph formed from 312 individually finished components.",
    align: "left",
  },
  {
    index: 1,
    id: "exterior",
    start: 0.15,
    end: 0.32,
    label: "01 / EXTERIOR",
    headline: "Sculpted to protect precision.",
    body: "A brushed titanium case surrounds the movement while polished bevels capture light at every angle.",
    align: "left",
  },
  {
    index: 2,
    id: "dial",
    start: 0.32,
    end: 0.48,
    label: "02 / INDICATION",
    headline: "Every fraction made visible.",
    body: "A layered dial translates mechanical motion into clear, immediate information.",
    align: "right",
  },
  {
    index: 3,
    id: "calibre",
    start: 0.48,
    end: 0.7,
    label: "03 / CALIBRE A01",
    headline: "312 parts. One measured purpose.",
    body: "Energy passes from the barrel through a hand-finished gear train, regulated by a high-frequency mechanical oscillator.",
    align: "left",
  },
  {
    index: 4,
    id: "escapement",
    start: 0.7,
    end: 0.84,
    label: "04 / REGULATION",
    headline: "Eight beats every second.",
    body: "The escapement divides stored energy into controlled intervals, setting the rhythm of the entire movement.",
    align: "right",
  },
  {
    index: 5,
    id: "assembly",
    start: 0.84,
    end: 0.96,
    label: "05 / ASSEMBLY",
    headline: "Finished by hand. Measured in microns.",
    body: "Every surface is inspected, adjusted, and assembled by a specialist watchmaker.",
    align: "left",
  },
  {
    index: 6,
    id: "final",
    start: 0.96,
    end: 1.001,
    label: "AURELIS / ÉDITION LIMITÉE",
    headline: "Chronographe No. 01",
    body: "A limited expression of mechanical precision.",
    align: "center",
  },
];

export function beatAt(p: number): number {
  for (const b of BEATS) if (p < b.end) return b.index;
  return BEATS.length - 1;
}

/* ------------------------------------------------------------------ */
/* Camera keyframes                                                    */
/* ------------------------------------------------------------------ */

export type Vec3 = [number, number, number];

export interface CameraKey {
  p: number;
  pos: Vec3;
  tgt: Vec3;
  fov: number;
  /** When set, pos/tgt are computed relative to this anchor's world position. */
  anchor?: string;
  anchorDir?: Vec3;
  anchorDist?: number;
}

export const CAMERA_KEYS: CameraKey[] = [
  { p: 0.0, pos: [2.0, 1.24, 4.35], tgt: [0.1, 0.0, 0], fov: 30 },
  { p: 0.15, pos: [1.4, 1.0, 3.6], tgt: [0.12, 0.0, 0], fov: 31 },
  { p: 0.32, pos: [2.25, 1.38, 3.85], tgt: [-0.46, -0.02, 0], fov: 33 },
  { p: 0.48, pos: [0.55, 2.6, 2.5], tgt: [0.34, 0.05, 0], fov: 32 },
  {
    p: 0.7,
    pos: [-2.4, 1.6, 4.0],
    tgt: [-0.44, -0.12, 0],
    fov: 35,
  },
  {
    p: 0.84,
    pos: [0, 0, 0], // resolved from anchor
    tgt: [0, 0, 0],
    fov: 27,
    anchor: "balance",
    anchorDir: [0.55, 0.42, 1.35],
    anchorDist: 1.5,
  },
  { p: 0.96, pos: [1.35, 1.18, 3.85], tgt: [0.0, -0.02, 0], fov: 32 },
  { p: 1.0, pos: [0.0, 0.4, 4.6], tgt: [0.0, 0.0, 0], fov: 30 },
];

export interface CameraSample {
  pos: Vec3;
  tgt: Vec3;
  fov: number;
}

const norm = (v: Vec3): Vec3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

function resolveKey(
  k: CameraKey,
  anchorPos?: Vec3,
): { pos: Vec3; tgt: Vec3; fov: number } {
  if (k.anchor && anchorPos) {
    const d = norm(k.anchorDir ?? [0, 0.4, 1]);
    const dist = k.anchorDist ?? 1.5;
    return {
      pos: [
        anchorPos[0] + d[0] * dist,
        anchorPos[1] + d[1] * dist,
        anchorPos[2] + d[2] * dist,
      ],
      tgt: [...anchorPos],
      fov: k.fov,
    };
  }
  return { pos: k.pos, tgt: k.tgt, fov: k.fov };
}

/**
 * Sample the camera at progress p. `anchorBalance` is the current world
 * position of the balance-wheel anchor (itself a pure function of p, resolved
 * by the rig each frame).
 */
export function sampleCamera(p: number, anchorBalance?: Vec3): CameraSample {
  const keys = CAMERA_KEYS;
  let i = 0;
  while (i < keys.length - 2 && p >= keys[i + 1].p) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const span = b.p - a.p;
  const t = span > 0 ? easeInOutCubic((p - a.p) / span) : 0;
  const ra = resolveKey(a, anchorBalance);
  const rb = resolveKey(b, anchorBalance);
  return {
    pos: [
      lerp(ra.pos[0], rb.pos[0], t),
      lerp(ra.pos[1], rb.pos[1], t),
      lerp(ra.pos[2], rb.pos[2], t),
    ],
    tgt: [
      lerp(ra.tgt[0], rb.tgt[0], t),
      lerp(ra.tgt[1], rb.tgt[1], t),
      lerp(ra.tgt[2], rb.tgt[2], t),
    ],
    fov: lerp(ra.fov, rb.fov, t),
  };
}

/* ------------------------------------------------------------------ */
/* Watch presentation pose (whole-group rotation)                      */
/* ------------------------------------------------------------------ */

export interface PoseKey {
  p: number;
  rx: number; // tilt of the dial toward the camera (rad)
  ry: number; // yaw
}

export const POSE_KEYS: PoseKey[] = [
  { p: 0.0, rx: 1.02, ry: 0.5 },
  { p: 0.15, rx: 1.08, ry: 0.34 },
  { p: 0.32, rx: 1.12, ry: 0.24 },
  { p: 0.48, rx: 1.26, ry: 0.1 },
  { p: 0.7, rx: 1.04, ry: -0.3 },
  { p: 0.84, rx: 1.1, ry: -0.42 },
  { p: 0.96, rx: 1.26, ry: -0.12 },
  { p: 1.0, rx: 1.46, ry: 0.0 },
];

export function samplePose(p: number): { rx: number; ry: number } {
  const keys = POSE_KEYS;
  let i = 0;
  while (i < keys.length - 2 && p >= keys[i + 1].p) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const t = easeInOutCubic((p - a.p) / (b.p - a.p || 1));
  return { rx: lerp(a.rx, b.rx, t), ry: lerp(a.ry, b.ry, t) };
}

/* ------------------------------------------------------------------ */
/* Explosion stages                                                    */
/* ------------------------------------------------------------------ */

/**
 * Stage windows. `in`: parts move out; `out`: parts return (reassembly,
 * staggered in reverse order). Stage 1 = exterior, 2 = dial layers,
 * 3 = movement.
 */
const STAGE_WINDOWS: Record<
  1 | 2 | 3,
  { inStart: number; inEnd: number; outStart: number; outEnd: number }
> = {
  1: { inStart: 0.16, inEnd: 0.3, outStart: 0.855, outEnd: 0.93 },
  2: { inStart: 0.335, inEnd: 0.465, outStart: 0.85, outEnd: 0.935 },
  3: { inStart: 0.5, inEnd: 0.68, outStart: 0.86, outEnd: 0.945 },
};

/** Escapement beat: lateral focus offset ramps in/out around p 0.70–0.84. */
export function focusAmount(p: number): number {
  return smooth01((p - 0.705) / 0.05) - smooth01((p - 0.815) / 0.045);
}

/** Dimming of everything that is not the escapement, same window. */
export function dimAmount(p: number): number {
  return smooth01((p - 0.71) / 0.05) - smooth01((p - 0.82) / 0.05);
}

export interface PartDef {
  id: string;
  name: string;
  /** 0 = reference frame (never explodes). */
  stage: 0 | 1 | 2 | 3;
  /** 0..1 order inside its stage. */
  stagger: number;
  /** Explosion offset in watch-local units. */
  offset: Vec3;
  /** Extra lateral offset during the escapement beat. */
  focus?: Vec3;
  /** Short technical description for the info panel. */
  description: string;
  spec?: string;
}

export const PARTS: PartDef[] = [
  {
    id: "strap",
    name: "Leather strap",
    stage: 1,
    stagger: 0.0,
    offset: [0, 0, 0], // pieces self-animate along ±Z inside StrapParts
    description:
      "Hand-stitched calf leather, cut and edge-painted by a single artisan. Secured by a grade-5 titanium pin buckle.",
    spec: "Calf leather · titanium buckle",
  },
  {
    id: "crystal",
    name: "Sapphire crystal",
    stage: 1,
    stagger: 0.35,
    offset: [0, 1.32, 0],
    description:
      "Box-domed sapphire, nine times harder than steel, with anti-reflective treatment on both faces.",
    spec: "Mohs 9 · double AR coating",
  },
  {
    id: "bezel",
    name: "Bezel",
    stage: 1,
    stagger: 0.2,
    offset: [0, 0.98, 0],
    description:
      "Polished bezel ring, press-fit to the case middle. Its chamfered edge is polished to a mirror finish.",
    spec: "Grade 5 titanium · mirror polish",
  },
  {
    id: "crown",
    name: "Crown",
    stage: 1,
    stagger: 0.55,
    offset: [0.78, 0.02, 0],
    description:
      "Fluted screw-down crown with twin gaskets. Winds the mainspring and sets the indications.",
    spec: "Screw-down · 100 m",
  },
  {
    id: "pushers",
    name: "Chronograph pushers",
    stage: 1,
    stagger: 0.7,
    offset: [0.6, 0.02, 0],
    description:
      "Two pushers commanding start, stop and reset of the chronograph through the column wheel.",
    spec: "Column-wheel actuation",
  },
  {
    id: "caseback",
    name: "Case back",
    stage: 1,
    stagger: 0.45,
    offset: [0, -1.28, 0],
    description:
      "Exhibition case back with a sapphire window revealing the oscillating weight and balance.",
    spec: "Sapphire exhibition window",
  },
  {
    id: "dial",
    name: "Dial",
    stage: 2,
    stagger: 0.0,
    offset: [0, 0.58, 0],
    description:
      "Charcoal dial with a fine radial grain, twin recessed counters and a printed minute track.",
    spec: "Charcoal · radial finish",
  },
  {
    id: "indices",
    name: "Applied markers",
    stage: 2,
    stagger: 0.25,
    offset: [0, 0.78, 0],
    description:
      "Eleven applied baton indices in champagne gold, each hand-set and polished on four facets.",
    spec: "Champagne gold · hand-applied",
  },
  {
    id: "hands",
    name: "Hands",
    stage: 2,
    stagger: 0.5,
    offset: [0, 0.95, 0],
    description:
      "Dauphine hour and minute hands, a counterweighted chronograph seconds and two counter hands.",
    spec: "Gold · diamond-polished",
  },
  {
    id: "bridges",
    name: "Bridges",
    stage: 3,
    stagger: 0.0,
    offset: [0, -0.38, 0],
    description:
      "Rhodium-plated bridges decorated with Geneva stripes, holding the gear train in jewelled bearings.",
    spec: "Geneva stripes · bevelled",
  },
  {
    id: "geartrain",
    name: "Gear train",
    stage: 3,
    stagger: 0.25,
    offset: [0, -0.64, 0],
    description:
      "Five wheels transfer energy from the barrel to the escapement, each tooth polished to reduce friction.",
    spec: "Polished teeth · jewelled pivots",
  },
  {
    id: "barrel",
    name: "Mainspring barrel",
    stage: 3,
    stagger: 0.4,
    offset: [0.16, -0.8, 0],
    description:
      "The barrel stores 72 hours of energy in a coiled mainspring, released through its toothed drum.",
    spec: "72 h power reserve",
  },
  {
    id: "escapement",
    name: "Escapement",
    stage: 3,
    stagger: 0.55,
    offset: [-0.22, -0.58, 0.06],
    focus: [-0.5, -0.06, 0.42],
    description:
      "Swiss lever escapement: escape wheel and pallet fork divide the energy flow into eight impulses per second.",
    spec: "Swiss lever · 8 beats/s",
  },
  {
    id: "balance",
    name: "Balance wheel",
    stage: 3,
    stagger: 0.7,
    offset: [-0.3, -0.82, 0.1],
    focus: [-0.55, -0.12, 0.4],
    description:
      "A free-sprung balance with four timing screws, oscillating 28,800 times per hour beneath its hairspring.",
    spec: "28,800 vph · free-sprung",
  },
  {
    id: "plate",
    name: "Main plate",
    stage: 3,
    stagger: 0.85,
    offset: [0, -1.04, 0],
    description:
      "The foundation of the calibre, machined from nickel silver and finished with circular graining.",
    spec: "Nickel silver · perlage",
  },
  {
    id: "rotor",
    name: "Oscillating weight",
    stage: 3,
    stagger: 1.0,
    offset: [0, -1.32, 0],
    description:
      "A tungsten-cored rotor that winds the mainspring with every movement of the wrist.",
    spec: "Bidirectional winding",
  },
  {
    id: "case",
    name: "Case middle",
    stage: 0,
    stagger: 0,
    offset: [0, 0, 0],
    description:
      "Brushed grade-5 titanium case middle, 40 mm across, with hand-polished bevels along the lugs.",
    spec: "Grade 5 titanium · 40 mm",
  },
];

export const PART_MAP = new Map(PARTS.map((p) => [p.id, p]));

/**
 * Explosion amount for a part at progress p: 0 assembled, 1 fully exploded.
 * Pure in p — reassembly is the same curve travelled backwards, with the
 * stagger order reversed.
 */
export function explodeAmount(p: number, def: PartDef): number {
  if (def.stage === 0) return 0;
  const w = STAGE_WINDOWS[def.stage];
  const inSpan = w.inEnd - w.inStart;
  const outSpan = w.outEnd - w.outStart;
  const inT = easeInOutCubic(
    (p - (w.inStart + def.stagger * 0.38 * inSpan)) / (0.62 * inSpan),
  );
  const outT = easeInOutCubic(
    (p - (w.outStart + (1 - def.stagger) * 0.38 * outSpan)) / (0.62 * outSpan),
  );
  return clamp01(inT - outT);
}

/** World-ish offset for a part at progress p (watch-local frame). */
export function partOffset(p: number, def: PartDef): Vec3 {
  const a = explodeAmount(p, def);
  const f = focusAmount(p);
  const fx = def.focus?.[0] ?? 0;
  const fy = def.focus?.[1] ?? 0;
  const fz = def.focus?.[2] ?? 0;
  return [
    def.offset[0] * a + fx * f,
    def.offset[1] * a + fy * f,
    def.offset[2] * a + fz * f,
  ];
}

/* ------------------------------------------------------------------ */
/* Annotations                                                         */
/* ------------------------------------------------------------------ */

export interface AnnotationDef {
  id: string;
  partId: string;
  num: string;
  label: string;
  sub: string;
  /** Anchor offset on the part, in the part's local frame. */
  local: Vec3;
  /** Outward facing normal used for occlusion testing. */
  normal: Vec3;
  /** Beats during which the annotation may appear. */
  beats: number[];
}

export const ANNOTATIONS: AnnotationDef[] = [
  {
    id: "a-crystal",
    partId: "crystal",
    num: "01",
    label: "Sapphire crystal",
    sub: "Box-domed · Mohs 9",
    local: [0.5, 0.12, 0.2],
    normal: [0, 1, 0],
    beats: [1],
  },
  {
    id: "a-bezel",
    partId: "bezel",
    num: "02",
    label: "Bezel",
    sub: "Mirror-polished chamfer",
    local: [-0.55, 0.1, 0.55],
    normal: [0, 1, 0],
    beats: [1],
  },
  {
    id: "a-case",
    partId: "case",
    num: "03",
    label: "Grade 5 titanium",
    sub: "40 mm · 100 m",
    local: [-0.9, -0.05, -0.35],
    normal: [-1, 0, 0],
    beats: [1],
  },
  {
    id: "a-crown",
    partId: "crown",
    num: "04",
    label: "Screw-down crown",
    sub: "Twin gaskets",
    local: [0.25, 0, 0],
    normal: [1, 0, 0],
    beats: [1],
  },
  {
    id: "a-dial",
    partId: "dial",
    num: "01",
    label: "Layered dial",
    sub: "Charcoal · radial grain",
    local: [0.45, 0.06, -0.5],
    normal: [0, 1, 0],
    beats: [2],
  },
  {
    id: "a-indices",
    partId: "indices",
    num: "02",
    label: "Applied gold markers",
    sub: "Hand-set · 4 facets",
    local: [-0.6, 0.05, 0.35],
    normal: [0, 1, 0],
    beats: [2],
  },
  {
    id: "a-chronohand",
    partId: "hands",
    num: "03",
    label: "Chronograph seconds",
    sub: "Central · counterweighted",
    local: [0.12, 0.1, -0.45],
    normal: [0, 1, 0],
    beats: [2],
  },
  {
    id: "a-subdial",
    partId: "dial",
    num: "04",
    label: "30-minute counter",
    sub: "Column-wheel chronograph",
    local: [0.42, 0.05, 0.02],
    normal: [0, 1, 0],
    beats: [2],
  },
  {
    id: "a-barrel",
    partId: "barrel",
    num: "01",
    label: "Barrel",
    sub: "72 h power reserve",
    local: [0.1, 0.05, -0.1],
    normal: [0, -1, 0],
    beats: [3],
  },
  {
    id: "a-gears",
    partId: "geartrain",
    num: "02",
    label: "Gear train",
    sub: "Polished teeth",
    local: [-0.15, 0.02, 0.1],
    normal: [0, -1, 0],
    beats: [3],
  },
  {
    id: "a-jewels",
    partId: "bridges",
    num: "03",
    label: "Ruby jewels",
    sub: "31 jewels total",
    local: [-0.35, -0.04, 0.2],
    normal: [0, -1, 0],
    beats: [3],
  },
  {
    id: "a-rotor",
    partId: "rotor",
    num: "04",
    label: "Oscillating weight",
    sub: "Bidirectional winding",
    local: [0.35, 0.02, 0.1],
    normal: [0, -1, 0],
    beats: [3],
  },
  {
    id: "a-balance",
    partId: "balance",
    num: "05",
    label: "Balance wheel",
    sub: "28,800 vph",
    local: [0, 0, 0],
    normal: [0, -1, 0],
    beats: [3, 4],
  },
  {
    id: "a-hairspring",
    partId: "balance",
    num: "01",
    label: "Hairspring",
    sub: "Breathing 8×/s",
    local: [0, 0.05, 0],
    normal: [0, -1, 0],
    beats: [4],
  },
  {
    id: "a-escape",
    partId: "escapement",
    num: "02",
    label: "Escape wheel",
    sub: "15 teeth · one per beat",
    local: [0, 0.03, 0],
    normal: [0, -1, 0],
    beats: [4],
  },
];

/* ------------------------------------------------------------------ */
/* Light sweep                                                         */
/* ------------------------------------------------------------------ */

/**
 * Angle (rad) of the roaming warm highlight. Sweeps across the case during
 * the opening and again during reassembly/final; parks during the middle.
 */
export function lightSweepAngle(p: number): number {
  if (p < 0.15) return lerp(-0.9, 0.9, smooth01(p / 0.15));
  if (p < 0.84) return 0.9;
  if (p < 0.96) return lerp(0.9, -0.6, smooth01((p - 0.84) / 0.12));
  return lerp(-0.6, 0.35, smooth01((p - 0.96) / 0.04));
}

/** Intensity of the sweep light (fades out mid-story). */
export function lightSweepIntensity(p: number): number {
  const inFade = 1 - smooth01((p - 0.12) / 0.08);
  const outFade = smooth01((p - 0.86) / 0.08);
  return Math.max(inFade, outFade);
}

/** Soft champagne edge-light for the final product shot. */
export function finalEdgeLight(p: number): number {
  return smooth01((p - 0.955) / 0.04);
}
