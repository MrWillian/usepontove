# LESSONS - auto-maintained by scripts/lessons.py

> Machine-owned. Do NOT hand-edit. Changes are overwritten on the next `lessons.py` write.
> Canonical state lives in `.specs/lessons.json`. Edit lessons only via the script.
> promote_threshold=2 distinct features · window_days=45 · quarantine_threshold=2

## Confirmed (load these at Plan/Checks)

Corroborated across multiple features. Safe to apply as guidance.

_none_

## Candidates (under observation - do NOT load as guidance yet)

Seen once or not yet corroborated. Tracked, not trusted.

### L-001 - When a criterion names two fallback fonts in order, assert each name and their order, not an alternation that passes if either is missing
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `e2e` · harmful: 0
- features: landing-page
- evidence: C14 e2e/tokens.spec.ts (e2e)
- last seen: 2026-11-16T01:18:31Z

### L-002 - When a capture paints two states of the same component differently, give each state its own criterion and check instead of one claim that contradicts the picture
- signal: `spec_deviation` · recurrence: 1 feature(s) · scope: `landing` · harmful: 0
- features: landing-page
- evidence: C12 LAND-10 (landing)
- last seen: 2026-11-16T01:18:32Z

## Quarantined (failed when applied - ignore)

A confirmed lesson that recurred alongside failure. Kept for the maintainer to review.

_none_
