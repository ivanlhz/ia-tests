# AURELIS — Chronographe No. 01

A cinematic, real-time 3D landing page for a fictional Swiss mechanical watch.
The watch is procedurally modeled (no GLB, no video, no image sequences) and
disassembled live in the browser as a pinned scroll story drives the camera,
the exploded view, and instrument-grade annotations.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS 3.4**
- **Three.js + React Three Fiber 9 + Drei 10** — real-time WebGL
- **Framer Motion 12** — DOM overlay transitions
- **@react-three/postprocessing** — depth of field & vignette

## Run

```bash
npm install
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

Type check:

```bash
npm run typecheck  # tsc --noEmit
```

## Structure

```
app/                    layout, page, globals
lib/
  store.ts              mutable frame store (no per-frame React state)
  timeline.ts           beats, camera/pose keys, explosion stages, parts, annotations
  textures.ts           procedural canvas textures (sunburst dial, Geneva stripes, …)
  materials.ts          PBR material set, per-part clones, dimming/highlight registry
  quality.ts            device tiers (DPR / shadows / transmission / DOF)
components/scene/
  WatchCanvas.tsx       Canvas setup, frameloop management, parallax input
  SceneRoot.tsx         rig + lighting + watch + annotation driver + boot
  CameraRig.tsx         scroll-tracked camera + explore-mode OrbitControls
  Watch.tsx             assembly, deterministic scroll pose, living movement
  parts/                case, dial, movement, strap — individually addressable meshes
components/ui/
  Nav, Loader, StoryOverlay, AnnotationsLayer, ExploreUI, Sections, RequestDialog
```

## Notes

- **Determinism**: every transform is a pure function of scroll progress, sampled
  each frame from the section's bounding rect — scrollbar jumps and backward
  scrolling land on identical states.
- **Accessibility**: `prefers-reduced-motion` swaps the pinned story for a calm
  non-pinned version; the canvas has a text fallback; all controls are keyboard
  reachable.
- **No fake buttons**: every CTA performs its action (scroll, download a real
  generated specification file, open a working request form).
