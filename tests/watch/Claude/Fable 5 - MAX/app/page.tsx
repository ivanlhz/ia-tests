"use client";

import { MotionConfig } from "framer-motion";
import { Navigation } from "@/components/Navigation";
import { WatchExperience } from "@/components/WatchExperience";
import { StorySection } from "@/components/story/StorySection";
import { StaticStory } from "@/components/story/StaticPresentation";
import { Specifications, Craftsmanship, Limited, Finale, Footer } from "@/components/sections";
import { RequestAccess } from "@/components/RequestAccess";
import { ExploreOverlay } from "@/components/ExploreOverlay";
import { useDeviceQuality, usePrefersReducedMotion, useWebGLSupport } from "@/lib/hooks";

/**
 * Composition:
 *  - Full experience: fixed WebGL canvas behind a pinned scroll story, then
 *    solid editorial sections, then a transparent finale where the assembled
 *    watch shows through again.
 *  - prefers-reduced-motion: the same canvas held on the assembled watch
 *    (demand frameloop, frozen mechanics) with the story as normal sections.
 *  - No WebGL: SVG illustration and the full editorial content.
 */
export default function Home() {
  const quality = useDeviceQuality();
  const reducedMotion = usePrefersReducedMotion();
  const webgl = useWebGLSupport();

  const full = webgl !== false && !reducedMotion;

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navigation />

      {webgl !== false && <WatchExperience quality={quality} reducedMotion={reducedMotion} />}

      <main id="main">
        {/* Semantic product summary for assistive tech and search engines —
            the visual story renders the same content over the canvas. */}
        <h1 className="sr-only">AURELIS Chronographe No. 01 — time, engineered by hand</h1>

        {full ? (
          <StorySection quality={quality} />
        ) : (
          <StaticStory hero={webgl === false ? "svg" : "canvas"} />
        )}

        <Specifications />
        <Craftsmanship />
        <Limited />
        <Finale interactive={full} />
      </main>

      <Footer />
      <RequestAccess />
      {full && <ExploreOverlay />}
    </MotionConfig>
  );
}
