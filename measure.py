# measure.py - read-only token/cost report for the ia-tests experiment.
# Scans Claude Code session logs (~/.claude/projects) and Codex rollouts
# (~/.codex/sessions) for sessions whose cwd lives under ia-tests, and prints
# one row per session with token breakdown and (Claude only) derived cost.
#
# Usage:  uv run python measure.py
#
# Claude Code streams a response's `usage` across several lines sharing the
# same message.id (input/cache fixed, output grows) -> keep the LAST line per
# message.id, same dedup rule tokometer uses. Codex `token_count` events carry
# a cumulative total_token_usage -> keep the last event per rollout.

import json
import os
from pathlib import Path

IA_TESTS = Path(__file__).resolve().parent

# $ per MTok, mirrors agent-os\tokometer\config.yaml. The Claude subscription
# rows are API-EQUIVALENT, not real billing. The kimi-k3 row below is the
# exception: it runs on a paid API, so its $ is real money spent.
PRICES = {
    "claude-fable-5":            dict(inp=10.0, out=50.0, cr=1.0, cw5=12.5, cw1h=20.0),
    "claude-opus-4-8":           dict(inp=5.0,  out=25.0, cr=0.5, cw5=6.25, cw1h=10.0),
    "claude-sonnet-5":           dict(inp=2.0,  out=10.0, cr=0.2, cw5=2.5,  cw1h=4.0),
    "claude-haiku-4-5-20251001": dict(inp=1.0,  out=5.0,  cr=0.1, cw5=1.25, cw1h=2.0),
    # Kimi K3 via Moonshot's Anthropic-compatible endpoint (exp. 3). Runs on the
    # Claude Code binary with ANTHROPIC_BASE_URL pointed elsewhere, so its logs
    # land in ~/.claude/projects like any other session and need no new reader.
    # UNLIKE every other row here, this one is billed per token: its $ is REAL
    # money, not API-equivalent. Verified 2026-07: 3/15, cache hit 0.30, flat
    # across the 1M context. No cache-write surcharge is documented (Anthropic
    # charges 1.25x/2x), so writes are billed at plain input price -> verify
    # against the Moonshot balance on the first pass. See PROTOCOL-BAKERY.md.
    "kimi-k3":                   dict(inp=3.0,  out=15.0, cr=0.3, cw5=3.0,  cw1h=3.0),
}

# OpenAI list prices (verified 2026-07: Sol 5/30, Terra 2.50/15, Luna 1/6;
# cached input = 10% of input). Codex logs don't expose cache WRITES, so the
# OpenAI figure omits the 1.25x write surcharge: slight underestimate.
OPENAI_PRICES = {
    "gpt-5.6-sol":   dict(inp=5.0,  out=30.0, cr=0.50),
    "gpt-5.6-terra": dict(inp=2.5,  out=15.0, cr=0.25),
    "gpt-5.6-luna":  dict(inp=1.0,  out=6.0,  cr=0.10),
}


def under_ia_tests(cwd: str) -> bool:
    try:
        Path(cwd).resolve().relative_to(IA_TESTS.resolve())
        return True
    except (ValueError, OSError):
        return False


def claude_sessions():
    """Yield one row per Claude Code session under ia-tests."""
    projects = Path.home() / ".claude" / "projects"
    if not projects.is_dir():
        return
    for jsonl in projects.glob("*ia-tests*/*.jsonl"):
        by_msg = {}   # message.id -> (model, usage)  last line wins
        cwd = None
        with open(jsonl, encoding="utf-8", errors="replace") as fh:
            for line in fh:
                try:
                    ev = json.loads(line)
                except json.JSONDecodeError:
                    continue
                cwd = ev.get("cwd") or cwd
                msg = ev.get("message")
                if not isinstance(msg, dict) or "usage" not in msg:
                    continue
                mid = msg.get("id")
                if mid:
                    by_msg[mid] = (msg.get("model", "?"), msg["usage"])
        if not by_msg or not (cwd and under_ia_tests(cwd)):
            continue
        tot = dict(inp=0, out=0, cr=0, cw5=0, cw1h=0)
        models = set()
        for model, u in by_msg.values():
            models.add(model)
            tot["inp"] += u.get("input_tokens", 0) or 0
            tot["out"] += u.get("output_tokens", 0) or 0
            tot["cr"] += u.get("cache_read_input_tokens", 0) or 0
            cc = u.get("cache_creation") or {}
            if cc:
                tot["cw5"] += cc.get("ephemeral_5m_input_tokens", 0) or 0
                tot["cw1h"] += cc.get("ephemeral_1h_input_tokens", 0) or 0
            else:
                tot["cw5"] += u.get("cache_creation_input_tokens", 0) or 0
        cost = 0.0
        priced = True
        for model, u in by_msg.values():
            p = PRICES.get(model)
            if not p:
                priced = False
                continue
            cc = u.get("cache_creation") or {}
            cw5 = (cc.get("ephemeral_5m_input_tokens", 0) or 0) if cc else (u.get("cache_creation_input_tokens", 0) or 0)
            cw1h = (cc.get("ephemeral_1h_input_tokens", 0) or 0) if cc else 0
            cost += ((u.get("input_tokens", 0) or 0) * p["inp"]
                     + (u.get("output_tokens", 0) or 0) * p["out"]
                     + (u.get("cache_read_input_tokens", 0) or 0) * p["cr"]
                     + cw5 * p["cw5"] + cw1h * p["cw1h"]) / 1e6
        yield dict(
            source="claude-code",
            model="+".join(sorted(m for m in models if m != "<synthetic>")) or "?",
            dir=str(Path(cwd).resolve().relative_to(IA_TESTS.resolve())) or ".",
            session=jsonl.stem[:8],
            mtime=jsonl.stat().st_mtime,
            input=tot["inp"], cache_read=tot["cr"],
            cache_write=tot["cw5"] + tot["cw1h"],
            output=tot["out"], reasoning=None,
            cost=cost if priced else None,  # API-equivalent, not real billing
            quota_5h=None,  # not logged by Claude Code; note /usage by hand
            quota_wk=None,
        )


def codex_sessions():
    """Yield one row per Codex rollout under ia-tests."""
    sessions = Path.home() / ".codex" / "sessions"
    if not sessions.is_dir():
        return
    for jsonl in sessions.rglob("rollout-*.jsonl"):
        cwd = model = None
        last = None
        quota = None    # rate-limit % of the 5h window
        quota_wk = None  # rate-limit % of the weekly window (drives eur/task)
        with open(jsonl, encoding="utf-8", errors="replace") as fh:
            for line in fh:
                try:
                    ev = json.loads(line)
                except json.JSONDecodeError:
                    continue
                pl = ev.get("payload") or {}
                if ev.get("type") == "session_meta":
                    cwd = pl.get("cwd")
                    if not (cwd and under_ia_tests(cwd)):
                        break  # skip file early
                elif ev.get("type") == "turn_context":
                    model = pl.get("model") or model
                elif pl.get("type") == "token_count":
                    if pl.get("info"):
                        last = pl["info"]["total_token_usage"]
                    rls = pl.get("rate_limits") or {}
                    rl = rls.get("primary") or {}
                    if rl.get("used_percent") is not None:
                        quota = rl["used_percent"]
                    rl2 = rls.get("secondary") or {}
                    if rl2.get("used_percent") is not None:
                        quota_wk = rl2["used_percent"]
        if not (cwd and under_ia_tests(cwd)) or last is None:
            continue
        fresh = last.get("input_tokens", 0) - last.get("cached_input_tokens", 0)
        p = OPENAI_PRICES.get(model or "")
        cost = (fresh * p["inp"] + last.get("cached_input_tokens", 0) * p["cr"]
                + last.get("output_tokens", 0) * p["out"]) / 1e6 if p else None
        yield dict(
            source="codex",
            model=model or "?",
            dir=str(Path(cwd).resolve().relative_to(IA_TESTS.resolve())) or ".",
            session=jsonl.stem[-8:],
            mtime=jsonl.stat().st_mtime,
            input=fresh,
            cache_read=last.get("cached_input_tokens", 0),
            cache_write=None,  # Codex does not report cache writes
            output=last.get("output_tokens", 0),
            reasoning=last.get("reasoning_output_tokens", 0),
            cost=cost,  # API-equivalent (list price), no cache-write surcharge
            quota_5h=f"{quota:.1f}%" if quota is not None else None,
            quota_wk=f"{quota_wk:.2f}%" if quota_wk is not None else None,
        )


def fmt(n):
    if n is None:
        return "-"
    if isinstance(n, float):
        return f"${n:.2f}"
    return f"{n:,}"


rows = sorted(list(claude_sessions()) + list(codex_sessions()), key=lambda r: r["mtime"])
if not rows:
    print(f"No sessions found under {IA_TESTS} yet.")
    raise SystemExit(0)

cols = ["source", "model", "dir", "session", "input", "cache_read", "cache_write", "output", "reasoning", "cost", "quota_5h", "quota_wk"]
raw_cols = ("source", "model", "dir", "session", "quota_5h", "quota_wk")
table = [[fmt(r[c]) if c not in raw_cols else str(r[c] if r[c] is not None else "-") for c in cols] for r in rows]
widths = [max(len(h), *(len(row[i]) for row in table)) for i, h in enumerate(cols)]
print("  ".join(h.ljust(w) for h, w in zip(cols, widths)))
print("  ".join("-" * w for w in widths))
for row in table:
    print("  ".join(v.ljust(w) for v, w in zip(row, widths)))
print("\nNote: input/output are NOT comparable across providers (different tokenizers).")
print("'cost' does NOT mean the same thing in every row:")
print("  - Claude and Codex run on subscriptions -> API-EQUIVALENT cost, not real money.")
print("  - kimi-k3 runs on a paid API -> THAT $ IS REAL money spent.")
print("Don't sum the column across providers.")
print("quota_5h/quota_wk: % of Codex's 5h/weekly windows after the session (window running")
print("total, not the task's delta: subtract the previous value). In Claude, note /usage by hand.")
print("eur/task = weekly_delta x (monthly price / 4.33) -> see PROTOCOL.md.")
