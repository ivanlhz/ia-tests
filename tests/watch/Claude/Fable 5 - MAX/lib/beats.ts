/** Story beat windows over the pinned scroll (0..1). Shared by the scene,
 *  the copy overlays, the annotation system and the navigation indicator. */

export interface Beat {
  id: string;
  label: string;
  navLabel: string;
  start: number;
  end: number;
}

export const BEATS: Beat[] = [
  { id: "intro", label: "AURELIS / CHRONOGRAPHE NO. 01", navLabel: "Introduction", start: 0.0, end: 0.15 },
  { id: "exterior", label: "01 / EXTERIOR", navLabel: "Exterior", start: 0.15, end: 0.32 },
  { id: "dial", label: "02 / INDICATION", navLabel: "Indication", start: 0.32, end: 0.48 },
  { id: "calibre", label: "03 / CALIBRE A01", navLabel: "Calibre A01", start: 0.48, end: 0.7 },
  { id: "escapement", label: "04 / REGULATION", navLabel: "Regulation", start: 0.7, end: 0.84 },
  { id: "assembly", label: "05 / ASSEMBLY", navLabel: "Assembly", start: 0.84, end: 0.96 },
  { id: "product", label: "CHRONOGRAPHE NO. 01", navLabel: "Chronographe No. 01", start: 0.96, end: 1.0 },
];

export function beatAt(t: number): Beat {
  for (let i = BEATS.length - 1; i >= 0; i--) {
    if (t >= BEATS[i].start) return BEATS[i];
  }
  return BEATS[0];
}

/** 0..1 progress within a beat window. */
export function beatLocal(t: number, beat: Beat): number {
  return Math.min(1, Math.max(0, (t - beat.start) / (beat.end - beat.start)));
}

/** Total height of the pinned story section, in viewport heights. */
export const STORY_VH = 620;
