# Protocol for experiment 1: same task, different harnesses/models

Goal: measure how many tokens the same task (landing `prompt.md`) consumes
when run with different models and tools, and with what quality of result.

## Rules per run

1. **One new session per run**, always from the model's directory
   (e.g. `tests\landing\Claude\Fable 5 - HIGH` or
   `tests\landing\OpenAI\GPT 5.6 SOL`). The directory suffix indicates the
   run's reasoning level. Nothing else in that session.
2. **The prompt is `prompt.md`, pasted in full and unedited.** If the model
   needs correcting afterward, note it in the "interventions" column
   (each correction also consumes tokens and IS part of the result).
3. **Same starting point**: empty directory (the model does the scaffolding).
4. **Effort/reasoning**: High on both sides (Codex: reasoning effort high;
   Claude Code: extended thinking / high effort if the selector exposes it).
5. At the end of each run: `uv run python measure.py` from `ia-tests` and
   fill in the table.

## How it's measured

- `measure.py` (read-only) looks for sessions whose `cwd` is under `ia-tests`:
  - Claude Code: JSONL from `~\.claude\projects` (dedup last-line-wins by
    message.id, same as tokometer) + cost using tokometer's rates.
  - Codex: rollouts from `~\.codex\sessions` (last `token_count` event).
- **Tokens are NOT comparable across providers** (different tokenizers).
- **Both sides run on subscription**: the `$` that `measure.py` prints is
  the API-EQUIVALENT cost (what it would cost at API pricing), not money
  actually spent. It's useful for comparing Claude models against each
  other and as a reference.
- The real cost of a subscription is the QUOTA: note `/usage` in Claude
  Code before and after each run (% of the 5h/weekly windows). In
  Codex the rollout already records `used_percent`. "% of quota per task" is
  the honest comparison between providers, alongside quality, time, and
  interventions.

## Real cost in euros per task

Neither side bills per token; what's consumed is the subscription's weekly
quota. Conversion:

```
eur/task = (Δ% of WEEKLY window consumed by the task) x (monthly price / 4,33)
```

Iván's plans (adjust if the bill changes):

| Plan | Monthly price | 1% of the weekly costs |
|---|---|---|
| ChatGPT Plus | ~23 € | ~0,053 € |
| Claude Max 20x | ~215 € (200 $ + approx. VAT) | ~0,497 € |

- Codex: `measure.py` prints `quota_wk` (weekly window). NOTE: it's the
  window's cumulative value, not the task's spend -> Δ% = value after the
  task - value before (or the previous run's value if it was within the
  same window).
- Claude Code: `/usage` before and after each run, note the weekly %.
- The "API-equivalent cost" in $ from measure.py is a different yardstick
  entirely: what it would cost at API pricing. Useful across Claude models;
  it isn't money actually spent.

### Claude quota <-> $ API-equivalent calibration (2026-07-13, via tokometer)

`/usage` showed Weekly Fable 35% (window ~07-07 17h UTC -> 07-14). tokometer
sums $628-775 API-equivalent for Fable in that window (the range is due to
the partial day on 07-07). Therefore:

- 1% of Fable's weekly quota ~= $18-22 API-equivalent.
- Fable's full weekly quota (Max 20x) ~= $1.800-2.200 API-equivalent.
- Direct conversion: **eur for a Fable task ~= API-eq. cost x 0,026**
  (49,65 eur/week / ~1.900 $/week). Recalibrate if Anthropic changes limits.

## Quality: fidelity checklist against prompt.md

Score each item 1 (meets it) / 0,5 (partial) / 0 (no). Fidelity = sum/25.
Judge ONLY against the spec: adding things that weren't asked for (e.g. a
footer) doesn't add points, and if it replaces something that was
requested, it subtracts.

**Global (3)**
1. Background #0C0C0C on html/body/root and Kanit font 300-900 loaded
2. Tab title "Jack -- 3D Creator"
3. `.hero-heading` with the exact gradient 180deg #646973 -> #BBCCD7 in text-clip

**Hero (5)**
4. Navbar with About/Price/Projects/Contact, uppercase, color #D7E2EA, hover 70%
5. H1 "Hi, i'm jack" giant (14-17.5vw responsive), gradient, nowrap
6. Bottom bar: text "a 3d creator driven by..." on the left + ContactButton on the right
7. Centered portrait with Magnet effect (follows the mouse) and the figma.site image
8. Staggered FadeIn (navbar 0, heading 0.15, text 0.35, button 0.5, portrait 0.6)

**Marquee (4)**
9. Two rows with the 21 exact GIF URLs from motionsites.ai (11 + 10, tripled)
10. Row 1 moves RIGHT with scroll, row 2 moves LEFT
11. Movement tied to window.scrollY (not an automatic CSS loop)
12. Tiles 420x270, rounded-2xl, lazy, gap-3

**About (4)**
13. 4 decorative 3D images in the corners with lateral FadeIn (x ±80)
14. Heading "About me" clamp(3rem, 12vw, 160px) with gradient
15. Paragraph with character-by-character animation tied to scroll (opacity 0.2 -> 1)
16. ContactButton below the text block

**Services (3)**
17. White background with rounded top corners 40/50/60px
18. The 5 services with giant 01-05 numbers and the exact texts from the spec
19. 1px rgba(12,12,12,0.15) separators and stagger i*0.1

**Projects (4)**
20. Heading "Project" (singular)
21. 3 sticky cards that stack and scale (targetScale = 1 - (n-1-i)*0.03, offset 28px)
22. Card: 2px #D7E2EA border, 40-60px radii, number + category + name + "Live Project" button
23. 40/60 grid with the 9 correct CloudFront URLs

**Components (2)**
24. ContactButton with the exact 123deg gradient, inner shadows, and white -3px outline
25. Runs first try with `pnpm install && pnpm dev` without touching anything

## Results

| Date | Harness | Model | Dir | Tokens out | API-eq. cost | Δ weekly quota | €/task | Time | Interventions | Fidelity /25 | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-07-13 | Claude Code | claude-fable-5 | Claude\Fable 5 | 35.797 | $10,55 | ~0,5-0,6% of Fable's weekly quota (calibrated) | **~0,25-0,30 €** | ~23 min | 0 | **24,5** (loses 0,5: the ContactButton's 1st shadow isn't inset) | Clean structure: reusable components/ + sections/, App.tsx only assembles. Runs first try (install+build+dev verified) |
| 2026-07-13 | Codex (VS Code) | gpt-5.6-sol | OpenAI\GPT 5.6 SOL | 22.113 (4.367 reasoning) | - | 5h: 2,0% | ? | ~18 min | 1 (center the hero heading) | ? | Poor project structure; correct final result |
| 2026-07-13 | Codex (VS Code) | gpt-5.6-sol | OpenAI\GPT 5.6 SOL | +22.165 (phase 2: SOLID refactor + composition) | **~$5,84 TOTAL** ($5,48 session + $0,36 auto-review; Sol API pricing 5/30/0,5, no cache-write surcharge) | 5h: 2,0% -> 5,0% (incl. auto-review) | **~0,11 € TOTAL both phases** (2% of the weekly, /status 2026-07-13) | ? | 1 (asking for the refactor) | **24,5** after the refactor (loses the SAME 0,5 as Fable: shadow isn't inset) | After refactor: typed features/ + components/ui/ + data/, very clean. Extras NOT requested: contact footer, noise overlay, prefers-reduced-motion. Runs first try. Phase 2 doubled consumption (cache_read 3,4M -> 6,3M, ~= Fable). Separate codex-auto-review session: +50k input |
