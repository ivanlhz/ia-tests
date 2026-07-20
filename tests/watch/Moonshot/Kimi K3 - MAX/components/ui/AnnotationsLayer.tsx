"use client";

import { store, type AnnEls } from "@/lib/store";
import { ANNOTATIONS } from "@/lib/timeline";

/**
 * DOM layer for instrument annotations. Elements are positioned every frame
 * by the in-canvas AnnotationDriver via direct style writes.
 */
export function AnnotationsLayer() {
  const register =
    (id: string, key: keyof AnnEls) =>
    (el: HTMLElement | SVGPolylineElement | null) => {
      if (!el) return;
      const cur = store.annEls.get(id) ?? ({} as AnnEls);
      // @ts-expect-error — keyed assignment, element types are aligned by key
      cur[key] = el;
      store.annEls.set(id, cur);
    };

  return (
    <div className="pointer-events-none absolute inset-0 z-20" aria-hidden>
      <svg className="absolute inset-0 h-full w-full">
        {ANNOTATIONS.map((a) => (
          <polyline
            key={a.id}
            ref={register(a.id, "line")}
            points="0,0 0,0 0,0"
            fill="none"
            stroke="rgba(200, 166, 106, 0.55)"
            strokeWidth="0.75"
            style={{ opacity: 0, transition: "opacity 0.35s" }}
          />
        ))}
      </svg>
      {ANNOTATIONS.map((a) => (
        <div
          key={a.id}
          ref={register(a.id, "root") as (el: HTMLDivElement | null) => void}
          className="absolute left-0 top-0 transition-opacity duration-300"
          style={{ opacity: 0 }}
        >
          <div
            ref={register(a.id, "dot") as (el: HTMLDivElement | null) => void}
            className="absolute h-1.5 w-1.5 rounded-full border border-champagne bg-ink/60"
          />
          <div
            ref={register(a.id, "label") as (el: HTMLDivElement | null) => void}
            className="absolute w-[190px]"
          >
            <div className="inline-flex items-start gap-2.5 border-l border-champagne-line pl-2.5">
              <span className="pt-px text-[9px] tracking-label text-champagne">
                {a.num}
              </span>
              <span>
                <span className="block text-[10px] uppercase tracking-label text-bone">
                  {a.label}
                </span>
                <span className="mt-0.5 block text-[10px] leading-snug text-bone-dim">
                  {a.sub}
                </span>
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
