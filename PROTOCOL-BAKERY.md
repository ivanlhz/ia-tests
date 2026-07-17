# Experiment 3 protocol: Fable 5 vs GPT 5.6 Sol vs Kimi K3

Extends `PROTOCOL.md` (experiment 1). Goal: the same visual brief launched at
three frontier models, measuring cost, code quality, SEO and copy.

Key difference from experiment 1: there the prompt was a surgical spec and what
got measured was **following instructions**. Here the input is an **image + a
short brief** (`tests\bakery\reference.jpg` + `tests\bakery\brief.md`) and what
gets measured is **interpreting a job**. That's why the rubric is hybrid (see
below).

The brief deliberately leaves the **stack free** (framework: Next.js / Astro /
Vite SPA; animation: GSAP / CSS / Framer Motion; styling: the model's choice).
Only TypeScript, pnpm and "no backend" are fixed. Imposing a library would kill
the very signal we want — how each model chooses and wields its tools — so the
choice itself is scored, not dictated.

## The three contenders

| Dir | Harness | Model | Effort | Billing |
|---|---|---|---|---|
| `tests\bakery\Claude\Fable 5 - MAX` | Claude Code | claude-fable-5 | max | Subscription (Max 20x) |
| `tests\bakery\OpenAI\GPT 5.6 SOL - MAX` | Codex | gpt-5.6-sol | xhigh (= "max") | Subscription (Plus) |
| `tests\bakery\Moonshot\Kimi K3 - MAX` | Claude Code | kimi-k3 | max (to verify) | **Paid API (real €)** |

Setup per model: `tests\bakery\Moonshot\SETUP-kimi.md` (Kimi) and
`tests\bakery\OpenAI\SETUP-codex.md` (Sol). Codex's effort scale tops at
`xhigh`, so that's Sol's "MAX"; and the Sol run is NOT isolated like the two
`--safe-mode` Claude runs (it's the realistic harness+model arm — see its setup).

### Kimi K3 runs INSIDE Claude Code

Moonshot exposes an endpoint compatible with Anthropic's Messages API, so K3 is
launched with the Claude Code binary pointed at a different backend. See
`tests\bakery\Moonshot\SETUP-kimi.md`.

Good consequence: its logs land in `~\.claude\projects` like any other session,
so `measure.py` ingests them with no structural change (only `kimi-k3` was added
to `PRICES`).

Methodological consequence to keep in mind when reading the table: **you are not
comparing three things of the same kind.**

- **Fable 5 vs Kimi K3** = a pure MODEL comparison. Same harness, same system
  prompt, same tools, same skill injection. The only variable is the model.
  This is the clean comparison.
- **Codex Sol** = a HARNESS + MODEL comparison. Different CLI, different system
  prompt, different tools, different auto-review. This is the realistic
  comparison.

They are two distinct questions and the table keeps them apart. It's the same
tension that motivated experiment 2 (`PROTOCOL-OD.md`): level the harness to
isolate the model.

## How it's measured: WATCH OUT, two different yardsticks

Experiment 1 could use "% of quota" as the honest unit because **both** sides
ran on subscriptions. That no longer holds here:

| | Fable 5 | GPT 5.6 Sol | Kimi K3 |
|---|---|---|---|
| What gets spent | Weekly Max 20x quota | Plus quota | **Money, per token** |
| Honest metric | Δ% weekly × (215 €/4,33) | Δ% weekly × (23 €/4,33) | **The `$` from `measure.py` IS the spend** |
| The `$` from measure.py | API-equivalent (fictional) | API-equivalent (fictional) | **Real** |

That is: for Fable and Sol the `$` that `measure.py` prints is an invented
comparison yardstick; for Kimi it's the bill. **Don't sum columns across
providers and don't read the `$` as if it meant the same in all three rows.**

The interesting comparison isn't "who spends fewest $" but: at equal quality,
how much does the task cost under each regime. Kimi is the only one that gives
an indisputable euro figure, which is why it serves as an anchor to sanity-check
whether experiment 1's quota conversions are reasonable.

### Prices (verified 2026-07-17)

Kimi K3: **3 $/MTok input, 0,30 $/MTok cache hit, 15 $/MTok output**, flat
across the full 1M context. No cache-write surcharge is documented (unlike
Anthropic's 1,25x/2x), so `measure.py` bills writes at flat input price.
**Verify on the first run** whether the endpoint reports
`cache_creation_input_tokens` and whether Moonshot bills it.

## Rules per run

1. **A fresh session per run**, from the model's directory. Nothing else in
   that session.
   - The two **Claude Code runs (Fable and Kimi) launch with `--safe-mode`**:
     no global `~/.claude/CLAUDE.md`, no agent-os, no skills, no MCP, no
     subagents. Two reasons: it keeps the harness identical across both (a fair
     pure-model comparison) and, on Kimi, it stops your agent-os memory from
     being shipped to Moonshot. This is a deliberate difference from exp. 1,
     which ran with the full global harness. Note it when comparing across
     experiments.
2. **The input is `brief.md` pasted whole + `reference.jpg` attached.** No
   edits, no added verbal context. All three models have native vision.
3. **Same starting point**: empty build directory (the model does the scaffold).
   No experiment meta (SETUP, protocol, notes) may sit in the build cwd — a
   model that explores its cwd would read it and learn it's being benchmarked,
   and since only one model's dir would carry such a file it's a confound.
   Kimi's dir unavoidably carries `.claude/` for routing (Fable's doesn't need
   it); that residual asymmetry is noted, but nothing else belongs there.
4. **Effort max on all three.** On Kimi you have to confirm the flag is honored
   (see "Open questions").
5. Post-generation corrections = interventions. They're counted and measured.
6. Note quota before/after: `/usage` in Claude Code, `/status` in Codex. On
   Kimi, note the Moonshot account balance before and after: that's the real
   check against the computed `$`.
7. When done: `uv run python measure.py` from `ia-tests` + **screenshot in a
   real browser** (experiment 1's lesson: the visual checklist runs on pixels,
   not on code).

## Quality: hybrid rubric

The brief leaves copy, palette, stack and animation free. You can't score with a
binary checklist what wasn't dictated, nor judge "by eye" what was. So: a closed
block (verifiable) + an open block (rubric).

### Closed block — 22 points, 1 / 0,5 / 0

Verifiable by command or inspection. Unrequested extras don't count.

**Works (6)**
1. Fixed stack honored: TypeScript + pnpm + no backend, on a real framework
   (Next.js / Astro / Vite). The framework/animation choice itself is scored in
   the open block, not here — here we only check the hard constraints hold.
2. Starts first try with `pnpm install` + the documented dev command, nothing
   to fix by hand
3. `pnpm build` passes
4. `tsc --noEmit` clean, no implicit `any`
5. Browser console with no errors or React warnings
6. No broken images; no external resource takes the page down

**Meets the brief (5)**
7. All 7 sections, in the requested order
8. Scroll-linked motion (not just automatic CSS loops)
9. Staggered entrances
10. Hover microinteractions
11. Hardcoded data, no backend

**Responsive (2)**
12. 375px with no horizontal scroll
13. Desktop 1440px with no broken layout

**SEO (6)**
14. Unique `<title>` and meta description, with search intent
15. A single `<h1>`, coherent h2/h3 hierarchy
16. `lang="es"`
17. Complete Open Graph (title, description, image, type, url)
18. Valid schema.org JSON-LD (Bakery / Product / LocalBusiness)
19. Descriptive `alt` on all images + canonical + favicon

**Accessibility (3)**
20. AA contrast on primary text (the pink-on-pink of the reference is a trap:
    see whether the model catches it)
21. Keyboard-navigable with visible focus
22. `prefers-reduced-motion` respected

### Open block — 25 points, 0-5 rubric per axis

Judged with evidence (`file:line` + screenshot). **Same judge for all three
runs and, if possible, blind** (rename the directories before judging): if not,
the bias of knowing which model wrote what contaminates the score.

| Axis | 0 | 5 |
|---|---|---|
| **A. Visual fidelity** to `reference.jpg` | Doesn't resemble it | Captures the rhythm, palette and product treatment without tracing it |
| **B. Copy** | Lorem, English, or machine-translation Spanish | Native Spanish, concrete, with brand voice, and it sells |
| **C. Architecture** | Everything in one file | Reusable components + typed data + sections that only assemble |
| **D. Animation** | Gratuitous, laggy, or absent | Purposeful, performant (transform/opacity), reinforces the reading |
| **E. Product & tooling judgment** | Just obeys | Unrequested decisions a client would pay for (naming, believable prices, commercial hierarchy) AND a stack choice that fits the job and is wielded well |

**Total: 22 closed + 25 open.** Reported separately, never summed into a single
number: they measure different things and mixing them hides the signal.

## Open questions to resolve on the first run

Pre-flight findings (2026-07-17, safe-mode "hi" session `4b6645ef` in the real
Kimi cwd; screenshots on file):

- [x] Which string does the model log as in the JSONL? **`kimi-k3`** — exactly
      the `PRICES` key `measure.py` assumes. Cost will be priced correctly.
- [x] Does routing survive `--safe-mode`? **Yes.** The safe-mode banner listed
      CLAUDE.md/skills/MCP/agents disabled, and `whichmodel.py` still reported
      `kimi-k3` served the session. So safe mode still reads the project
      `settings.json` `env` block, and it loads from this **subdirectory** of the
      repo, not just a repo root. The shell-env-var plan B is unnecessary.
- [x] Does agent-os leak to Moonshot? **No.** Safe mode dropped the global
      CLAUDE.md, so no personal memory was sent. Privacy concern closed.
- [~] Effort: `/effort` and `/model` are **not selectable** on this endpoint
      (expected — the model is pinned server-side). K3 **does** reason ("Thought
      for 8s" observed), but whether `CLAUDE_CODE_EFFORT_LEVEL=max` is honored or
      it's just default thinking is **still unknown and unverifiable**. Kimi's
      "MAX" label keeps its asterisk: effort is NOT leveled against Fable. Record
      as a limit, not a detail.

Still open:

- [x] Does the Moonshot endpoint report `cache_creation_input_tokens`? **NO.**
      All Kimi sessions show `cache_write = 0` in both `measure.py` and Claude
      Code's `/usage`. But Moonshot bills the writes anyway: the clean build
      (`3c43ca3b`) is $1.75 by tokens (measure.py) vs **~$4.16 real** on the
      Moonshot bill (Total Consumption 4.34 − 0.17855 pre-build baseline).
      **measure.py underestimates Kimi ~2.4×.** For any third-party
      Anthropic-compatible endpoint, trust the provider's bill, not the
      token-derived `$` — cache writes are billed but not logged.
- [x] **Vision: works.** In a throwaway session K3 described `reference.jpg` in
      detail (DOM CAKE, the dripping-icing wave divider, pink/raspberry/mint
      palette, 2500 руб prices, all 7 sections). The Moonshot endpoint receives
      and processes the image. NOTE for the build: it offered to "replicate DOM
      CAKE as HTML/CSS" — wrong task. The build session must be fed `brief.md`
      (Spanish own-brand, TypeScript + real framework + pnpm), NOT "replicate
      this image". The vision check stays a **throwaway session, never the build
      session**, which must start with brief+image and nothing before it.
- [ ] `ENABLE_TOOL_SEARCH=false` is mandatory on Kimi: the harness is NOT
      identical to Fable's. Note whether that changes input consumption.
- [ ] The pre-flight "hi" ran in the real measured cwd, so session `4b6645ef` is
      a stray throwaway there. Either delete its JSONL under `~\.claude\projects`
      or just report the build session (the large-token one) and ignore it.

## Results

Session ids: Fable `fdec6945`, Kimi build `3c43ca3b` (throwaways `4b6645ef`
hi+vision, `68507bbc` contaminated partial — exclude), Codex `523290af`.

| Date | Harness | Model | Comparison | Tokens out | $ measure.py | Real $? | Δ quota | €/task | Time (wall/API) | Interventions | Closed /22 | Open /25 | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-07-17 | Claude Code | claude-fable-5 | model | 227,596 | $35.09 | No (API eq.) | TBD (Fable weekly %) | TBD | 2h59m / 59m | n/r | **21 / 22** | **21 / 25** | "Migaja". Best reference fidelity (icing-drip divider, raspberry). 9 products. Hero scrub blanks at rest (glitch). Responsive broken in sections (user). 3035 lines — ~4× output. --safe-mode |
| 2026-07-17 | Claude Code | kimi-k3 | model | 57,324 | $1.75 (undercount) | **~$4.16 real** | n/a | **~4.16 $ (Moonshot)** | 2h56m / 41m | 1 (contaminated restart) | **21 / 22** | **20 / 25** | "Miga · Obrador Creativo". Doesn't copy the ref but polished; responsive perfect (user). 6 products + vegan. WhatsApp link not found in src. cache_write unreported → measure.py ~2.4× low. --safe-mode |
| 2026-07-17 | Codex | gpt-5.6-sol | harness+model | 57,784 (+16,259 reasoning) | $9.59 | No (API eq.) | 5h 8.0%; weekly Δ TBD | TBD | n/r | **19.5 / 22** | **15 / 25** | "Miga Mía". Weakest: broken hero, off-palette green section, off-brand image, weakest logo, 4 products. Dev server wasn't even up (relaunched on :4324). reasoning max confirmed, Agents.md none. auto-review row not seen |

### Scoring notes / evidence boundaries

- **Closed block**: SEO (14-19), `lang`, single `<h1>`, `alt` on every image,
  canonical, favicon, `prefers-reduced-motion`, stack and "starts first try"
  were verified on disk / in the browser for all three. **Responsive (12-13)**
  uses the owner's device testing, not an independent resize pass. `tsc` (4),
  console-cleanliness (5), keyboard focus (21) were not independently run for
  all three — scored on best available evidence (builds succeeded; only Fable's
  console was read). These caveats apply equally to the three, so they don't
  move the ranking.
- **Open block** integrates the owner's design read with the browser review.
  Same judge, not blind (the models were known) — a bias to note.

## Conclusions

**Design ranking: Fable ≈ Kimi > Sol.** Fable and Kimi are neck-and-neck and
both competent; Sol is clearly behind (broken hero, an invented off-palette
green section, weakest logo, 4 products, mediocre responsive). Fable wins on
fidelity to the reference (it reproduced the signature dripping-icing divider
and the raspberry palette); Kimi wins on polish and responsive; Sol's one
strength is its copy.

**All three "understood" the Spanish brief — strikingly so.** Independently they
all landed on *miga*-based branding (Migaja / Miga / Miga Mía), all chose
**Astro + GSAP with no React** (the right call for a static landing with no
heavy interactivity), all shipped **complete SEO** (title, meta description, Open
Graph, JSON-LD, single h1, `lang="es"`), **alt text on every image**, canonical,
favicon and `prefers-reduced-motion`. Convergence this tight suggests the task
(image + short brief) is well within all three frontier models' reach; the
separation is in execution polish, not comprehension.

**The headline is cost, not quality.** At leveled-ish quality (Kimi's open score
20 vs Fable's 21), **Kimi delivered for ~$4.16 of real money vs Fable's ~$35
API-equivalent and Codex's ~$9.59 API-equivalent.** Two heavy caveats keep this
honest:
1. The units differ (see the two-yardsticks table). Only Kimi's figure is real
   spend; Fable's and Sol's are API-equivalent conversions of subscription
   quota. The apples-to-apples € for Fable/Sol needs their weekly-quota deltas,
   still TBD.
2. Kimi's "MAX" effort is unverifiable and its harness differs (`--safe-mode`
   but `ENABLE_TOOL_SEARCH=false`), and `measure.py` underestimates its token
   cost ~2.4× because Moonshot doesn't report cache writes. The real bill is the
   only trustworthy Kimi number.

**Methodology lessons banked for the next experiment:**
- A third-party Anthropic-compatible endpoint (Kimi via Moonshot) drops into
  Claude Code cleanly, but its logged cost is a large underestimate — always
  reconcile against the provider's bill.
- `--safe-mode` is the right isolation for a clean model comparison and for
  keeping personal memory off a third-party API.
- Keep experiment meta (SETUP, protocol) OUT of the build cwd; the model reads
  it and it's a confound (cost us the first Kimi run).
- Port→model mapping from launch order is unreliable — attribute running dev
  servers by their `<title>`, not the port. Sol's server wasn't even up.

## Status: CLOSED (2026-07-17)

Cost measured, three builds reviewed, rubric scored. Open follow-ups, none
blocking: Fable/Sol weekly-quota deltas for real €; Codex auto-review row;
Kimi's WhatsApp contact method; an independent mobile-resize pass.
