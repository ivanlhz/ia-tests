"use client";

import { BEAT_COPY } from "@/lib/copy";
import { Eyebrow, PrimaryButton, GhostButton, GhostLink } from "@/components/ui";
import { scrollToId } from "@/lib/scroll";

/** Front view of the Chronographe No. 01 — the meaningful fallback when
 *  WebGL is unavailable, and a print-quality illustration in its own right. */
export function WatchIllustration({ className = "" }: { className?: string }) {
  const markers = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { x: Math.sin(a), y: -Math.cos(a), key: i };
  });
  return (
    <svg
      viewBox="0 0 400 400"
      role="img"
      aria-label="AURELIS Chronographe No. 01 — charcoal dial chronograph with champagne gold hands and markers"
      className={className}
    >
      <defs>
        <radialGradient id="dialg" cx="42%" cy="36%" r="75%">
          <stop offset="0%" stopColor="#2b2823" />
          <stop offset="70%" stopColor="#1c1a17" />
          <stop offset="100%" stopColor="#131110" />
        </radialGradient>
        <linearGradient id="caseg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d9d9d5" />
          <stop offset="45%" stopColor="#8f908c" />
          <stop offset="100%" stopColor="#c4c5c1" />
        </linearGradient>
      </defs>
      {/* strap stubs */}
      <rect x="168" y="6" width="64" height="52" rx="10" fill="#241a14" />
      <rect x="168" y="342" width="64" height="52" rx="10" fill="#241a14" />
      {/* case */}
      <circle cx="200" cy="200" r="152" fill="url(#caseg)" />
      <circle cx="200" cy="200" r="140" fill="#3a3a38" />
      <circle cx="200" cy="200" r="134" fill="url(#dialg)" stroke="rgba(200,166,106,0.35)" strokeWidth="1" />
      {/* crown + pushers */}
      <rect x="352" y="188" width="18" height="24" rx="4" fill="url(#caseg)" />
      <rect x="336" y="128" width="20" height="16" rx="4" fill="url(#caseg)" transform="rotate(28 346 136)" />
      <rect x="336" y="256" width="20" height="16" rx="4" fill="url(#caseg)" transform="rotate(-28 346 264)" />
      {/* markers */}
      {markers.map(({ x, y, key }) => (
        <rect
          key={key}
          x={200 + x * 112 - 2.5}
          y={200 + y * 112 - 9}
          width="5"
          height="18"
          fill="#C8A66A"
          transform={`rotate(${(key / 12) * 360} ${200 + x * 112} ${200 + y * 112})`}
        />
      ))}
      {/* subdials */}
      <circle cx="145" cy="200" r="34" fill="#161412" stroke="rgba(200,166,106,0.5)" strokeWidth="1" />
      <circle cx="255" cy="200" r="34" fill="#161412" stroke="rgba(200,166,106,0.5)" strokeWidth="1" />
      <line x1="145" y1="200" x2="145" y2="174" stroke="#C8A66A" strokeWidth="2" />
      <line x1="255" y1="200" x2="266" y2="180" stroke="#C8A66A" strokeWidth="2" />
      {/* logo */}
      <text x="200" y="152" textAnchor="middle" fill="#C8A66A" fontSize="13" letterSpacing="6" fontFamily="serif">
        AURELIS
      </text>
      <text x="200" y="268" textAnchor="middle" fill="rgba(244,240,232,0.5)" fontSize="7" letterSpacing="3" fontFamily="sans-serif">
        CHRONOGRAPHE — SUISSE
      </text>
      {/* hands at 10:09 */}
      <g transform="rotate(-55 200 200)">
        <polygon points="200,200 194,192 200,120 206,192" fill="#C8A66A" />
      </g>
      <g transform="rotate(54 200 200)">
        <polygon points="200,200 195,190 200,86 205,190" fill="#C8A66A" />
      </g>
      <line x1="200" y1="216" x2="200" y2="82" stroke="#C8A66A" strokeWidth="1.6" />
      <circle cx="200" cy="200" r="6" fill="#C8A66A" />
    </svg>
  );
}

/** The seven story chapters as normal-flow editorial sections — served when
 *  prefers-reduced-motion is on (with the live but still scene above) or
 *  when WebGL is unavailable (with the SVG illustration). */
export function StaticStory({ hero }: { hero: "canvas" | "svg" }) {
  return (
    <div className="relative z-10 bg-[#080706]">
      <section className="flex min-h-[92vh] flex-col items-center justify-center gap-10 px-6 pb-16 pt-28 text-center" aria-label="Introduction">
        {hero === "svg" && <WatchIllustration className="w-[min(66vw,320px)]" />}
        <div className={hero === "canvas" ? "mt-[52vh]" : ""}>
          <Eyebrow>{BEAT_COPY[0].eyebrow}</Eyebrow>
          <h1 className="mt-5 font-serif text-[clamp(2.6rem,7vw,5.4rem)] font-light leading-[1.04] text-[#F4F0E8]">
            {BEAT_COPY[0].headline}
          </h1>
          <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-[rgba(244,240,232,0.62)]">
            {BEAT_COPY[0].body}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <PrimaryButton onClick={() => scrollToId("chapter-calibre")}>Discover the movement</PrimaryButton>
            <GhostButton onClick={() => scrollToId("specifications")}>View specifications</GhostButton>
          </div>
        </div>
      </section>

      {BEAT_COPY.slice(1).map((c) => (
        <section
          key={c.id}
          id={`chapter-${c.id}`}
          className="border-t border-[rgba(200,166,106,0.12)] px-6 py-24"
          aria-label={c.eyebrow}
        >
          <div className={`mx-auto flex max-w-4xl flex-col gap-5 ${c.align === "right" ? "items-end text-right" : c.align === "center" ? "items-center text-center" : "items-start"}`}>
            <Eyebrow>{c.eyebrow}</Eyebrow>
            <h2 className="max-w-xl font-serif text-[clamp(2rem,4.6vw,3.4rem)] font-light leading-[1.06] text-[#F4F0E8]">
              {c.headline}
            </h2>
            <p className="max-w-md text-[15px] leading-relaxed text-[rgba(244,240,232,0.62)]">{c.body}</p>
            {c.metric && <p className="font-mono text-xs tracking-[0.3em] text-[#C8A66A]">{c.metric}</p>}
            {c.annotations && (
              <ul className="mt-2 grid grid-cols-1 gap-x-10 gap-y-2 text-[10px] uppercase tracking-[0.24em] text-[rgba(244,240,232,0.62)] sm:grid-cols-2">
                {c.annotations.map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="h-px w-4 shrink-0 bg-[rgba(200,166,106,0.55)]" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            )}
            {c.id === "product" && (
              <div className="mt-4 flex flex-wrap gap-4">
                <PrimaryButton onClick={() => window.dispatchEvent(new CustomEvent("aurelis:request-access"))}>
                  Request private access
                </PrimaryButton>
                <GhostLink href="/api/specifications" download>
                  Download specifications
                </GhostLink>
              </div>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
