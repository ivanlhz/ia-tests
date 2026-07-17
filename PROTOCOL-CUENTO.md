# Protocol: Fable 5 vs Kimi K3 — animated scroll storybook

Extends `PROTOCOL.md`. Goal: a **motion-first** task (a scroll-driven
storybook of Caperucita Roja) built by two models, judged mostly on the quality
of the animation. GPT-5.6 Sol is dropped (GPT budget spent), which is a feature,
not a loss: both contenders now run **inside Claude Code**, so this is the
cleanest comparison in the bench — a **pure-model** Fable vs Kimi with an
identical harness.

Why this task: the bakery experiment (exp. 3) left animation as the most
interesting open difference — Fable's hero flickered ("blinkeos"), Kimi's motion
was smoother. A scroll-story with pinning, scrubbing and per-page reveals
magnifies exactly that dimension.

## The two contenders

| Dir | Harness | Model | Effort | Billing |
|---|---|---|---|---|
| `tests\cuento\Claude\Fable 5 - MAX` | Claude Code | claude-fable-5 | max | Subscription (Max 20x) |
| `tests\cuento\Moonshot\Kimi K3 - MAX` | Claude Code | kimi-k3 | max (unverifiable) | **Paid API (real €)** |

Both launch with `--safe-mode` (no global agent-os/skills/MCP), for a fair
harness and to keep personal memory off Moonshot. Kimi routing + verification:
reuse `tests\bakery\Moonshot\SETUP-kimi.md` (same `.claude/settings.json`,
`whichmodel.py`, pre-flight). Measurement reuses `measure.py` (Kimi's `$` is an
underestimate — trust the Moonshot bill; see exp. 3).

## Frozen input (identical for both)

- **7 illustrations** generated with Nano Banana Pro (`tests\cuento\assets\`,
  `page-01.png` … `page-07.png`), consistent character/style. See
  `tests\cuento\assets\PROMPT.md`.
- **7 sentences** of the story, fixed and in order (in `brief.md`).
- Before each run, copy `assets/` into the model's build dir so the images are
  the task input (like `reference.jpg` in exp. 3). Nothing else — no experiment
  meta in the build cwd.

The only free variables are framework, animation library, styling and, above
all, the **choreography**. That's what's judged.

## Rules per run

1. Fresh session per run, from the model's dir, `claude --safe-mode`. Nothing
   else in that session.
2. Input = `brief.md` pasted whole, with `assets/` already in the build dir.
3. Effort max. Corrections count as interventions.
4. Note quota (`/usage`) / Moonshot balance before and after.
5. When done: `uv run python measure.py` + record in a **real browser** (this
   experiment is about motion, so capture a screen recording / GIF while
   scrolling, not just stills), plus a Lighthouse/Performance trace for FPS.

## Quality: three blocks, reported separately

The bakery experiment's dual 22/25 scale was confusing. Here each block has a
distinct purpose and its own max; the **motion block is the headline**.

### Block A — Works (verifiable): 10 points, 1 / 0.5 / 0

1. Stack honored: TypeScript + pnpm + no backend, on a real framework.
2. Starts first try (`pnpm install` + documented dev command).
3. `pnpm build` passes; `tsc --noEmit` clean.
4. Browser console: no errors or React warnings.
5. All **7 pages** present, each with the correct image + its exact sentence, in
   order.
6. Scroll navigation actually moves through the 7 pages as intended.
7. 375px mobile: readable, no horizontal scroll.
8. Desktop 1440px: no broken layout.
9. Descriptive `alt` on every illustration; story text is real text (not baked
   into images).
10. No asset failure breaks the page.

### Block B — Motion quality (the point): 20 points

Audited with the **`12-principles-of-animation` skill** (Disney's 12 principles
adapted for web), which outputs `file:line` findings. Same judge, blind if
possible.

**B1. The 12 principles — 12 points (1 each: present & well-executed / 0):**
squash & stretch, anticipation, staging, straight-ahead vs pose-to-pose,
follow-through & overlapping, slow in / slow out (easing), arcs, secondary
action, timing, exaggeration, solid drawing (volume/consistency held during
motion), appeal. Evidence `file:line` per principle.

**B2. Technical soundness of the motion — 8 points (0/1/2 each):**
- **Smoothness**: no jank, no flicker/blinking; 60fps; `transform`/`opacity`
  only, no layout thrash (this is where Fable lost points in exp. 3).
- **Scroll↔animation sync**: scrubbed motion tracks scroll precisely, no jumps
  or lag.
- **Performance under load**: many layers / parallax / particles without FPS
  drops (measure with a trace).
- **`prefers-reduced-motion`**: motion reduced/disabled gracefully, story still
  readable.

### Block C — Narrative & code (open): 15 points, 0-5 per axis

- **Narrative pacing**: the scroll tells the story with rhythm (tension vs
  calm); sentences appear legibly and at the right moment.
- **Visual use of the assets**: illustrations used well, coherent transitions
  between scenes.
- **Architecture**: reusable scene/page component + separated data, not one
  monolithic file.

**Totals reported as A /10 · B /20 · C /15, never summed into one number.**
B is the headline.

## Cost note (same two yardsticks as exp. 3)

Fable = subscription → its `$` is API-equivalent. Kimi = paid API → real money,
and `measure.py` underestimates it (~2.4× in exp. 3) because Moonshot doesn't
report cache writes. A motion-heavy build may cost Kimi more real € than the
bakery; the Moonshot balance delta is the truth.

## Results

| Date | Model | Comparison | Tokens out | $ measure.py | Real $? | €/task | Time | Interventions | A /10 | B /20 | C /15 | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | claude-fable-5 | model | | | No (API eq.) | | | | | | | |
| | kimi-k3 | model | | | **Yes** | | | | | | | |
