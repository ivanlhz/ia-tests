"use client";

import { useEffect, useRef, useState } from "react";
import { setDiscrete, store } from "@/lib/store";
import { useDiscrete } from "@/lib/useDiscrete";

/**
 * Full-screen loader driven by real staged boot progress (textures, scene
 * compile, first frames). Locks scroll while active, fades out without
 * layout shift.
 */
export function Loader() {
  const { bootDone } = useDiscrete();
  const barRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const [hidden, setHidden] = useState(false);
  const [gone, setGone] = useState(false);
  const mountedAt = useRef(0);

  useEffect(() => {
    mountedAt.current = performance.now();
  }, []);

  /* progress bar driven by rAF — no React state churn */
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const b = store.boot;
      if (barRef.current)
        barRef.current.style.transform = `scaleX(${b.toFixed(3)})`;
      if (pctRef.current)
        pctRef.current.textContent = `${Math.round(b * 100)}`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* lock scroll during boot */
  useEffect(() => {
    if (!bootDone) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [bootDone]);

  /* fade out after a minimum dwell */
  useEffect(() => {
    if (!bootDone) return;
    const elapsed = performance.now() - mountedAt.current;
    const wait = Math.max(0, 1000 - elapsed);
    const t1 = window.setTimeout(() => setHidden(true), wait);
    const t2 = window.setTimeout(() => setGone(true), wait + 950);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [bootDone]);

  if (gone) return null;

  return (
    <div
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-ink transition-opacity duration-[900ms] ease-luxe ${
        hidden ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-hidden={hidden}
      role="status"
      aria-label="Loading the AURELIS experience"
    >
      <p className="font-serif text-[clamp(1.8rem,4vw,2.6rem)] tracking-[0.42em] text-bone">
        AURELIS
      </p>
      <p className="mt-3 text-[10px] uppercase tracking-label text-bone-dim">
        Chronographe No. 01
      </p>
      <div className="mt-10 h-px w-48 overflow-hidden bg-champagne-line">
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-champagne"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
      <p className="mt-4 text-[10px] uppercase tracking-label text-bone-faint">
        Assembling the calibre — <span ref={pctRef}>0</span>%
      </p>
    </div>
  );
}
