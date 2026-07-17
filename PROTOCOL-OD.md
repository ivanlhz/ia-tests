# Experiment 2 protocol: multiple models via Open Design

Extends `PROTOCOL.md` (experiment 1). Goal: the same design spec launched to
multiple models through Open Design (`2026\tools\open-design`), measuring
real cost (€ of quota), API-equivalent cost, and artifact quality.

## Why Open Design levels the yardstick

OD doesn't call any API: it delegates the entire loop to the installed CLI
(Claude Code, Codex, Gemini CLI, OpenCode...). It composes the prompt (skill +
design system + user prompt) and launches the CLI with cwd in
`.od\projects\<id>`. That means two things:

1. **All models receive the same design harness** (same skill, same
   design system, same composed prompt). Fewer variables than in exp. 1.
2. **The measurement already exists**: each CLI writes its usual logs, so
   experiment 1's infrastructure works almost as-is.

CLIs detected on this machine (2026-07-14): `claude`, `codex`, `gemini`,
`opencode`. Not installed: cursor-agent, qwen, copilot.

## How each side is measured

| CLI | Tokens / API eq | Quota (real €) |
|---|---|---|
| Claude Code (Fable 5, Opus, Sonnet 5) | JSONL in `~\.claude\projects` with cwd under `.od\projects\<id>`; tokometer already ingests them (source claudecode). `measure.py` needs a `--cwd-prefix` flag (currently it only filters cwd under `ia-tests`) | `/usage` before and after each run (weekly Δ% × 215 €/4,33) |
| Codex (Sol, Terra, Luna) | Rollouts in `~\.codex\sessions` (latest `token_count`), same as exp. 1 | `/status` before/after (rollouts don't always include `quota_wk`) |
| OpenCode | SQLite `opencode.db`, `message` table (tokens, cost, modelID). Reader pending (idea already validated in tokometer) | Depends on the configured provider; note it |
| Gemini CLI | TO INVESTIGATE: log format unconfirmed | If on the free tier the € is 0, but there's a daily quota: note limits reached |

Comparability caveat:
- Tokens are NEVER comparable across providers (different tokenizers). The
  honest unit remains € of quota per task + quality + time + interventions.
- The skill injection strategy differs by adapter (native in Claude
  Code, prompt-injection in Gemini/OpenCode): the cost of that injection is
  part of the harness, not the model. Note input tokens separately.
- Codex's auto-review runs as a separate session and also consumes (exp. 1).

This experiment's artifacts and evidence live in `tests\open-design\`
(one subdirectory per agent/model, as in `tests\landing\`).

## Rules per run

1. **One new OD project per run** (no reusing projects: cwd is the
   measurement key and a prior session contaminates context and cost).
2. **Same triad across all runs**: skill + design system + prompt,
   frozen before starting. Only change the agent/model in Settings.
3. Note quota before and after EACH run (`/usage`, `/status`).
4. Post-generation corrections count as interventions and are measured.
5. When finished: save the artifact (`Save to disk` → `.od\artifacts\...`) and
   capture a screenshot in a real browser (the visual checklist is graded
   against pixels, not just code; lesson from exp. 1).

## Quality

N-point checklist derived from the frozen prompt, same as exp. 1:
unrequested extras don't count; evaluation backed by evidence (file:line +
screenshot). Define the checklist BEFORE the first run.

## Pending before the first run

- [ ] Freeze prompt + skill + design system (proposal: `saas-landing` +
      a fixed design system, e.g. Neutral Modern).
- [ ] Derive a fidelity checklist from the prompt.
- [ ] `measure.py`: add `--cwd-prefix` to filter sessions under
      `tools\open-design\.od\projects`.
- [ ] Investigate Gemini CLI logs and the `opencode.db` reader.
- [ ] Verify in OD Settings which models each adapter exposes
      (Claude Code and Codex list models dynamically).

## Results

| Date | CLI agent | Model | OD project | API-eq. cost | Δ quota | €/task | Time | Interventions | Fidelity | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
