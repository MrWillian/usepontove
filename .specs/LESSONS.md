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

### L-003 - A Supabase fake must enforce the same storage RLS as the real project (remove needs select and delete); otherwise a missing policy passes every test - prove storage rules with a walk on the real project.
- signal: `weak_test` · recurrence: 1 feature(s) · scope: `supabase` · harmful: 0
- features: galeria-pecas
- evidence: verification.md F1 (supabase)
- last seen: 2026-12-05T19:54:35Z

### L-004 - Under cacheComponents, await io() before supabase getClaims(): it reads Date.now() and Next blocks the route during prerender.
- signal: `gate_fail` · recurrence: 1 feature(s) · scope: `src/lib/auth.ts` · harmful: 0
- features: galeria-pecas
- evidence: 18d8158 (src/lib/auth.ts)
- last seen: 2026-12-05T19:54:35Z

### L-005 - The global reset sets margin: 0 on every element; a modal <dialog> needs margin: auto back to stay centered.
- signal: `ac_gap` · recurrence: 1 feature(s) · scope: `src/app/globals.css` · harmful: 0
- features: galeria-pecas
- evidence: 05a8569 (src/app/globals.css)
- last seen: 2026-12-05T19:54:35Z

### L-006 - Call io() inside createClient before createServerClient: the auth client reads Date.now() in its constructor, so an io() after creating it is too late.
- signal: `gate_fail` · recurrence: 1 feature(s) · scope: `src/lib/supabase/server.ts` · harmful: 0
- features: galeria-pecas
- evidence: 9fb2ad2 (src/lib/supabase/server.ts)
- last seen: 2026-12-05T21:26:30Z

## Quarantined (failed when applied - ignore)

A confirmed lesson that recurred alongside failure. Kept for the maintainer to review.

_none_
