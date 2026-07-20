"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from "framer-motion";
import { experience } from "@/lib/experience";
import { useExperience } from "@/lib/hooks";
import { STORY_VH } from "@/lib/beats";
import { partInfo } from "@/lib/parts-info";
import { Eyebrow } from "@/components/ui";
import { StoryOverlay } from "./StoryOverlay";
import { AnnotationLayer } from "./AnnotationLayer";
import type { Quality } from "@/lib/experience";

/** Info card for a component selected (click/hover) during the exploded
 *  view of the scroll story. */
function StoryPartPanel() {
  const { selected, mode } = useExperience();
  const info = selected && mode === "story" ? partInfo(selected) : null;
  return (
    <AnimatePresence>
      {info && (
        <motion.aside
          key={info.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="pointer-events-auto absolute bottom-6 right-5 max-w-xs border border-[rgba(200,166,106,0.22)] bg-[rgba(8,7,6,0.82)] p-5 backdrop-blur-md md:right-8"
        >
          <Eyebrow>{info.finish}</Eyebrow>
          <h3 className="mt-1.5 font-serif text-xl font-light text-[#F4F0E8]">{info.name}</h3>
          <p className="mt-2 text-xs leading-relaxed text-[rgba(244,240,232,0.62)]">{info.description}</p>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

/**
 * The pinned 3D storytelling section: a tall scroll region with a sticky
 * full-height viewport. Scroll progress feeds the shared store (which the
 * scene reads in its frame loop) and the framer-motion overlays directly.
 * The overlay root is pointer-transparent so hover/click reach the canvas;
 * CTAs re-enable pointer events locally.
 */
export function StorySection({ quality }: { quality: Quality }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => experience.setProgress(v));
  useEffect(() => {
    experience.setProgress(scrollYProgress.get());
  }, [scrollYProgress]);

  return (
    <section
      id="story"
      ref={ref}
      className="pointer-events-none relative"
      style={{ height: `${STORY_VH}vh` }}
      aria-label="The Chronographe No. 01 in seven chapters"
    >
      <div className="pointer-events-none sticky top-0 h-screen overflow-hidden">
        <AnnotationLayer quality={quality} />
        <StoryOverlay progress={scrollYProgress} />
        <StoryPartPanel />
      </div>
    </section>
  );
}
