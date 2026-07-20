"use client";

import { motion } from "framer-motion";
import { experience } from "@/lib/experience";
import { Eyebrow, PrimaryButton, GhostLink, GhostButton } from "./ui";

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const },
};

/* ------------------------------ Specifications ------------------------------ */

const SPECS: { group: string; rows: [string, string][] }[] = [
  {
    group: "Movement",
    rows: [
      ["Calibre", "A01, automatic"],
      ["Components", "312"],
      ["Jewels", "31 rubies"],
      ["Frequency", "28,800 vph — 4 Hz"],
      ["Power reserve", "72 hours"],
      ["Chronograph", "Column wheel, vertical clutch"],
    ],
  },
  {
    group: "Case",
    rows: [
      ["Diameter", "40 mm"],
      ["Height", "11.9 mm"],
      ["Material", "Grade 5 titanium, brushed"],
      ["Crystal", "Box sapphire, AR-coated"],
      ["Case back", "Sapphire exhibition"],
      ["Water resistance", "100 m"],
    ],
  },
  {
    group: "Dial & strap",
    rows: [
      ["Dial", "Charcoal, radial-brushed"],
      ["Markers", "Applied champagne gold"],
      ["Hands", "Dauphine, champagne gold"],
      ["Strap", "Hand-stitched calf leather"],
      ["Buckle", "Titanium pin buckle"],
      ["Edition", "150 numbered pieces"],
    ],
  },
];

export function Specifications() {
  return (
    <section id="specifications" className="relative z-10 bg-[#080706] px-6 py-28 md:py-36" aria-labelledby="specs-title">
      <div className="mx-auto max-w-6xl">
        <motion.div {...fadeUp}>
          <Eyebrow>Specifications</Eyebrow>
          <h2 id="specs-title" className="mt-4 max-w-xl font-serif text-[clamp(2.2rem,4.5vw,3.6rem)] font-light leading-[1.05] text-[#F4F0E8]">
            Measured, adjusted, recorded.
          </h2>
        </motion.div>
        <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
          {SPECS.map((col, i) => (
            <motion.dl
              key={col.group}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.12 }}
              className="border-t border-[rgba(200,166,106,0.22)] pt-6"
            >
              <p className="mb-6 text-[10px] uppercase tracking-[0.34em] text-[#C8A66A]">{col.group}</p>
              {col.rows.map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-6 py-2.5">
                  <dt className="text-[10px] uppercase tracking-[0.24em] text-[rgba(244,240,232,0.62)]">{k}</dt>
                  <dd className="text-right text-[13px] text-[#F4F0E8]">{v}</dd>
                </div>
              ))}
            </motion.dl>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ Craftsmanship ------------------------------- */

const CRAFT = [
  {
    n: "01",
    title: "Brushing",
    body: "Each titanium surface is drawn across abrasive linen in a single direction. One slip restarts the finish from bare metal.",
    texture: "repeating-linear-gradient(92deg, #171512 0px, #1e1b17 1px, #171512 2px)",
  },
  {
    n: "02",
    title: "Polishing",
    body: "Bevels are brought to a black polish on tin plates — a mirror that shows either pure white or pure black, never grey.",
    texture: "radial-gradient(ellipse at 30% 20%, #2a261f 0%, #171512 55%)",
  },
  {
    n: "03",
    title: "Assembly",
    body: "One watchmaker assembles one movement from first jewel to final screw, then signs the archive record by hand.",
    texture: "repeating-radial-gradient(circle at 50% 50%, #171512 0px, #1c1915 3px, #171512 6px)",
  },
  {
    n: "04",
    title: "Testing",
    body: "Twenty-one days of rate testing in five positions and three temperatures. Tolerance: −1 to +4 seconds per day.",
    texture: "repeating-linear-gradient(0deg, #171512 0px, #1a1713 2px, #171512 4px)",
  },
];

export function Craftsmanship() {
  return (
    <section id="craftsmanship" className="relative z-10 bg-[#11100E] px-6 py-28 md:py-36" aria-labelledby="craft-title">
      <div className="mx-auto max-w-6xl">
        <motion.div {...fadeUp}>
          <Eyebrow>Craft</Eyebrow>
          <h2 id="craft-title" className="mt-4 max-w-xl font-serif text-[clamp(2.2rem,4.5vw,3.6rem)] font-light leading-[1.05] text-[#F4F0E8]">
            Four disciplines, one standard.
          </h2>
        </motion.div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CRAFT.map((c, i) => (
            <motion.article
              key={c.n}
              {...fadeUp}
              transition={{ ...fadeUp.transition, delay: i * 0.1 }}
              className="group border border-[rgba(200,166,106,0.22)] transition-colors duration-500 hover:border-[rgba(200,166,106,0.5)]"
            >
              <div className="h-36 w-full" style={{ background: c.texture }} aria-hidden="true" />
              <div className="p-6">
                <p className="font-mono text-[10px] tracking-[0.3em] text-[#C8A66A]">{c.n}</p>
                <h3 className="mt-3 font-serif text-2xl font-light text-[#F4F0E8]">{c.title}</h3>
                <p className="mt-3 text-[13px] leading-relaxed text-[rgba(244,240,232,0.62)]">{c.body}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------- Limited production ---------------------------- */

export function Limited() {
  return (
    <section id="limited" className="relative z-10 overflow-hidden bg-[#080706] px-6 py-28 md:py-40" aria-labelledby="limited-title">
      <div className="mx-auto flex max-w-6xl flex-col items-center text-center">
        <motion.p
          {...fadeUp}
          className="font-serif text-[clamp(7rem,24vw,17rem)] font-light leading-none text-transparent"
          style={{ WebkitTextStroke: "1px rgba(200,166,106,0.35)" }}
          aria-hidden="true"
        >
          150
        </motion.p>
        <motion.div {...fadeUp} className="-mt-6 md:-mt-10">
          <Eyebrow>Limited production</Eyebrow>
          <h2 id="limited-title" className="mx-auto mt-4 max-w-2xl font-serif text-[clamp(2rem,4vw,3.2rem)] font-light leading-[1.1] text-[#F4F0E8]">
            One hundred and fifty pieces. Not one more.
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-[rgba(244,240,232,0.62)]">
            Producing the Calibre A01 to our standard limits the atelier to 150 movements
            in total. Each case back carries its own number, engraved by hand, and each
            watch is recorded in the AURELIS archive with the name of its watchmaker.
          </p>
          <ul className="mt-10 flex flex-wrap justify-center gap-x-10 gap-y-3 text-[10px] uppercase tracking-[0.26em] text-[rgba(244,240,232,0.62)]">
            <li>Individually numbered</li>
            <li aria-hidden="true" className="text-[#C8A66A]">·</li>
            <li>Archived for life</li>
            <li aria-hidden="true" className="text-[#C8A66A]">·</li>
            <li>Five-year international warranty</li>
          </ul>
        </motion.div>
      </div>
    </section>
  );
}

/* --------------------------------- Finale ----------------------------------- */

export function Finale({ interactive = true }: { interactive?: boolean }) {
  return (
    <section
      id="finale"
      className="relative z-10 flex min-h-[92vh] flex-col items-center justify-end px-6 pb-24 pt-40 text-center"
      aria-labelledby="finale-title"
    >
      {/* Transparent over the fixed canvas — the assembled watch shows through. */}
      <motion.div {...fadeUp} className="flex flex-col items-center">
        <Eyebrow>AURELIS — Geneva</Eyebrow>
        <h2 id="finale-title" className="mt-4 font-serif text-[clamp(2.6rem,6vw,4.6rem)] font-light leading-[1.02] text-[#F4F0E8]">
          Yours to wind.
        </h2>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[rgba(244,240,232,0.62)]">
          Begin a conversation with the atelier, or return to the movement and
          examine every component at your own pace.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <PrimaryButton onClick={() => window.dispatchEvent(new CustomEvent("aurelis:request-access"))}>
            Request private access
          </PrimaryButton>
          <GhostLink href="/api/specifications" download>
            Download specifications
          </GhostLink>
          {interactive && (
            <GhostButton onClick={() => experience.setMode("explore")}>
              Explore the movement
            </GhostButton>
          )}
        </div>
      </motion.div>
    </section>
  );
}

/* --------------------------------- Footer ----------------------------------- */

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[rgba(200,166,106,0.22)] bg-[#080706] px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
        <p className="font-serif text-base tracking-[0.42em] text-[#F4F0E8]">AURELIS</p>
        <p className="text-[10px] uppercase tracking-[0.26em] text-[rgba(244,240,232,0.4)]">
          Chronographe No. 01 — Calibre A01 — Assembled in Switzerland
        </p>
        <p className="text-[10px] uppercase tracking-[0.26em] text-[rgba(244,240,232,0.4)]">
          A fictional maison, presented as a design study
        </p>
      </div>
    </footer>
  );
}
