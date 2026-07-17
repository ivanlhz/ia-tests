# Miga Mía landing page design

## Direction

Miga Mía is a Madrid-based artisan bakery for expressive celebration cakes and decorated cookies. The visual system borrows the reference's warmth, generous pacing, and product-first photography without copying its brand, drip motif, layout, or catalog.

The chosen direction is a quiet premium, tactile light theme with an editorial serif and a precise sans serif. Buttercream is the base; raspberry drives actions; guava brings warmth; pistachio gives the ingredients story a tonal break; dark cocoa carries all primary text.

## Layout and components

The desktop hero is an asymmetric split with a short two-line headline and one dominant cake portrait. The four signature devices are layered image crops, a ruled gapless product grid, an off-grid ingredient composition, and a split testimonial wall. Sections alternate between open cream space, pistachio, guava, and raspberry to create a varied but coherent rhythm.

On mobile, the navigation becomes a disclosed menu, the hero stacks copy before imagery, the product grid becomes a horizontal snap gallery, the ingredient callouts become a readable list, and testimonial rows retain their editorial dividers.

## Motion and resilience

GSAP and ScrollTrigger provide staggered entrances, image parallax, a scrubbed sticky ingredients narrative, line drawing, and section-specific reveals. CSS handles hover zoom, underline movement, button arrows, and focus states. Motion is removed for `prefers-reduced-motion` users, and the content is visible without JavaScript.

Remote food photography uses fixed Unsplash image URLs. Every image has useful alternative text and a local SVG fallback, so a failed request never collapses the layout. The static page includes canonical and social metadata, Bakery JSON-LD, a sitemap, robots directives, semantic landmarks, a skip link, keyboard-safe navigation, and visible focus styles.
