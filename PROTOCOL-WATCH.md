# Protocol: Fable 5 vs Kimi K3, real-time 3D (AURELIS watch)

Extends `PROTOCOL.md`. Goal: a **3D-first** task. Both models get the same
frozen Awwwards-style spec for a luxury watch landing page whose centerpiece is
a **real-time Three.js mechanical watch** that disassembles and reassembles on
scroll. The spec explicitly forbids faking the animation with video, image
sequences, sprite sheets or pre-rendered frames, so the experiment measures the
one thing the previous ones could not: can the model build and choreograph an
actual procedural 3D scene, not just a pretty DOM?

Same pure-model setup as the storybook experiment (`PROTOCOL-CUENTO.md`): both
contenders run **inside Claude Code** with an identical harness, so every
difference in output is the model.

## The two contenders

| Dir | Harness | Model | Effort | Billing |
|---|---|---|---|---|
| `tests\watch\Claude\Fable 5 - MAX` | Claude Code | claude-fable-5 | max | Subscription (Max 20x) |
| `tests\watch\Moonshot\Kimi K3 - MAX` | Claude Code | kimi-k3 | max (unverifiable) | **Paid API (real €)** |

Both launch with `--safe-mode` (no global agent-os/skills/MCP), for a fair
harness and to keep personal memory off Moonshot. Kimi routing + verification:
reuse `tests\bakery\Moonshot\SETUP-kimi.md` (same `.claude/settings.json`,
already placed in the Kimi build dir, `whichmodel.py` pre-flight). Measurement
reuses `measure.py` (Kimi's `$` is an underestimate, trust the Moonshot bill;
see exp. 3).

## Frozen input (identical for both)

- `tests\watch\brief.md`: the full spec, pasted whole and unedited. Unlike the
  bakery and storybook briefs this one is **surgical** (exp. 1 style): it fixes
  stack (Next.js App Router + TypeScript + Tailwind + R3F + Drei), palette,
  typography, seven scroll beats with exact copy and percentages, a minimum
  component list for the watch, performance and accessibility requirements.
- **No visual assets.** No reference image, no GLB. The spec allows a
  procedural placeholder built from separate Three.js meshes; modeling a
  convincing watch from primitives is part of the test.
- The build dir contains nothing else the model could read (the Kimi dir holds
  only `.claude/`).

The free variables are the 3D modeling itself, materials, lighting, camera
choreography, scroll rig and code architecture. That's what's judged.

## Rules per run

1. Fresh session per run, from the model's build dir, `claude --safe-mode`.
   Nothing else in that session.
2. Input = `brief.md` pasted whole.
3. Effort max. Corrections count as interventions.
4. Note quota (`/usage`) / Moonshot balance before and after. For Kimi, run the
   `whichmodel.py` pre-flight to confirm the model actually serving.
5. When done: `uv run python measure.py` + evidence in a **real browser**:
   - full scroll screen recording, forward AND backward, plus one fast scrub
     with the scrollbar (determinism is a spec requirement);
   - a Performance trace of the pinned section for FPS;
   - a 375px mobile pass;
   - console screenshot (the spec bans console errors and hydration warnings).

## Quality: three blocks, reported separately

Same shape as the storybook experiment: block B is the headline.

### Block A: Works (verifiable). 10 points, 1 / 0.5 / 0

1. Stack honored: Next.js App Router + TypeScript + Tailwind + Three.js via
   React Three Fiber + Drei, as specified.
2. Starts first try (install + documented dev command).
3. Production build passes; `tsc --noEmit` clean.
4. Browser console: no errors, no hydration warnings.
5. **Genuinely real-time 3D**: a live WebGL canvas with procedural or GLB
   meshes. Any video, image-sequence, sprite or pre-render fake for the main
   animation = 0, verified in code and DOM.
6. The full story arc happens: assembled → exploded (exterior, dial, movement,
   escapement) → reassembled → final product, driven by scroll.
7. Scroll is robust: forward, backward and direct scrollbar jumps land on
   consistent, deterministic states.
8. 375px mobile: the 3D scroll story survives (spec forbids swapping it for an
   unrelated static layout), text readable, no horizontal scroll.
9. Accessibility floor: `prefers-reduced-motion` alternative, semantic
   headings/content outside the canvas, keyboard access + visible focus,
   canvas fallback content.
10. Post-story sections exist and are finished: specifications grid,
    craftsmanship, limited production, final CTA. No placeholder stubs.

### Block B: 3D quality (the point). 20 points

**B1. The watch as an object, 8 points (0/1/2 each):**
- **Component granularity**: the spec's minimum part list exists as
  individually addressable objects (crystal, bezel, case, crown, pushers,
  dial, markers, four hands, bridges, plate, balance wheel, hairspring,
  escapement, gear train, barrel, rotor, screws, jewels, case back, strap).
  Evidence: scene graph / component code.
- **Reads as a watch**: the procedural model is convincing at the required
  macro distances, not an abstract stack of cylinders.
- **Materials**: PBR that reads as titanium/steel, sapphire with controlled
  transmission, charcoal dial, champagne gold, ruby jewels. Plastic-looking
  metal or blown highlights lose points.
- **Lighting & camera direction**: dark studio setup, warm rim, light guiding
  attention per beat; slow precise camera hitting the seven staged positions
  without clipping through geometry.

**B2. Motion and mechanics, 8 points (0/1/2 each):**
- **Exploded choreography**: parts separate along precise axes into a
  watchmaker's assembly diagram, never a random scatter; reassembly is exact,
  no elastic/bouncy easing.
- **Living movement**: second hand ticks, balance wheel oscillates
  continuously through every beat, gears rotate at believable relative
  speeds.
- **Scroll↔3D sync**: scrubbed timeline tracks scroll precisely both
  directions, no jumps, no fighting between pointer interaction and camera.
- **Smoothness**: no jank or flicker, stable FPS in the trace, no per-frame
  React state updates (refs, as the spec demands).

**B3. Instrument-grade UI over the 3D, 4 points (0/1/2 each):**
- **Annotations**: thin-line labels whose screen position is computed from
  real 3D coordinates, hidden when occluded/off-screen.
- **Interaction**: hover/select of components with info panel, explore mode
  with drag-to-orbit after the story, clear return to guided mode.

### Block C: Editorial craft and code (open). 15 points, 0-5 per axis

- **Luxury art direction**: does it feel like the dark showroom the spec asks
  for (palette respected, serif/sans pairing, restrained gold, editorial
  copy placement per beat) instead of a generic tech demo?
- **Narrative pacing**: the seven beats read at the right moment, text never
  overlaps the watch, lighting/camera changes tell the construction story.
- **Architecture**: components/data separated, animation timeline centralized
  and deterministic, materials/geometries reused, performance practices from
  the spec actually applied (lazy load, DPR caps, adaptive quality, pause on
  hidden tab).

Total: 45. Report the three blocks separately; B is the headline number.

## Measurement

Identical to previous experiments: quota delta for Fable (Max 20x),
Moonshot balance delta for Kimi (real €), `measure.py` for API-equivalent $,
wall-clock time and interventions logged per run. Same caveats as exp. 3 on
comparing subscription € vs API €.
