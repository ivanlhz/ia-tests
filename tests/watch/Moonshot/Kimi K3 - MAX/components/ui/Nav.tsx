"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { setDiscrete, store } from "@/lib/store";
import { useDiscrete } from "@/lib/useDiscrete";
import { BEATS } from "@/lib/timeline";

export function scrollToStoryProgress(p: number) {
  const el = store.sectionEl;
  if (!el) return;
  const top =
    el.getBoundingClientRect().top +
    window.scrollY +
    p * (el.offsetHeight - window.innerHeight);
  window.scrollTo({ top, behavior: "smooth" });
}

const LINKS = [
  { label: "Craft", action: () => document.getElementById("craft")?.scrollIntoView({ behavior: "smooth" }) },
  { label: "Calibre A01", action: () => scrollToStoryProgress(0.58) },
  { label: "Components", action: () => scrollToStoryProgress(0.64) },
  { label: "Specifications", action: () => document.getElementById("specs")?.scrollIntoView({ behavior: "smooth" }) },
];

export function Nav() {
  const { beat, menuOpen, bootDone } = useDiscrete();
  const [scrolled, setScrolled] = useState(false);
  const firstLinkRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* mobile menu: Esc closes, focus management */
  useEffect(() => {
    if (!menuOpen) return;
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDiscrete({ menuOpen: false });
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      menuButtonRef.current?.focus();
    };
  }, [menuOpen]);

  const inStory = store.progress < 1 && !store.reducedMotion;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ease-luxe ${
        scrolled
          ? "border-b border-champagne-line bg-ink/75 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      } ${bootDone ? "" : "-translate-y-full"}`}
      style={{ transitionProperty: "background-color, border-color, transform" }}
    >
      <nav
        className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-5 md:px-10"
        aria-label="Primary"
      >
        <div className="flex items-baseline gap-4">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="font-serif text-lg tracking-[0.34em] text-bone outline-none transition-colors focus-visible:text-champagne"
          >
            AURELIS
          </a>
          {inStory && (
            <span className="hidden text-[9px] uppercase tracking-label text-champagne/80 lg:inline">
              {BEATS[beat].label}
            </span>
          )}
        </div>

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <button
              key={l.label}
              onClick={l.action}
              className="group relative py-1 text-[10px] uppercase tracking-label text-bone-dim transition-colors hover:text-bone focus-visible:text-champagne focus-visible:outline-none"
            >
              {l.label}
              <span className="absolute -bottom-px left-0 h-px w-0 bg-champagne transition-all duration-300 ease-luxe group-hover:w-full" />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setDiscrete({ requestOpen: true })}
            className="hidden border border-champagne-line px-4 py-2 text-[10px] uppercase tracking-label text-bone transition-all duration-300 hover:border-champagne hover:text-champagne focus-visible:border-champagne focus-visible:outline-none sm:block"
          >
            Request access
          </button>
          <button
            ref={menuButtonRef}
            className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setDiscrete({ menuOpen: !menuOpen })}
          >
            <span
              className={`h-px w-5 bg-bone transition-transform duration-300 ${menuOpen ? "translate-y-[3.5px] rotate-45" : ""}`}
            />
            <span
              className={`h-px w-5 bg-bone transition-transform duration-300 ${menuOpen ? "-translate-y-[3px] -rotate-45" : ""}`}
            />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 top-14 z-40 flex flex-col bg-ink/97 px-8 pb-10 pt-8 backdrop-blur-lg md:hidden"
          >
            <p className="text-[9px] uppercase tracking-label text-champagne">
              {BEATS[beat].label}
            </p>
            <div className="mt-8 flex flex-col gap-6">
              {LINKS.map((l, i) => (
                <button
                  key={l.label}
                  ref={i === 0 ? firstLinkRef : undefined}
                  onClick={() => {
                    setDiscrete({ menuOpen: false });
                    l.action();
                  }}
                  className="text-left font-serif text-3xl text-bone transition-colors hover:text-champagne focus-visible:text-champagne focus-visible:outline-none"
                >
                  {l.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setDiscrete({ menuOpen: false, requestOpen: true });
              }}
              className="mt-auto border border-champagne-line px-4 py-3 text-[11px] uppercase tracking-label text-bone"
            >
              Request access
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
