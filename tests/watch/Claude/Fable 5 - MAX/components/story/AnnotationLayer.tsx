"use client";

import { useEffect, useRef } from "react";
import { experience } from "@/lib/experience";
import { ANNOTATIONS } from "@/lib/annotations";

/**
 * DOM side of the annotation system. Positions come from the in-canvas
 * tracker via the shared store; this layer applies them imperatively in its
 * own rAF loop — zero React re-renders while scrolling. Line angle/length
 * are fixed per label (only the anchor moves), so each annotation is a
 * translate + opacity write per frame.
 */
export function AnnotationLayer({ quality }: { quality: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const defs = quality === "low" ? ANNOTATIONS.filter((a) => a.essential) : ANNOTATIONS;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const nodes = new Map<string, HTMLElement>();
    root.querySelectorAll<HTMLElement>("[data-annotation]").forEach((el) => {
      nodes.set(el.dataset.annotation!, el);
    });
    let raf = 0;
    const tick = () => {
      const states = experience.state.annotations;
      nodes.forEach((el, id) => {
        const s = states[id];
        if (!s || !s.visible || s.opacity <= 0.01) {
          if (el.style.opacity !== "0") el.style.opacity = "0";
        } else {
          el.style.opacity = String(s.opacity);
          el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
        }
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [defs.length]);

  return (
    <div ref={rootRef} className="pointer-events-none absolute inset-0 hidden sm:block" aria-hidden="true">
      {defs.map((def) => {
        const len = Math.hypot(def.dx, def.dy);
        const angle = (Math.atan2(def.dy, def.dx) * 180) / Math.PI;
        const labelLeft = def.dx < 0;
        return (
          <div
            key={def.id}
            data-annotation={def.id}
            className="absolute left-0 top-0 will-change-transform"
            style={{ opacity: 0, transition: "opacity 0.25s linear" }}
          >
            {/* anchor dot */}
            <span className="absolute -ml-[3px] -mt-[3px] block h-[6px] w-[6px] rounded-full border border-[#C8A66A] bg-[rgba(8,7,6,0.6)]" />
            {/* leader line */}
            <span
              className="absolute block h-px origin-left bg-[rgba(200,166,106,0.55)]"
              style={{ width: `${len - 12}px`, transform: `rotate(${angle}deg) translateX(8px)` }}
            />
            {/* label */}
            <span
              className="absolute flex items-baseline gap-2 whitespace-nowrap"
              style={{
                left: def.dx,
                top: def.dy,
                transform: labelLeft ? "translate(-100%, -50%)" : "translate(6px, -50%)",
              }}
            >
              <span className="font-mono text-[9px] tracking-[0.2em] text-[#C8A66A]">{def.n}</span>
              <span className="text-[10px] uppercase tracking-[0.22em] text-[rgba(244,240,232,0.78)]">
                {def.label}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
