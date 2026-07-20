/** Editorial copy for the seven story beats — single source for the pinned
 *  overlay and the reduced-motion / no-WebGL presentations. */

export interface BeatCopy {
  id: string;
  eyebrow: string;
  headline: string;
  body: string;
  align: "left" | "right" | "center";
  annotations?: string[];
  metric?: string;
}

export const BEAT_COPY: BeatCopy[] = [
  {
    id: "intro",
    eyebrow: "AURELIS / CHRONOGRAPHE NO. 01",
    headline: "Time, engineered by hand.",
    body: "A mechanical chronograph formed from 312 individually finished components.",
    align: "center",
  },
  {
    id: "exterior",
    eyebrow: "01 / EXTERIOR",
    headline: "Sculpted to protect precision.",
    body: "A brushed titanium case surrounds the movement while polished bevels capture light at every angle.",
    align: "left",
    annotations: ["Grade 5 titanium", "40 mm case", "Sapphire crystal", "100 m water resistance"],
  },
  {
    id: "dial",
    eyebrow: "02 / INDICATION",
    headline: "Every fraction made visible.",
    body: "A layered dial translates mechanical motion into clear, immediate information.",
    align: "right",
    annotations: ["Column-wheel chronograph", "Central chronograph seconds", "30-minute counter", "Applied gold markers"],
  },
  {
    id: "calibre",
    eyebrow: "03 / CALIBRE A01",
    headline: "312 parts. One measured purpose.",
    body: "Energy passes from the barrel through a hand-finished gear train, regulated by a high-frequency mechanical oscillator.",
    align: "left",
    annotations: ["Automatic mechanical movement", "28,800 vibrations per hour", "72-hour power reserve", "31 ruby jewels"],
  },
  {
    id: "escapement",
    eyebrow: "04 / REGULATION",
    headline: "Eight beats every second.",
    body: "The escapement divides stored energy into controlled intervals, setting the rhythm of the entire movement.",
    align: "right",
    metric: "28,800 vph",
  },
  {
    id: "assembly",
    eyebrow: "05 / ASSEMBLY",
    headline: "Finished by hand. Measured in microns.",
    body: "Every surface is inspected, adjusted, and assembled by a specialist watchmaker.",
    align: "center",
  },
  {
    id: "product",
    eyebrow: "CHRONOGRAPHE NO. 01",
    headline: "Chronographe No. 01",
    body: "A limited expression of mechanical precision.",
    align: "center",
    annotations: ["Limited to 150 pieces", "Individually numbered", "Five-year international warranty"],
  },
];
