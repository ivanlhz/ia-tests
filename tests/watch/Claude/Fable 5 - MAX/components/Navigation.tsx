"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { experience } from "@/lib/experience";
import { beatAt } from "@/lib/beats";
import { scrollToId, scrollToStoryProgress } from "@/lib/scroll";

interface NavItem {
  label: string;
  action: () => void;
  /** navLabels / section labels that mark this item active. */
  match: string[];
}

const NAV_ITEMS: NavItem[] = [
  { label: "Craft", action: () => scrollToId("craftsmanship"), match: ["Craftsmanship"] },
  { label: "Calibre A01", action: () => scrollToStoryProgress(0.55), match: ["Calibre A01", "Regulation"] },
  { label: "Components", action: () => scrollToStoryProgress(0.22), match: ["Exterior", "Indication"] },
  { label: "Specifications", action: () => scrollToId("specifications"), match: ["Specifications"] },
];

function currentLabel(): string {
  const story = document.getElementById("story");
  if (story) {
    const rect = story.getBoundingClientRect();
    if (rect.top <= 1 && rect.bottom >= window.innerHeight) {
      return beatAt(experience.state.progress).navLabel;
    }
  }
  for (const [id, label] of [
    ["specifications", "Specifications"],
    ["craftsmanship", "Craftsmanship"],
    ["limited", "Limited production"],
    ["finale", "Private access"],
  ] as const) {
    const el = document.getElementById(id);
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5) return label;
    }
  }
  return "Introduction";
}

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState("Introduction");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const id = setInterval(() => {
      const label = currentLabel();
      setCurrent((prev) => (prev === label ? prev : label));
    }, 300);
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const requestAccess = () => {
    setMenuOpen(false);
    window.dispatchEvent(new CustomEvent("aurelis:request-access"));
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-[rgba(200,166,106,0.22)] bg-[rgba(8,7,6,0.72)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex h-14 max-w-[90rem] items-center justify-between px-5 md:px-8" aria-label="Primary">
        <a
          href="#story"
          onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
          className="font-serif text-lg tracking-[0.42em] text-[#F4F0E8] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C8A66A]"
        >
          AURELIS
        </a>

        <ul className="hidden items-center gap-9 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = item.match.includes(current);
            return (
              <li key={item.label}>
                <button
                  onClick={item.action}
                  aria-current={active ? "true" : undefined}
                  className={`group relative pb-1 text-[10px] uppercase tracking-[0.3em] transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C8A66A] ${
                    active ? "text-[#F4F0E8]" : "text-[rgba(244,240,232,0.62)] hover:text-[#F4F0E8]"
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-0 -bottom-px h-px bg-[#C8A66A] transition-transform duration-400 ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-4">
          <p className="hidden text-[9px] uppercase tracking-[0.3em] text-[rgba(244,240,232,0.4)] lg:block" aria-live="polite">
            {current}
          </p>
          <button
            onClick={requestAccess}
            className="hidden border border-[rgba(200,166,106,0.22)] px-4 py-2 text-[10px] uppercase tracking-[0.26em] text-[rgba(244,240,232,0.62)] transition-colors duration-300 hover:border-[#C8A66A] hover:text-[#F4F0E8] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C8A66A] md:block"
          >
            Request access
          </button>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 flex-col items-center justify-center gap-[5px] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#C8A66A] md:hidden"
          >
            <span className={`block h-px w-5 bg-[#F4F0E8] transition-transform duration-300 ${menuOpen ? "translate-y-[3px] rotate-45" : ""}`} />
            <span className={`block h-px w-5 bg-[#F4F0E8] transition-transform duration-300 ${menuOpen ? "-translate-y-[3px] -rotate-45" : ""}`} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 top-14 z-40 flex flex-col gap-2 bg-[rgba(8,7,6,0.96)] px-6 pt-10 backdrop-blur-md md:hidden"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.label}
                onClick={() => { setMenuOpen(false); item.action(); }}
                className="border-b border-[rgba(200,166,106,0.22)] py-5 text-left font-serif text-2xl font-light text-[#F4F0E8] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C8A66A]"
              >
                {item.label}
              </button>
            ))}
            <button
              onClick={requestAccess}
              className="mt-8 border border-[#C8A66A] py-4 text-[11px] uppercase tracking-[0.3em] text-[#F4F0E8]"
            >
              Request access
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
