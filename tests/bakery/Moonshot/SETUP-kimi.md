# Run setup: Kimi K3 via Claude Code

Kimi K3 has no CLI of its own on this machine. Moonshot exposes an endpoint
compatible with Anthropic's Messages API, so we use the Claude Code binary
pointed at its backend. Source:
https://platform.kimi.ai/docs/guide/claude-code-kimi

**This spends real money** (paid API, not a subscription). That's intentional:
it's the only row of the experiment with an indisputable euro figure.

**Launch with `--safe-mode`, and this is not optional.** Two reasons:

- **Privacy.** Without it, Claude Code loads your global `~/.claude/CLAUDE.md`,
  which tells it to read your agent-os identity, preferences and memory. On this
  run that context would be **sent to Moonshot** (a third-party API). Safe mode
  drops the global CLAUDE.md, skills, MCP and subagents entirely, so nothing of
  your agent-os leaves the machine.
- **A fair comparison.** With the global harness off, no design skill fires to
  help one model and not another. All runs are vanilla Claude Code. For the same
  reason the **Fable run must also use `--safe-mode`** — otherwise Fable vs Kimi
  stops being a pure-model comparison.

Safe mode keeps auth and the built-in tools, and does NOT relocate the logs, so
`measure.py` / `whichmodel.py` keep working with no change.

Neither Desktop nor a bare terminal env matters here: the Desktop app ignores
`ANTHROPIC_BASE_URL`/`ANTHROPIC_AUTH_TOKEN` (can't reach Moonshot) and doesn't
write the `~/.claude/projects` JSONL that `measure.py` reads. Use the CLI.

## Before launching

1. API key from https://platform.kimi.ai
2. Note the **Moonshot account balance** (the check against the `$` that
   `measure.py` computes)
3. `cd` into the **`Kimi K3 - MAX/` build directory** (NOT the `Moonshot/`
   directory this doc lives in). The whole session happens there: `measure.py`
   filters by `cwd`, so launching from anywhere else invalidates the
   measurement. That directory holds ONLY `.claude/` — no experiment meta the
   model could read and learn it's being benchmarked (this doc used to sit
   there; it was moved out for exactly that reason).

## Launch

The config lives in `Kimi K3 - MAX/.claude/settings.json`, so **nothing has to
be exported by hand**. Claude Code does not read `.env` files; the native
equivalent is the `env` block in settings, and it's scoped to that build
directory: Kimi's config can't contaminate the Fable run.

File split, which matters because **this repo is public**:

| File | Contents | Git |
|---|---|---|
| `.claude/settings.json` | base URL, model, flags. Nothing secret | **Committed** (it's reproducibility) |
| `.claude/settings.local.json` | **only the API key** | **Gitignored.** Never commit it |

`settings.local.json` has higher precedence and merges over the shared one.

A single prior step, run from inside the `Kimi K3 - MAX/` build directory:

```powershell
copy .claude\settings.local.json.example .claude\settings.local.json
# edit it and put the key from https://platform.kimi.ai
```

And from then on, from that same `Kimi K3 - MAX/` directory:

```powershell
claude --safe-mode
```

The `cwd` is the measurement key (`measure.py` filters by it) and also what
makes these settings load. Launching from elsewhere breaks both.

**One unknown the pre-flight resolves:** `--safe-mode` disables a lot, and the
docs don't make clear whether it still reads this project `settings.json` `env`
block. If it doesn't, the routing to Moonshot won't apply and Claude Code falls
back to Anthropic — the exact silent-poison failure below. You don't need to
resolve this in advance: the mandatory pre-flight catches it. If it turns out
safe mode ignores `settings.json`, the fallback is to export the same variables
as **process** env vars in the shell before `claude --safe-mode` (never `setx`:
persisting them would point your next Fable session at Moonshot). The variable
names are exactly the keys in `.claude/settings.json`.

## Verify it really is Kimi

**The dangerous failure mode isn't that it fails: it's that it works.** If
`ANTHROPIC_BASE_URL` isn't applied (typo, wrong terminal, unexported variable),
Claude Code does NOT error: it falls back to the Max subscription and serves
Fable or Opus. You log the run as Kimi and the data is poisoned with no signal.

**Asking the model doesn't count.** Claude Code's system prompt says "You are
Claude Code, Anthropic's official CLI", so K3 will answer that it's Claude, in
all sincerity. It's the check everyone does and the only one that proves
nothing.

Three layers, weakest to strongest:

1. **`/status` before the first prompt.** It must show Moonshot's base URL and
   `kimi-k3`. It's config, not proof of who served the response, but it catches
   almost every error. If it points to Anthropic, **abort**.

2. **The session JSONL** (source of truth: it's what the API that responded
   reported, and what `measure.py` reads). `whichmodel.py` is stdlib-only, so
   it needs no `uv` and runs from any cwd with an absolute path. You can run it
   right inside the live Kimi session with the `!` prefix (a built-in, so it
   survives `--safe-mode`) — it then reads the log of the very session you're
   in:

   ```
   ! python "C:\Users\ivanl\develop\2026\ia-tests\whichmodel.py" bakery
   ```

   (use `py` instead of `python` if the former isn't on PATH). Run it AFTER the
   model's first reply — the `model` field only lands in the log once it has
   answered. If it doesn't say `kimi-k3`, the run doesn't count. Repeat.

3. **The Moonshot balance.** If it dropped, Moonshot answered. It's the only
   proof that doesn't depend on anyone reporting the right string, and it also
   calibrates `measure.py`'s `$` against the bill.

### MANDATORY pre-flight (costs cents)

With project settings there's a concrete unknown to resolve: **this directory
is a subdirectory of the `ia-tests` repo**, and the official docs don't make
clear whether Claude Code loads `.claude/settings.json` from the cwd or only
from the repo root. The precedence between real shell variables and the `env`
block is also undocumented and ambiguous. Both resolve in 30 seconds and
neither is worth risking the real run over.

Before the real run: copy this directory to a temporary one OUTSIDE the repo
(if `.claude/settings.json` only loaded from a repo root, `git init` it), launch
`claude --safe-mode`, say "hi", exit, and:

```
! python "C:\Users\ivanl\develop\2026\ia-tests\whichmodel.py" <that-temp-dir>
```

- Says `kimi-k3` -> settings load from the cwd. Go ahead.
- Says `claude-*` -> they do NOT load from here. Plan B: export the variables by
  hand in the terminal before `claude` (process variables, **never** `setx`:
  persisting them would make your next Fable session hit Moonshot).

Note which of the two it was: it's a methodological note of the experiment, not
a plumbing detail.

## The prompt

`..\..\brief.md` whole, unedited, with `..\..\reference.jpg` attached. Nothing
else in the session.

## Afterwards

1. Note the Moonshot balance again -> **real spend of the task**
2. `uv run python measure.py` from `ia-tests`
3. Check the computed `$` against the real spend. If they don't match, the price
   model in `measure.py` is wrong and must be fixed (this run is the only one
   that lets you calibrate it: the other two go by quota and have no bill to
   check against).
4. Resolve the open questions in `PROTOCOL-BAKERY.md`
