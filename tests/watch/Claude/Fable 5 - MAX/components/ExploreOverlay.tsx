"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { experience } from "@/lib/experience";
import { useExperience } from "@/lib/hooks";
import { PARTS_INFO, partInfo } from "@/lib/parts-info";
import { applySelection } from "@/components/scene/interaction";
import { Eyebrow } from "./ui";

/**
 * Free exploration mode. The scene holds the exploded pose, OrbitControls
 * take the camera, and this overlay provides an accessible component list:
 * every part is a real button (keyboard focus + arrow-key cycling), and the
 * info panel describes the current selection. Scroll is locked so drag-to-
 * orbit and page scroll never fight.
 */
export function ExploreOverlay() {
  const { mode, selected, hovered } = useExperience();
  const open = mode === "explore";

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") experience.setMode("story");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const ids = PARTS_INFO.map((p) => p.id);
        const i = selected ? ids.indexOf(selected) : -1;
        const next = e.key === "ArrowDown" ? (i + 1) % ids.length : (i - 1 + ids.length) % ids.length;
        applySelection(ids[next]);
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, selected]);

  const info = selected ? partInfo(selected) : null;
  const hoverInfo = !info && hovered ? partInfo(hovered) : null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="pointer-events-none fixed inset-0 z-40"
        >
          {/* Top bar */}
          <div className="pointer-events-auto absolute inset-x-0 top-14 flex items-center justify-between px-5 py-4 md:px-8">
            <div>
              <Eyebrow>Exploration</Eyebrow>
              <p className="mt-1 text-[10px] uppercase tracking-[0.24em] text-[rgba(244,240,232,0.4)]">
                Drag to orbit — select a component
              </p>
            </div>
            <button
              onClick={() => experience.setMode("story")}
              className="border border-[#C8A66A] px-5 py-2.5 text-[10px] uppercase tracking-[0.28em] text-[#F4F0E8] transition-colors hover:bg-[#C8A66A] hover:text-[#080706] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C8A66A]"
            >
              Return to the story
            </button>
          </div>

          {/* Component list */}
          <nav
            aria-label="Watch components"
            className="pointer-events-auto absolute right-5 top-1/2 hidden max-h-[60vh] -translate-y-1/2 flex-col overflow-y-auto border-l border-[rgba(200,166,106,0.22)] pl-5 md:flex"
          >
            {PARTS_INFO.map((p, i) => (
              <button
                key={p.id}
                onClick={() => applySelection(selected === p.id ? null : p.id)}
                aria-pressed={selected === p.id}
                className={`group flex items-baseline gap-3 py-1.5 text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#C8A66A] ${
                  selected === p.id ? "text-[#C8A66A]" : "text-[rgba(244,240,232,0.62)] hover:text-[#F4F0E8]"
                }`}
              >
                <span className="font-mono text-[9px] tracking-[0.2em] opacity-70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[10px] uppercase tracking-[0.22em]">{p.name}</span>
              </button>
            ))}
          </nav>

          {/* Info panel */}
          <AnimatePresence mode="wait">
            {(info || hoverInfo) && (
              <motion.aside
                key={(info ?? hoverInfo)!.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="pointer-events-auto absolute bottom-6 left-5 max-w-sm border border-[rgba(200,166,106,0.22)] bg-[rgba(8,7,6,0.82)] p-6 backdrop-blur-md md:left-8"
              >
                <Eyebrow>{(info ?? hoverInfo)!.finish}</Eyebrow>
                <h3 className="mt-2 font-serif text-2xl font-light text-[#F4F0E8]">
                  {(info ?? hoverInfo)!.name}
                </h3>
                <p className="mt-3 text-[13px] leading-relaxed text-[rgba(244,240,232,0.62)]">
                  {(info ?? hoverInfo)!.description}
                </p>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Mobile component picker */}
          <div className="pointer-events-auto absolute inset-x-0 bottom-0 flex gap-2 overflow-x-auto border-t border-[rgba(200,166,106,0.22)] bg-[rgba(8,7,6,0.82)] p-3 backdrop-blur-md md:hidden">
            {PARTS_INFO.map((p) => (
              <button
                key={p.id}
                onClick={() => applySelection(selected === p.id ? null : p.id)}
                aria-pressed={selected === p.id}
                className={`shrink-0 border px-3 py-2 text-[9px] uppercase tracking-[0.18em] ${
                  selected === p.id
                    ? "border-[#C8A66A] text-[#C8A66A]"
                    : "border-[rgba(200,166,106,0.22)] text-[rgba(244,240,232,0.62)]"
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
