"use client";

/** Smooth-scroll helpers that respect prefers-reduced-motion. */

function behavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: behavior(), block: "start" });
}

/** Scroll to a given progress (0..1) of the pinned story section. */
export function scrollToStoryProgress(p: number) {
  const story = document.getElementById("story");
  if (!story) return;
  const top = story.offsetTop;
  const travel = story.offsetHeight - window.innerHeight;
  window.scrollTo({ top: top + travel * p, behavior: behavior() });
}
