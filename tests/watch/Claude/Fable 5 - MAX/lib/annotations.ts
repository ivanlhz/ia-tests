/** Precision-instrument annotation definitions. Each label tracks a real
 *  3D component; screen positions are projected every frame. Offsets are
 *  hand-placed per label so simultaneous annotations never collide. */

export interface AnnotationDef {
  id: string;
  beat: "exterior" | "dial" | "calibre" | "escapement";
  part: string;
  /** Anchor point in the part's local space. */
  anchor: [number, number, number];
  label: string;
  n: string;
  /** Label offset from the anchor, in px (desktop). */
  dx: number;
  dy: number;
  /** Kept on small screens (reduced annotation count). */
  essential?: boolean;
}

export const ANNOTATIONS: AnnotationDef[] = [
  // 01 / EXTERIOR
  { id: "a-crystal", beat: "exterior", part: "crystal", anchor: [0, 0.5, 0.05], label: "Sapphire crystal", n: "01", dx: 120, dy: -70, essential: true },
  { id: "a-case", beat: "exterior", part: "caseBand", anchor: [-1.1, -0.4, 0], label: "Grade 5 titanium — 40 mm", n: "02", dx: -140, dy: 60, essential: true },
  { id: "a-crown", beat: "exterior", part: "crown", anchor: [0.2, 0, 0], label: "Screw-down crown", n: "03", dx: -150, dy: -46 },
  { id: "a-back", beat: "exterior", part: "caseBack", anchor: [0.4, -0.6, -0.05], label: "100 m water resistance", n: "04", dx: 130, dy: 80 },
  // 02 / INDICATION
  { id: "a-chrono", beat: "dial", part: "handChrono", anchor: [0, 0.85, 0], label: "Central chronograph seconds", n: "01", dx: -150, dy: -60, essential: true },
  { id: "a-counter", beat: "dial", part: "dial", anchor: [0.55, -0.1, 0.05], label: "30-minute counter", n: "02", dx: -160, dy: 84, essential: true },
  { id: "a-markers", beat: "dial", part: "markers", anchor: [-0.68, 0.68, 0.05], label: "Applied gold markers", n: "03", dx: -140, dy: -40 },
  { id: "a-column", beat: "dial", part: "bridgeFront", anchor: [-0.3, -0.55, 0.05], label: "Column-wheel chronograph", n: "04", dx: -150, dy: 120 },
  // 03 / CALIBRE A01
  { id: "a-barrel", beat: "calibre", part: "barrel", anchor: [-0.3, 0.3, 0.05], label: "Mainspring barrel — 72 h", n: "01", dx: -140, dy: -60, essential: true },
  { id: "a-train", beat: "calibre", part: "gearCenter", anchor: [0.25, 0, 0.05], label: "Hand-finished gear train", n: "02", dx: 150, dy: -30, essential: true },
  { id: "a-rotor", beat: "calibre", part: "rotor", anchor: [0, 0.85, 0.05], label: "Bi-directional rotor", n: "03", dx: 130, dy: 90 },
  { id: "a-jewels", beat: "calibre", part: "jewels", anchor: [0.62, -0.16, -0.17], label: "31 ruby jewels", n: "04", dx: -120, dy: 105 },
  // 04 / REGULATION
  { id: "a-balance", beat: "escapement", part: "balance", anchor: [0, 0.34, 0], label: "Balance — 28,800 vph", n: "01", dx: -120, dy: -70, essential: true },
  { id: "a-escape", beat: "escapement", part: "escapeWheel", anchor: [0.16, 0, 0], label: "Escape wheel", n: "02", dx: 120, dy: 55, essential: true },
];

/** Beat windows for annotation visibility (slightly inset so labels settle
 *  after parts stop moving and fade before the next transition). */
export const ANNOTATION_WINDOWS: Record<AnnotationDef["beat"], [number, number]> = {
  exterior: [0.2, 0.31],
  dial: [0.37, 0.47],
  calibre: [0.55, 0.69],
  escapement: [0.75, 0.83],
};
