# STATE

## Decisions

### AD-001
- **Decision**: The frontend is a Next.js (App Router) + TypeScript app; pages are statically generated where possible.
- **Reason**: The planned product catalog with online sales needs server-rendered, indexable product pages with link previews and server routes for payment webhooks. Asked "Vite + React or Next.js?"; user chose: "Next.js, approved".
- **Trade-off**: Heavier framework and conventions than a Vite SPA.
- **Scope**: All frontend features.
- **Date**: 2026-11-15
- **Status**: active

### AD-002
- **Decision**: Content the artisan manages (the piece gallery) is stored in Supabase: Postgres for the data, Supabase Storage for the photos, Supabase Auth for the login. No backend of our own.
- **Reason**: The user asked for a benchmark of hosted serverless services (Firebase, Supabase, Sanity, Firestore + Cloudinary, Appwrite; see `.specs/features/galeria-pecas/context.md`); agent recommended Sanity; user chose: "Prefiro o Supabase, já tenho uma conta nele".
- **Trade-off**: We build the admin screens and login ourselves; the free plan pauses a project after ~7 days without database activity.
- **Scope**: The piece gallery, and the future catalogue unless revisited.
- **Date**: 2026-12-04
- **Status**: active

### AD-003
- **Decision**: Automated tests never run a Supabase: they use in-memory fakes and, for Playwright, a small fake HTTP server. Database rules (RLS, bucket limits) are checked by hand on the real project.
- **Reason**: Asked "Os testes de integração e e2e podem rodar contra um Supabase local em Docker?"; agent recommended the local Supabase; user chose: "Não, só fakes".
- **Trade-off**: RLS policies and bucket limits have no automated test; the app re-checks session, photo type and size in tested code.
- **Scope**: All features that use Supabase.
- **Date**: 2026-12-04
- **Status**: active

### AD-004
- **Decision**: Batch workers get the cheapest model that fits their phase: `haiku` for presentational components, scripts and config with settled patterns; `sonnet` for data access, framework integration and untested-by-design code (SQL, security config); `opus` for core logic with failure paths and security checks. The Verifier is always `opus`. A task whose gate fails twice, or that is blocked, goes back with the rest of its batch one tier up. Workers are fresh agents (never forks) given only their batch's tasks, the spec/design paths and the doc paths they need, and they return the compact summary only.
- **Reason**: User asked: "defina uma orquestração de agentes que garanta um bom resultado e uma economia de tokens, o haiku por exemplo imagino que seja o suficiente para tarefas mais simples e custe menos". Quality is held by the per-task gates, `check_proofs.py` and the opus Verifier, not by the worker's tier.
- **Trade-off**: A cheap worker may need escalation, which re-spends tokens on that batch; a batch of 1-2 tasks is kept apart from a pricier neighbour instead of folded into it.
- **Scope**: Every feature executed with sub-agents.
- **Date**: 2026-12-04
- **Status**: active

## Handoff
