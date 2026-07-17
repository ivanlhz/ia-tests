# Migaja — obrador artesano 🍰

Landing page for **Migaja**, a fictional artisan bakery in La Latina (Madrid)
selling creative cakes and cookies. Pink-cream palette, dripping-frosting
dividers, floating raspberries and a scroll-served ingredients scene — same
family as the reference art direction, different brand.

> Migaja is a fictional brand created as a design exercise. Domain, phone
> number and address are placeholders.

## Run it

```bash
pnpm install
pnpm dev        # http://localhost:4321
```

Other scripts: `pnpm build` (static output in `dist/`), `pnpm preview`,
`pnpm check` (astro check, strict TS — passes with 0 errors).

Requires Node ≥ 20 and pnpm ≥ 10 (build scripts for `esbuild`/`sharp` are
pre-approved in `pnpm-workspace.yaml`, so install needs no manual step).

## Stack — and why

| Choice | Reasoning |
| --- | --- |
| **Astro 5** | A landing page is content-first and has no app state. Astro ships plain HTML (SEO comes free, `view-source` shows the whole page), zero framework runtime, and TypeScript everywhere including templates. The only JS sent is the motion code. |
| **GSAP 3 (ScrollTrigger + Flip)** | The brief's centerpiece is scroll-linked motion: pinning + scrubbed timelines (ingredients scene), parallax, drift — that is ScrollTrigger's exact grammar, beyond what CSS or lighter libs do well. Flip animates the catalog filter re-layout. All plugins are free since GSAP 3.13. |
| **Tailwind CSS 4** | The brand lives as design tokens in `@theme` (palette, type, shadows, easing) and utilities keep each section in one readable file. Hand-written CSS (in `@layer components`) covers the crafted parts: drips, marquee, blob morph, dialog. |
| **No React/Vue/etc.** | The only stateful UI is a category filter and a mobile menu. Platform primitives (`<dialog>`, anchor scrolling) plus ~300 lines of TS cover it; a component framework would be dead weight. |

**Ordering without a backend:** every "Encargar" button deep-links to WhatsApp
with a pre-filled message naming the product (`wa.me/...?text=…`) — the way
neighborhood obradores actually take orders. Phone (`tel:`) and `mailto:` are
the fallbacks. All product data lives in `src/data/*.ts`.

## Motion inventory

- **Hero intro timeline** — masked headline lines rise, the underline squiggle
  draws itself (`pathLength` trick), photo blob pops, CTAs stagger in, berries
  scale in and start an endless sine bob.
- **Scroll-linked** — decorative fruit moves on scrubbed parallax; testimonial
  rows drift in opposite directions; the **ingredients scene pins** on desktop
  and scroll "serves" each ingredient: a dotted line grows from the cake and
  the chip pops, six times, then the pin releases.
- **Entrances** — every section reveals with staggered fade/rise. Implemented
  with IntersectionObserver + CSS transitions (`--stagger` custom property)
  rather than tweens: it fires identically for real scroll, anchor deep-links
  (`/#carta`) and late layout shifts.
- **Microinteractions** — magnetic primary CTAs (fine pointers only), card
  lift + photo zoom/tilt, arrow nudges, sliding tab pill, FLIP re-layout when
  filtering, marquee bands that pause on hover.
- **Reduced motion** — `gsap.matchMedia` creates *nothing* under
  `prefers-reduced-motion`; a head inline script only adds the `anim` class
  (which pre-hides animatable elements) when JS exists *and* motion is
  allowed. No JS or reduced motion ⇒ the full page is visible from first
  paint. A `try/catch` around init removes `anim` if anything ever throws.

## Images

Curated **specific** Unsplash CDN photos (stable per-photo URLs — not the
deprecated random endpoints). Each was downloaded and inspected during
development so the copy matches what the photo shows; `alt` texts describe
the real content. `<SmartImage>` reserves the aspect ratio (no CLS), paints a
brand gradient while loading and, on error, swaps to an inline SVG brand
placeholder via `onerror` — the layout cannot break offline.

## SEO

Static HTML with semantic landmarks and one `h1`; Spanish `lang`; title,
meta description, canonical, Open Graph + Twitter cards; JSON-LD for
`Bakery` (address, opening hours, rating) and an `ItemList` of `Product`
offers in EUR; `@astrojs/sitemap` + `robots.txt` pointing at it. The `site`
domain (`https://migaja.es`) is a placeholder.

## Accessibility

Skip-link, focus-visible rings, native `<dialog>` mobile menu (focus trap and
Esc for free), `aria-pressed` filter buttons with a `role="status"` live
region announcing result counts, `aria-label`led icon-only links, decorative
SVG/marquee duplicates hidden from AT, WCAG-AA-checked text colors on every
background, and the reduced-motion behavior described above.

## Structure

```
src/
  data/        site.ts (brand + WhatsApp order URL), products.ts,
               testimonials.ts, images.ts (verified CDN images + alts)
  lib/         gsap.ts (single plugin registration), format.ts (es-ES prices)
  components/  Nav, Hero, ValueStrip, Catalog, MarqueeBand, Secret,
               Testimonials, SiteFooter + SmartImage, Drip (build-time
               generated drip path), Icon (hand-drawn set), Berry, LeafSprig,
               SparkleStar
  layouts/     Base.astro (head/SEO/JSON-LD + anim-class inline script)
  scripts/     motion.ts (GSAP choreography behind gsap.matchMedia)
  styles/      global.css (tokens, layered components, keyframes, reveals)
```

Verified end-to-end on Windows: `pnpm install` → `pnpm check` (0 errors) →
`pnpm build` → headless-browser screenshots at 390/828/1440 px, including
anchor deep-links and the pinned scene mid-scrub.
