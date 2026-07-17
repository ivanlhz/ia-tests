# Run setup: GPT 5.6 Sol via Codex

GPT 5.6 Sol runs on the **Codex** CLI, not Claude Code. This is the experiment's
**harness + model** arm on purpose: a different CLI, system prompt, tools and
auto-review. It is NOT a pure-model comparison like Fable vs Kimi — read the
table accordingly. Billing is the Plus subscription (quota, not per-token), so
its `$` in `measure.py` is API-equivalent, not real money.

## Before launching

1. `cd` into the **`GPT 5.6 SOL - MAX/` build directory** (NOT the `OpenAI/`
   directory this doc lives in). It's empty — no experiment meta the model could
   read and learn it's being benchmarked. `measure.py` filters Codex rollouts
   (`~/.codex/sessions`) by `cwd`, so launching from anywhere else invalidates
   the measurement.
2. Note quota with `/status` (before), to get the task's delta afterwards.

## Effort: "MAX" = `xhigh`

Codex's effort scale is minimal → low → medium → high → **xhigh**. There is no
value literally called "max"; `xhigh` is the top, so that's this run's "MAX".

- In the TUI: `/model` to select `gpt-5.6-sol` and raise effort, or `/effort
  xhigh` mid-session.
- At launch: `codex -c model_reasoning_effort="xhigh"` (or `codex -e xhigh`).

`xhigh` isn't offered on every model. If Sol rejects it, the `/model` picker
shows Sol's real top tier — use that and record which it was. **Verify with
`/model` that it's `gpt-5.6-sol` + the highest effort before pasting the brief.**

## Not isolated (deliberate)

Your `~/.codex/` carries a global harness — `memories/`, `rules/`, `skills/`,
`prompts/`, `config.toml`. Codex has no confirmed `--safe-mode` equivalent, so a
plain `codex` loads all of it. Two consequences:

- The two Claude runs (Fable, Kimi) ran with `--safe-mode` (no agent-os); Sol
  runs with its full global harness helping it. That's consistent with Codex
  being the realistic "harness + model" arm — but it means Sol is NOT leveled
  against the other two. Note it; don't compare it head-to-head with Fable as if
  the harness were equal.
- Privacy: Codex may load your personal memories/rules and send them to OpenAI.
  Less novel than Moonshot (you already use Codex), but be aware. For a clean
  pure-model Sol run the global config would have to be neutralized — not done
  here.

## The prompt

`..\..\brief.md` whole, unedited, with `..\..\reference.jpg` attached. Nothing
else in the session. Do NOT mention repo files, SETUP, the protocol, or that
it's an experiment — the brief is the only input the model should know.

## Afterwards

1. `/status` again -> quota delta = the task's real cost (Δ% weekly × 23 €/4,33).
2. `uv run python measure.py` from `ia-tests`.
   - **Codex auto-review runs as a SEPARATE session** and also spends: it shows
     as a distinct `codex-auto-review` row (in exp. 1 it added ~50k input).
     Count BOTH rows for Sol's total.
   - Codex logs don't expose cache writes, so its API-equivalent `$` is slightly
     underestimated (see `measure.py` header).
3. Screenshot the landing in a real browser for the visual checklist.
4. Update `PROTOCOL-BAKERY.md` results with which effort tier Sol actually ran.
