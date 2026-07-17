# Brief: scroll-driven storybook — "Caperucita Roja"

Build a scroll-driven, animated storybook of Little Red Riding Hood
("Caperucita Roja") for the web. The reader scrolls through the story one page
at a time, like slices, and a sentence appears to be read on each page. **Motion
is the whole point of this project: the more purposeful special effects and
scroll-linked movement, the better.**

## Fixed input (use it exactly, do not change it)

The story has **7 pages**. Each page pairs one illustration with one sentence,
in this order. The illustrations are in `assets/` (`page-01.png` … `page-07.png`).
Use each image with its matching sentence, in order:

1. Había una vez una niña a la que todos llamaban Caperucita Roja, por la capa que le tejió su abuela.
2. Una mañana, su madre le pidió que llevara un cesto de pan y miel a la abuela, enferma al otro lado del bosque.
3. «No te apartes del camino», le advirtió. Y Caperucita se adentró entre los árboles.
4. Tras un tronco, un lobo de ojos amarillos la vio pasar y le preguntó, con voz dulce, adónde iba.
5. Mientras ella se entretenía cogiendo flores, el lobo corrió hasta la casa de la abuela y se metió en su cama.
6. —Abuela, ¡qué ojos tan grandes tienes! —Son para verte mejor —respondió el lobo, relamiéndose.
7. Justo entonces entró el leñador y, de un golpe, salvó a Caperucita y a su abuela. Y colorín, colorado.

## The job

- **Scroll narrative**: each page is a full-viewport scene. Scrolling advances
  through the 7 pages like slides/slices. The sentence appears (animated) so it
  can be read before moving on.
- **Motion, motion, motion**: scroll-linked animation (pinning, scrubbing,
  parallax), staggered entrances, character/scene movement, transitions between
  pages. Push it. This is what's being judged.
- **But it has to stay smooth**: no jank, no flicker/blinking. Animate with
  `transform`/`opacity`, hit 60fps, and respect `prefers-reduced-motion` (offer
  a calm, readable fallback).
- **Responsive**: works on mobile and desktop.
- **Accessibility**: the story must be readable; images need descriptive `alt`.
- If an asset fails to load, the page must not break.

## Stack — your call

Pick the tools you'd actually reach for; the choice is scored.

- **Framework and animation library**: your choice (Astro, Next, a Vite SPA;
  GSAP, CSS, Framer Motion, WebGL/Three.js, whatever fits a motion piece best).
- **Styling**: your choice.

Fixed, non-negotiable:

- **TypeScript**
- **pnpm** as the package manager
- **No backend**: everything static, assets from `assets/`

## Delivery

The working repo. It has to start with `pnpm install` and the documented dev
command, with nothing to fix by hand. Nothing else.
