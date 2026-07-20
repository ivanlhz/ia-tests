"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { experience, type Quality } from "@/lib/experience";
import { useExperience } from "@/lib/hooks";

/** The WebGL scene is lazy-loaded so the editorial shell paints first. */
const WatchCanvas = dynamic(
  () => import("./scene/WatchCanvas").then((m) => m.WatchCanvas),
  { ssr: false },
);

function Loader() {
  const { ready } = useExperience();
  // Loader progress reflects real milestones: module fetched (the dynamic
  // chunk is the heaviest asset), context created, first frames rendered.
  const [stage, setStage] = useState(0.12);
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      setStage((s) => (ready ? 1 : Math.min(s + 0.014, 0.86)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // Failsafe: never trap the visitor behind the loader.
    const t = setTimeout(() => setTimedOut(true), 12000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [ready]);

  return (
    <AnimatePresence>
      {!ready && !timedOut && (
        <motion.div
          key="loader"
          className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#080706]"
          exit={{ opacity: 0, transition: { duration: 0.9, ease: "easeInOut" } }}
          aria-live="polite"
        >
          <p className="font-serif text-2xl tracking-[0.35em] text-[#F4F0E8]">AURELIS</p>
          <p className="mt-3 text-[10px] uppercase tracking-[0.4em] text-[rgba(244,240,232,0.62)]">
            Chronographe No. 01
          </p>
          <div className="mt-10 h-px w-44 overflow-hidden bg-[rgba(200,166,106,0.22)]">
            <div
              className="h-full bg-[#C8A66A] transition-[width] duration-300 ease-out"
              style={{ width: `${Math.round(stage * 100)}%` }}
            />
          </div>
          <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-[rgba(244,240,232,0.4)]">
            Preparing the movement
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function WatchExperience({ quality, reducedMotion }: { quality: Quality; reducedMotion: boolean }) {
  const { mode } = useExperience();
  // Track whether the scene needs to render: the story pin or the final
  // section on screen. Solid sections in between fully cover the canvas.
  useEffect(() => {
    const targets = [document.getElementById("story"), document.getElementById("finale")].filter(
      Boolean,
    ) as Element[];
    if (targets.length === 0) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      experience.state.sceneVisible = visible.size > 0;
    });
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <>
      {/* In explore mode the canvas rises above the page (below the explore
          overlay) so drag-to-orbit receives every pointer event; the opaque
          backdrop keeps page content from bleeding through the alpha canvas. */}
      <div className={`fixed inset-0 ${mode === "explore" ? "z-30 bg-[#080706]" : "z-0"}`} aria-hidden="true">
        <WatchCanvas quality={quality} reducedMotion={reducedMotion} />
        {/* Restrained cinematic vignette — CSS, costs nothing on the GPU */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 118% 105% at 50% 42%, transparent 58%, rgba(4,3,2,0.55) 100%)",
          }}
        />
      </div>
      <Loader />
    </>
  );
}
