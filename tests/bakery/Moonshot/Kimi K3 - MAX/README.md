# Miga · Obrador Creativo

Landing page for a Spanish artisan bakery selling creative cakes and cookies.
Static site: no backend, all content hardcoded in `src/data/site.ts`.

## Stack

- **Astro 5** (static output) + **TypeScript** (strict)
- **Tailwind CSS v4** via `@tailwindcss/vite`
- **GSAP + ScrollTrigger** for scroll-linked motion and entrances (bundled from npm, no CDN)
- `@astrojs/sitemap` for SEO

## Run it

```bash
pnpm install
pnpm dev
```

Dev server: <http://localhost:4321>

Other commands:

```bash
pnpm build     # static build to dist/
pnpm preview   # serve the production build
pnpm check     # astro type-check
```

## What's inside

| Piece | Where |
|---|---|
| All copy, products, prices, testimonials, contact | `src/data/site.ts` |
| SEO (meta, OpenGraph, JSON-LD Bakery schema, fonts) | `src/layouts/Layout.astro` |
| Sections (nav → hero → value strip → catalog → ingredients → testimonials → closing) | `src/components/*.astro` |
| Animation (hero timeline, scroll reveals, parallax floats) | inline `<script>` in `src/pages/index.astro` |
| `robots.txt` | `public/robots.txt` |

## Notes

- **Images**: Unsplash CDN URLs with an `ImageWithFallback` component — if an image
  fails to load it removes itself and a gradient + pastry glyph shows instead;
  the layout never breaks.
- **Motion**: every animation is skipped under `prefers-reduced-motion`.
- **Buying**: with no backend, "Encargar" buttons open a pre-filled email
  (`mailto:`) with the chosen product.
