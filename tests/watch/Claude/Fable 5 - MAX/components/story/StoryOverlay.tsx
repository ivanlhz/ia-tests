"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { BEAT_COPY, type BeatCopy } from "@/lib/copy";
import { BEATS } from "@/lib/beats";
import { Eyebrow, PrimaryButton, GhostButton, GhostLink } from "@/components/ui";
import { scrollToStoryProgress, scrollToId } from "@/lib/scroll";

/**
 * The seven copy blocks of the pinned story. Each fades/translates inside
 * its beat window via MotionValues — style updates only, no re-renders.
 * Copy placement keeps clear of the watch: side beats use a 5/12 column,
 * centered beats keep the watch above or behind soft-scrimmed text.
 */

/** Fade windows per beat. Values are mapped with plain function transforms
 *  (not keyframe arrays) so framer-motion never promotes them to WAAPI
 *  scroll timelines — the overlays stay deterministic and JS-driven. */
function windowFor(id: string): [number, number, number, number] {
  const b = BEATS.find((x) => x.id === id)!;
  if (id === "intro") return [0, 0, b.end - 0.045, b.end]; // visible at rest
  if (id === "product") return [b.start, b.start + 0.02, 0.995, 1];
  return [b.start + 0.01, b.start + 0.045, b.end - 0.035, b.end];
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function BeatBlock({
  copy,
  progress,
  children,
}: {
  copy: BeatCopy;
  progress: MotionValue<number>;
  children?: React.ReactNode;
}) {
  const [a, b, c, d] = windowFor(copy.id);
  const stays = copy.id === "product"; // final beat never fades out
  const fade = (v: number) => {
    if (v < b) return b === a ? 1 : clamp01((v - a) / (b - a));
    if (v > c) return stays ? 1 : 1 - clamp01((v - c) / (d - c));
    return 1;
  };
  const opacity = useTransform(progress, fade);
  const y = useTransform(progress, (v) => {
    if (v < b && b > a) return (1 - clamp01((v - a) / (b - a))) * 28;
    if (v > c && !stays) return clamp01((v - c) / (d - c)) * -28;
    return 0;
  });
  const display = useTransform(opacity, (v) => (v <= 0.001 ? "none" : "flex"));

  const isHero = copy.id === "intro" || copy.id === "product";
  const align =
    copy.align === "left"
      ? "items-start text-left justify-center md:pl-[7vw]"
      : copy.align === "right"
        ? "items-end text-right justify-center md:pr-[7vw]"
        : "items-center text-center justify-end pb-[16vh] md:pb-[12vh]";

  return (
    <motion.div
      style={{ opacity, y, display }}
      className={`absolute inset-0 flex flex-col px-6 ${align}`}
      aria-hidden={false}
    >
      {/* Soft grounding scrim keeps centered copy legible over the case */}
      {copy.align === "center" && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[52vh] bg-gradient-to-t from-[rgba(5,4,3,0.78)] via-[rgba(5,4,3,0.38)] to-transparent"
        />
      )}
      <div className={`pointer-events-none relative flex max-w-[34rem] flex-col gap-5 ${copy.align === "center" ? "items-center" : copy.align === "right" ? "items-end" : "items-start"}`}>
        <Eyebrow>{copy.eyebrow}</Eyebrow>
        <h2
          className={`font-serif font-light leading-[1.04] text-[#F4F0E8] ${
            isHero
              ? "text-[clamp(2.6rem,7vw,5.4rem)]"
              : "text-[clamp(2rem,4.6vw,3.6rem)]"
          }`}
        >
          {copy.headline}
        </h2>
        <p className="max-w-[26rem] text-[15px] leading-relaxed text-[rgba(244,240,232,0.62)]">
          {copy.body}
        </p>
        {copy.metric && (
          <p className="font-mono text-xs tracking-[0.3em] text-[#C8A66A]">{copy.metric}</p>
        )}
        {copy.annotations && copy.id !== "product" && (
          <ul
            className={`mt-2 grid gap-x-10 gap-y-2 text-[10px] uppercase tracking-[0.24em] text-[rgba(244,240,232,0.62)] ${
              copy.align === "center" ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2"
            }`}
          >
            {copy.annotations.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span className="h-px w-4 shrink-0 bg-[rgba(200,166,106,0.55)]" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        )}
        {children}
      </div>
    </motion.div>
  );
}

export function StoryOverlay({ progress }: { progress: MotionValue<number> }) {
  const scrollHintOpacity = useTransform(progress, (v) => clamp01(1 - v / 0.04));

  return (
    <div className="absolute inset-0" aria-label="Product story">
      {BEAT_COPY.map((copy) => (
        <BeatBlock key={copy.id} copy={copy} progress={progress}>
          {copy.id === "intro" && (
            <div className="pointer-events-auto mt-4 flex flex-wrap justify-center gap-4">
              <PrimaryButton onClick={() => scrollToStoryProgress(0.55)}>
                Discover the movement
              </PrimaryButton>
              <GhostButton onClick={() => scrollToId("specifications")}>
                View specifications
              </GhostButton>
            </div>
          )}
          {copy.id === "product" && (
            <>
              <div className="pointer-events-auto mt-4 flex flex-wrap justify-center gap-4">
                <PrimaryButton
                  onClick={() => window.dispatchEvent(new CustomEvent("aurelis:request-access"))}
                >
                  Request private access
                </PrimaryButton>
                <GhostLink href="/api/specifications" download>
                  Download specifications
                </GhostLink>
              </div>
              <ul className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 text-[10px] uppercase tracking-[0.24em] text-[rgba(244,240,232,0.62)]">
                {BEAT_COPY[6].annotations!.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </>
          )}
        </BeatBlock>
      ))}

      {/* Scroll indicator */}
      <motion.div
        style={{ opacity: scrollHintOpacity }}
        className="absolute bottom-4 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2"
        aria-hidden="true"
      >
        <span className="text-[9px] uppercase tracking-[0.4em] text-[rgba(244,240,232,0.4)]">Scroll</span>
        <span className="relative block h-10 w-px overflow-hidden bg-[rgba(200,166,106,0.22)]">
          <span className="absolute left-0 top-0 h-4 w-px animate-[scrollhint_2.2s_ease-in-out_infinite] bg-[#C8A66A]" />
        </span>
      </motion.div>
    </div>
  );
}
