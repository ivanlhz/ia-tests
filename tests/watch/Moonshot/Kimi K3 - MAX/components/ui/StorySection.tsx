"use client";

import { useEffect, useRef } from "react";
import { store } from "@/lib/store";
import { useDiscrete } from "@/lib/useDiscrete";
import { BEATS } from "@/lib/timeline";
import { StoryOverlay, ScrollHint, ProgressRail } from "./StoryOverlay";
import { AnnotationsLayer } from "./AnnotationsLayer";

/**
 * The pinned 560vh storytelling section. Scroll progress is derived from its
 * bounding rect inside the frame loop (deterministic forward/backward/jump).
 */
export function StorySection() {
  const ref = useRef<HTMLElement>(null);
  const { reduced } = useDiscrete();

  useEffect(() => {
    store.sectionEl = ref.current;
    return () => {
      store.sectionEl = null;
    };
  }, [reduced]);

  if (reduced) return <ReducedStory />;

  return (
    <section
      ref={ref}
      id="story"
      className="relative z-10 h-[560vh]"
      aria-label="The Chronographe No. 01, disassembled and explained in seven chapters"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <StoryOverlay />
        <AnnotationsLayer />
        <ScrollHint />
        <ProgressRail />
      </div>
    </section>
  );
}

/**
 * prefers-reduced-motion alternative: the same narrative as a calm,
 * non-pinned sequence of sections. The 3D scene holds its assembled pose.
 */
function ReducedStory() {
  return (
    <div id="story-reduced" className="relative z-10">
      <section className="flex min-h-[92vh] flex-col items-start justify-end px-[6vw] pb-[12vh] md:px-[7vw]">
        <p className="text-[10px] uppercase tracking-label text-champagne">
          {BEATS[0].label}
        </p>
        <h1 className="mt-4 max-w-3xl font-serif text-[clamp(2.4rem,5.6vw,4.6rem)] font-medium leading-[1.04] text-bone">
          {BEATS[0].headline}
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-bone-dim">
          {BEATS[0].body}
        </p>
        <p className="mt-8 text-[10px] uppercase tracking-label text-bone-faint">
          Reduced-motion presentation — the chapters below describe the same
          construction.
        </p>
      </section>
      {BEATS.slice(1).map((b) => (
        <section
          key={b.id}
          className="border-t border-champagne-line bg-ink-soft px-[6vw] py-16 md:px-[7vw]"
        >
          <p className="text-[10px] uppercase tracking-label text-champagne">
            {b.label}
          </p>
          <h2 className="mt-3 max-w-2xl font-serif text-[clamp(1.8rem,3.6vw,2.8rem)] font-medium leading-tight text-bone">
            {b.headline}
          </h2>
          {b.body && (
            <p className="mt-3 max-w-md text-sm leading-relaxed text-bone-dim">
              {b.body}
            </p>
          )}
        </section>
      ))}
    </div>
  );
}
