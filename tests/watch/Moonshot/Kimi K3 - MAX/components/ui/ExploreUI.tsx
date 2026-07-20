"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { setDiscrete, store } from "@/lib/store";
import { useDiscrete } from "@/lib/useDiscrete";
import { PART_MAP, PARTS } from "@/lib/timeline";

const EXPLORABLE = PARTS.filter(
  (p) => p.stage === 3 || p.id === "dial" || p.id === "case",
);

/**
 * Post-story free exploration: drag-to-orbit, component selection with a
 * keyboard-accessible list, and an instrument-grade info panel.
 */
export function ExploreUI() {
  const { beat, explore, selected, bootDone } = useDiscrete();

  /* body scroll lock while exploring */
  useEffect(() => {
    if (!explore) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [explore]);

  /* Esc closes the panel, then explore mode */
  useEffect(() => {
    if (!explore) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (store.discrete.selected) setDiscrete({ selected: null });
        else setDiscrete({ explore: false });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [explore]);

  const sel = selected ? PART_MAP.get(selected) : undefined;
  const showEntry = bootDone && beat === 6 && !explore && !store.reducedMotion;

  return (
    <>
      {/* entry point, offered at the end of the story */}
      <AnimatePresence>
        {showEntry && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto fixed bottom-[24vh] left-1/2 z-30 -translate-x-1/2 md:bottom-[26vh]"
          >
            <button
              onClick={() => setDiscrete({ explore: true })}
              className="group flex items-center gap-3 border border-champagne-line bg-ink/60 px-5 py-2.5 backdrop-blur-sm transition-all duration-300 hover:border-champagne focus-visible:border-champagne focus-visible:outline-none"
            >
              <span className="text-[10px] uppercase tracking-label text-bone transition-colors group-hover:text-champagne">
                Explore the movement
              </span>
              <span
                aria-hidden
                className="text-champagne transition-transform duration-300 group-hover:rotate-45"
              >
                ↗
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* exploration chrome */}
      <AnimatePresence>
        {explore && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-30"
          >
            {/* header */}
            <div className="pointer-events-none absolute inset-x-0 top-14 flex items-start justify-between px-5 pt-4 md:px-10">
              <div>
                <p className="text-[9px] uppercase tracking-label text-champagne">
                  Calibre A01 — Exploration
                </p>
                <p className="mt-1 hidden text-[11px] text-bone-dim md:block">
                  Drag to orbit · Scroll to zoom · Select a component
                </p>
              </div>
              <button
                onClick={() => {
                  setDiscrete({ explore: false, selected: null });
                  store.hovered = null;
                }}
                className="pointer-events-auto border border-champagne-line bg-ink/60 px-4 py-2 text-[10px] uppercase tracking-label text-bone backdrop-blur-sm transition-colors hover:border-champagne hover:text-champagne focus-visible:border-champagne focus-visible:outline-none"
              >
                Return to guided experience
              </button>
            </div>

            {/* component list */}
            <nav
              aria-label="Movement components"
              className="absolute bottom-0 left-0 right-0 flex gap-2 overflow-x-auto px-5 pb-5 pt-2 [scrollbar-width:thin] md:bottom-auto md:left-auto md:right-10 md:top-1/2 md:w-56 md:-translate-y-1/2 md:flex-col md:overflow-visible md:px-0 md:pb-0"
            >
              {EXPLORABLE.map((p, i) => {
                const active = selected === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() =>
                      setDiscrete({ selected: active ? null : p.id })
                    }
                    onMouseEnter={() => {
                      store.hovered = p.id;
                    }}
                    onMouseLeave={() => {
                      if (store.hovered === p.id) store.hovered = null;
                    }}
                    onFocus={() => {
                      store.hovered = p.id;
                    }}
                    onBlur={() => {
                      if (store.hovered === p.id) store.hovered = null;
                    }}
                    aria-pressed={active}
                    className={`group flex shrink-0 items-baseline gap-3 border px-3.5 py-2.5 text-left backdrop-blur-sm transition-all duration-300 focus-visible:border-champagne focus-visible:outline-none md:w-full ${
                      active
                        ? "border-champagne bg-champagne/10"
                        : "border-bone/10 bg-ink/50 hover:border-champagne-line"
                    }`}
                  >
                    <span className="text-[9px] tracking-label text-champagne">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`whitespace-nowrap text-[10px] uppercase tracking-wide2 transition-colors ${
                        active ? "text-champagne" : "text-bone-dim group-hover:text-bone"
                      }`}
                    >
                      {p.name}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* info panel */}
            <AnimatePresence>
              {sel && (
                <motion.aside
                  key={sel.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  aria-live="polite"
                  className="absolute bottom-24 left-5 right-5 border border-champagne-line bg-ink/85 p-5 backdrop-blur-md md:bottom-auto md:left-10 md:right-auto md:top-1/2 md:w-80 md:-translate-y-1/2"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[9px] uppercase tracking-label text-champagne">
                        Component
                      </p>
                      <h3 className="mt-1 font-serif text-2xl text-bone">
                        {sel.name}
                      </h3>
                    </div>
                    <button
                      onClick={() => setDiscrete({ selected: null })}
                      aria-label="Close component details"
                      className="border border-bone/15 px-2 py-1 text-xs text-bone-dim transition-colors hover:border-champagne hover:text-champagne focus-visible:border-champagne focus-visible:outline-none"
                    >
                      ✕
                    </button>
                  </div>
                  <p className="mt-3 text-[13px] leading-relaxed text-bone-dim">
                    {sel.description}
                  </p>
                  {sel.spec && (
                    <p className="mt-3 border-t border-champagne-line pt-3 text-[10px] uppercase tracking-wide2 text-champagne">
                      {sel.spec}
                    </p>
                  )}
                </motion.aside>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
