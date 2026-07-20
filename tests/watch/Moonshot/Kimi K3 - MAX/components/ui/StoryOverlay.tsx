"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { setDiscrete, store } from "@/lib/store";
import { useDiscrete } from "@/lib/useDiscrete";
import { BEATS } from "@/lib/timeline";
import { scrollToStoryProgress } from "./Nav";

/* Per-beat editorial extras (spec chips, CTAs). */
const EXTRAS: Record<
  string,
  {
    specs?: string[];
    primary?: { label: string; action: () => void };
    secondary?: { label: string; action: () => void };
    metric?: string;
  }
> = {
  intro: {
    primary: {
      label: "Discover the movement",
      action: () => scrollToStoryProgress(0.2),
    },
    secondary: {
      label: "View specifications",
      action: () =>
        document.getElementById("specs")?.scrollIntoView({ behavior: "smooth" }),
    },
  },
  exterior: {
    specs: [
      "Grade 5 titanium",
      "40 mm case",
      "Sapphire crystal",
      "100 m water resistance",
    ],
  },
  dial: {
    specs: [
      "Column-wheel chronograph",
      "Central chronograph seconds",
      "30-minute counter",
      "Applied gold markers",
    ],
  },
  calibre: {
    specs: [
      "Automatic mechanical movement",
      "28,800 vibrations per hour",
      "72-hour power reserve",
      "31 ruby jewels",
    ],
  },
  escapement: { metric: "28,800 vph" },
  final: {
    primary: {
      label: "Request private access",
      action: () => setDiscrete({ requestOpen: true }),
    },
    secondary: {
      label: "Download specifications",
      action: () => downloadSpecs(),
    },
  },
};

export function downloadSpecs() {
  const text = [
    "AURELIS — CHRONOGRAPHE NO. 01",
    "Time, engineered by hand.",
    "",
    "CASE",
    "Grade 5 titanium, brushed with polished bevels",
    "Diameter 40 mm · Thickness 13.2 mm",
    "Sapphire crystal front and exhibition case back",
    "Water resistance 100 m",
    "",
    "MOVEMENT",
    "Calibre A01 — automatic column-wheel chronograph",
    "312 components · 31 jewels",
    "28,800 vibrations per hour (4 Hz)",
    "Power reserve 72 hours",
    "",
    "INDICATIONS",
    "Hours, minutes, small seconds at 9h",
    "Central chronograph seconds · 30-minute counter at 3h",
    "",
    "EDITION",
    "Limited to 150 individually numbered pieces",
    "Five-year international warranty",
    "",
    "Designed and assembled in Switzerland.",
  ].join("\n");
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "AURELIS-Chronographe-No01-specifications.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function alignClasses(align: string): string {
  switch (align) {
    case "right":
      return "items-end text-right right-[6vw] md:right-[7vw] left-[6vw] md:left-auto";
    case "center":
      return "items-center text-center inset-x-[6vw]";
    default:
      return "items-start text-left left-[6vw] md:left-[7vw] right-[6vw] md:right-auto";
  }
}

export function StoryOverlay() {
  const { beat, explore, bootDone } = useDiscrete();
  const b = BEATS[beat];
  const extras = EXTRAS[b.id] ?? {};
  const show = bootDone && !explore;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-20"
      aria-live="polite"
    >
      <AnimatePresence mode="wait">
        {show && (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute flex flex-col gap-4 md:gap-5 ${alignClasses(
              b.align,
            )} ${
              b.align === "center"
                ? "bottom-[12vh] md:bottom-[14vh]"
                : "bottom-[9vh] md:top-1/2 md:bottom-auto md:-translate-y-1/2"
            } max-w-[34rem]`}
          >
            <p className="text-[9px] uppercase tracking-label text-champagne md:text-[10px]">
              {b.label}
            </p>
            {beat === 0 ? (
              <h1 className="font-serif text-[clamp(2.4rem,5.6vw,4.6rem)] font-medium leading-[1.04] text-bone">
                {b.headline}
              </h1>
            ) : (
              <h2
                className={`font-serif font-medium leading-[1.06] text-bone ${
                  beat === 6
                    ? "text-[clamp(2.2rem,5vw,4.2rem)]"
                    : "text-[clamp(1.9rem,4.2vw,3.4rem)]"
                }`}
              >
                {b.headline}
              </h2>
            )}
            {b.body && (
              <p className="max-w-[26rem] text-[13px] leading-relaxed text-bone-dim md:text-sm">
                {b.body}
              </p>
            )}

            {extras.specs && (
              <ul
                className={`mt-1 grid max-w-[26rem] grid-cols-2 gap-x-8 ${
                  b.align === "right" ? "justify-items-end text-right" : ""
                }`}
              >
                {extras.specs.map((s) => (
                  <li
                    key={s}
                    className={`w-full border-t border-champagne-line py-2 text-[10px] uppercase tracking-wide2 text-bone-dim ${
                      b.align === "right" ? "text-right" : ""
                    }`}
                  >
                    {s}
                  </li>
                ))}
              </ul>
            )}

            {extras.metric && (
              <p className="font-serif text-2xl text-champagne">
                {extras.metric}
              </p>
            )}

            {beat === 6 && (
              <ul className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-[10px] uppercase tracking-wide2 text-bone-dim">
                <li>Limited to 150 pieces</li>
                <li>Individually numbered</li>
                <li>Five-year warranty</li>
              </ul>
            )}

            {(extras.primary || extras.secondary) && (
              <div
                className={`pointer-events-auto mt-2 flex flex-wrap items-center gap-3 ${
                  b.align === "center"
                    ? "justify-center"
                    : b.align === "right"
                      ? "justify-end"
                      : ""
                }`}
              >
                {extras.primary && (
                  <button
                    onClick={extras.primary.action}
                    className="border border-champagne bg-champagne/10 px-6 py-3 text-[10px] uppercase tracking-label text-bone transition-all duration-300 hover:bg-champagne hover:text-ink focus-visible:outline focus-visible:outline-1 focus-visible:outline-champagne"
                  >
                    {extras.primary.label}
                  </button>
                )}
                {extras.secondary && (
                  <button
                    onClick={extras.secondary.action}
                    className="px-4 py-3 text-[10px] uppercase tracking-label text-bone-dim underline decoration-champagne-line underline-offset-8 transition-colors hover:text-champagne focus-visible:text-champagne focus-visible:outline-none"
                  >
                    {extras.secondary.label}
                  </button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* Scroll hint shown during the opening beat. */
export function ScrollHint() {
  const { beat, explore, bootDone } = useDiscrete();
  return (
    <div
      className={`pointer-events-none absolute bottom-6 left-1/2 z-20 -translate-x-1/2 transition-opacity duration-500 ${
        beat === 0 && !explore && bootDone ? "opacity-100" : "opacity-0"
      }`}
      aria-hidden
    >
      <div className="flex flex-col items-center gap-2">
        <span className="text-[9px] uppercase tracking-label text-bone-dim">
          Scroll
        </span>
        <span className="relative block h-10 w-px overflow-hidden bg-bone/15">
          <span className="absolute inset-x-0 h-full animate-scrollhint bg-champagne" />
        </span>
      </div>
    </div>
  );
}

/* Thin progress rail, updated by rAF from the store (no React churn). */
export function ProgressRail() {
  const barRef = useRef<HTMLDivElement>(null);
  const { explore, bootDone } = useDiscrete();

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (barRef.current)
        barRef.current.style.transform = `scaleY(${store.smooth.toFixed(4)})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className={`pointer-events-none absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 transition-opacity duration-500 md:block ${
        explore || !bootDone ? "opacity-0" : "opacity-100"
      }`}
      aria-hidden
    >
      <div className="relative h-40 w-px bg-bone/12">
        <div
          ref={barRef}
          className="absolute inset-x-0 top-0 h-full w-px origin-top bg-champagne"
        />
      </div>
    </div>
  );
}
