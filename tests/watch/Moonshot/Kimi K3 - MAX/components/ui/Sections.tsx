"use client";

import { setDiscrete } from "@/lib/store";
import { downloadSpecs } from "./StoryOverlay";

const SPEC_GROUPS: { title: string; rows: [string, string][] }[] = [
  {
    title: "Case",
    rows: [
      ["Material", "Grade 5 titanium, brushed"],
      ["Diameter", "40 mm"],
      ["Thickness", "13.2 mm"],
      ["Crystal", "Box-domed sapphire, double AR"],
      ["Case back", "Sapphire exhibition window"],
      ["Water resistance", "100 m"],
    ],
  },
  {
    title: "Movement",
    rows: [
      ["Calibre", "A01 — manufacture"],
      ["Winding", "Automatic, bidirectional"],
      ["Chronograph", "Column-wheel, vertical clutch"],
      ["Frequency", "28,800 vph (4 Hz)"],
      ["Power reserve", "72 hours"],
      ["Components", "312 · 31 jewels"],
    ],
  },
  {
    title: "Indications",
    rows: [
      ["Hours / minutes", "Dauphine hands, champagne gold"],
      ["Small seconds", "Counter at 9 o'clock"],
      ["Chronograph", "Central seconds · 30-minute at 3h"],
      ["Dial", "Charcoal, radial finish"],
      ["Markers", "Applied gold batons"],
      ["Strap", "Calf leather · titanium buckle"],
    ],
  },
];

const CRAFT_STEPS = [
  {
    num: "01",
    title: "Brushing",
    body: "Every case surface is drawn under an abrasive wheel in a single direction, producing a grain that holds light rather than reflecting it. One operator finishes one case per day.",
  },
  {
    num: "02",
    title: "Polishing",
    body: "Bevels along the lugs and bezel are brought to a mirror by hand, on tin laps with diamond paste. The line between brushed and polished is cut to a tolerance of two-tenths of a millimetre.",
  },
  {
    num: "03",
    title: "Assembly",
    body: "The 312 components of Calibre A01 are brought together by one watchmaker, who signs the movement they assemble. No component is touched by a second pair of hands.",
  },
  {
    num: "04",
    title: "Regulation & testing",
    body: "Each movement is regulated in six positions over fifteen days, then cased and tested again for rate, amplitude, water resistance and chronograph function.",
  },
];

export function Sections() {
  return (
    <div className="relative z-10">
      {/* ---------------- Specifications ---------------- */}
      <section
        id="specs"
        className="border-t border-champagne-line bg-ink-soft px-[6vw] py-24 md:px-[7vw] md:py-32"
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-[10px] uppercase tracking-label text-champagne">
            Specifications
          </p>
          <h2 className="mt-4 max-w-2xl font-serif text-[clamp(1.9rem,4vw,3.2rem)] font-medium leading-tight text-bone">
            Measured, then measured again.
          </h2>
          <div className="mt-14 grid gap-12 md:grid-cols-3">
            {SPEC_GROUPS.map((g) => (
              <div key={g.title}>
                <h3 className="border-b border-champagne-line pb-3 text-[11px] uppercase tracking-label text-bone">
                  {g.title}
                </h3>
                <dl className="mt-2">
                  {g.rows.map(([k, v]) => (
                    <div
                      key={k}
                      className="flex items-baseline justify-between gap-6 border-b border-bone/8 py-2.5"
                    >
                      <dt className="text-[11px] text-bone-dim">{k}</dt>
                      <dd className="text-right text-[11px] text-bone">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <button
            onClick={downloadSpecs}
            className="mt-12 text-[10px] uppercase tracking-label text-bone-dim underline decoration-champagne-line underline-offset-8 transition-colors hover:text-champagne focus-visible:text-champagne focus-visible:outline-none"
          >
            Download specifications
          </button>
        </div>
      </section>

      {/* ---------------- Craftsmanship ---------------- */}
      <section
        id="craft"
        className="border-t border-champagne-line bg-ink px-[6vw] py-24 md:px-[7vw] md:py-32"
      >
        <div className="mx-auto max-w-6xl">
          <p className="text-[10px] uppercase tracking-label text-champagne">
            Craftsmanship
          </p>
          <h2 className="mt-4 max-w-2xl font-serif text-[clamp(1.9rem,4vw,3.2rem)] font-medium leading-tight text-bone">
            The hand is the final instrument.
          </h2>
          <div className="mt-14 grid gap-px overflow-hidden border border-bone/10 bg-bone/10 md:grid-cols-2">
            {CRAFT_STEPS.map((s) => (
              <article
                key={s.num}
                className="group bg-ink p-8 transition-colors duration-500 hover:bg-ink-warm md:p-10"
              >
                <p className="font-serif text-3xl text-champagne/70 transition-colors duration-500 group-hover:text-champagne">
                  {s.num}
                </p>
                <h3 className="mt-4 font-serif text-2xl text-bone">
                  {s.title}
                </h3>
                <p className="mt-3 max-w-md text-[13px] leading-relaxed text-bone-dim">
                  {s.body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Limited production ---------------- */}
      <section className="border-t border-champagne-line bg-ink-soft px-[6vw] py-24 md:px-[7vw] md:py-32">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-[auto_1fr] md:gap-20">
          <p
            aria-hidden
            className="font-serif text-[clamp(6rem,16vw,13rem)] leading-none text-champagne/90"
          >
            150
          </p>
          <div>
            <p className="text-[10px] uppercase tracking-label text-champagne">
              Limited production
            </p>
            <h2 className="mt-4 font-serif text-[clamp(1.9rem,4vw,3.2rem)] font-medium leading-tight text-bone">
              Numbered, not counted.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-bone-dim">
              One hundred and fifty pieces leave the atelier, each engraved
              with its number on the movement and delivered with a signed
              certificate. When the series is complete, the tooling is
              retired.
            </p>
            <ul className="mt-8 grid max-w-lg grid-cols-1 gap-x-8 gap-y-0 sm:grid-cols-3">
              {["Individually numbered", "Signed certificate", "Five-year warranty"].map(
                (s) => (
                  <li
                    key={s}
                    className="border-t border-champagne-line py-3 text-[10px] uppercase tracking-wide2 text-bone-dim"
                  >
                    {s}
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------- Final conversion ---------------- */}
      <section
        id="request"
        className="relative flex min-h-[110vh] flex-col items-center justify-end px-[6vw] pb-[16vh] text-center"
      >
        {/* transparent: the assembled watch remains visible behind */}
        <p className="text-[10px] uppercase tracking-label text-champagne">
          Aurelis / Édition limitée
        </p>
        <h2 className="mt-4 font-serif text-[clamp(2.4rem,6vw,5rem)] font-medium leading-[1.02] text-bone">
          Chronographe No. 01
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-bone-dim">
          A limited expression of mechanical precision. Requests are reviewed
          in order of arrival.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => setDiscrete({ requestOpen: true })}
            className="border border-champagne bg-champagne/10 px-8 py-3.5 text-[10px] uppercase tracking-label text-bone transition-all duration-300 hover:bg-champagne hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-champagne"
          >
            Request private access
          </button>
          <button
            onClick={downloadSpecs}
            className="px-4 py-3.5 text-[10px] uppercase tracking-label text-bone-dim underline decoration-champagne-line underline-offset-8 transition-colors hover:text-champagne focus-visible:text-champagne focus-visible:outline-none"
          >
            Download specifications
          </button>
        </div>
      </section>

      {/* ---------------- Footer ---------------- */}
      <footer className="border-t border-champagne-line bg-ink px-[6vw] py-10 md:px-[7vw]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <p className="font-serif text-base tracking-[0.34em] text-bone">
            AURELIS
          </p>
          <p className="max-w-sm text-[11px] leading-relaxed text-bone-faint">
            AURELIS is a fictional study in mechanical watchmaking, rendered
            in real time. Designed and assembled in Switzerland — in spirit.
          </p>
          <p className="text-[10px] uppercase tracking-label text-bone-faint">
            © 2026 · Chronographe No. 01
          </p>
        </div>
      </footer>
    </div>
  );
}
