# Galeria de Peças Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier and the screens sub-agent).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: `.specs/features/galeria-pecas/design.md`
**Status**: Approved
**Approved**: 2026-12-04 - user: "tasks aprovadas, pode começar pelo B1"
**Build**: `npm run build; npx tsc --noEmit; npm run lint`
**Run unit**: `npx vitest run --reporter=verbose`
**Run e2e**: `npx playwright test --reporter=list`

---

## Test Coverage Matrix

> Generated from the approved spec and design, the repo's tests (`src/components/**/*.test.tsx`, `src/app/*.test.tsx`, `e2e/*.spec.ts`), `vitest.config.mts`, `playwright.config.ts` and AD-003 (fakes only, no Supabase in tests). No coverage thresholds or testing guide in the repo: strong defaults applied, bounded by AD-003.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| ---------- | ------------------ | -------------------- | ---------------- | ----------- |
| Rules (`src/lib/pecas/rules.ts`) | unit | Every branch; 1:1 to GAL-03, 18-21, 28, 37 and the newest-first order | `src/lib/**/*.test.ts` | `npx vitest run` |
| Repository, queries, auth helper (`src/lib/pecas/repo.ts`, `queries.ts`, `src/lib/auth.ts`) | unit with the fake Supabase | Every function: success, Supabase error, photo cleanup paths | `src/lib/**/*.test.ts` | `npx vitest run` |
| Proxy (`src/proxy.ts`) | unit | Signed out, signed in, `/admin/login` passes | `src/proxy.test.ts` | `npx vitest run` |
| Server Actions (`src/app/admin/actions.ts`) | unit with the fake Supabase, `next/navigation` and `next/cache` mocked | Every action: happy, no session, validation error, Supabase error | `src/app/admin/actions.test.ts` | `npx vitest run` |
| Components (`src/components/**`) | unit (Testing Library) | Every text, control and state the criteria name | `src/components/**/*.test.tsx` | `npx vitest run` |
| Admin layout metadata | unit | `robots` noindex | `src/app/admin/*.test.tsx` | `npx vitest run` |
| `/pecas` in a browser | e2e (Playwright, fake HTTP Supabase) | Cards, header links, widths 1280 and 390 | `e2e/pecas.spec.ts` | `npx playwright test` |
| Admin route pages (`src/app/admin/**/page.tsx`) | none - wiring of tested parts | Build gate; walked by hand on the real project | - | build gate only |
| Keep-alive script and workflow | unit (Vitest, node env, local HTTP server) | 200 → exit 0; 500 and unreachable → non-zero; cron every 3 days | `scripts/*.test.ts` | `npx vitest run` |
| Supabase clients, SQL migration, config | none | Build gate; RLS and bucket limits walked on the real project (AD-003) | - | build gate only |

## Gate Check Commands

| Gate Level | When to Use | Command |
| ---------- | ----------- | ------- |
| Quick | Tasks with unit tests only | `npx vitest run` |
| Full | Tasks with e2e tests | `npx vitest run && npx playwright test` |
| Build | Config-only tasks and phase end | `npm run build && npx tsc --noEmit && npm run lint && npx vitest run && npx playwright test` |

---

## Execution Plan

### Phase 1: Foundation

```
T1 → T2 → T3 → T4 → T5
```

### Phase 2: Data access and session

```
T5 → T6 → T7 → T8 → T9 → T10 → T11
```

### Phase 3: Public gallery

```
T11 → T12 → T13 → T14 → T15 → T16
```

### Phase 4: Admin sign-in

```
T16 → T17 → T18 → T19
```

### Phase 5: Admin pieces

```
T19 → T20 → T21 → T22 → T23 → T24 → T25 → T26 → T27
```

### Phase 6: Keep-alive

```
T27 → T28 → T29
```

### Phase 7: Navigation to the gallery (added 2026-12-05, AD-005)

```
T29 → T30 → T31
```

### Batches (sub-agents)

Model per batch follows AD-004 (user delegated: "defina uma orquestração de agentes que garanta um bom resultado e uma economia de tokens").

| Batch | Phases | Tasks | Worker model | Why |
| ----- | ------ | ----- | ------------ | --- |
| B1 | 1 Foundation | T1-T5 (5) | sonnet | RLS/bucket SQL has no automated test (AD-003); every later test uses the fake from T3 |
| B2 | 2 Data access and session | T6-T11 (6) | sonnet | Next 16 `proxy.ts`, `'use cache'` and session refresh; the worker gets the doc paths |
| B3 | 3 Public gallery + 4 Admin sign-in | T12-T19 (8) | haiku | Presentational components, header, fake HTTP server, login form: settled patterns |
| B4 | 5 Admin pieces | T20-T27 (8) | opus | Upload with rollback, session checks in actions, photo cleanup: the riskiest logic |
| B5 | 6 Keep-alive + 7 Navigation | T28-T31 (4) | haiku | A curl script, a YAML file, a hero button and a logo href |

Verifier: opus, after B5.
Escalation: a task whose gate fails twice on a worker, or that the worker reports blocked, is re-sent with the rest of its batch one tier up (haiku → sonnet → opus).

---

## Task Breakdown

### T1: Add the Supabase packages and env

**What**: Install `@supabase/ssr` 0.12.x, `@supabase/supabase-js` 2.x and dev `supabase` 3.x; add `.env.example` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (force-added past the `.env*` ignore); add `images.remotePatterns` for `${NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/pecas/**` in `next.config.mjs`.
**Where**: `package.json`
**Depends on**: None
**Reuses**: `next.config.mjs`
**Requirement**: GAL-01

**Done when**:

- [x] `npm run build`, `npx tsc --noEmit`, `npm run lint` pass
- [x] Existing tests still pass (landing suite unchanged)

**Tests**: none
**Gate**: build
**Commit**: `chore(pecas): add Supabase packages and env`

---

### T2: Write the database and bucket migration

**What**: `supabase init` config with `enable_signup = false`; migration creating `public.pecas` with the design's columns and length checks, RLS (`select` to `anon, authenticated`; `insert/update/delete` to `authenticated`), public bucket `pecas` (5 MB, `image/jpeg`, `image/png`, `image/webp`) and `storage.objects` insert/update/delete policies to `authenticated` on `bucket_id = 'pecas'`; `supabase/README.md` with the steps to apply it (`supabase link`, `supabase db push`, create the artisan user) and the manual checklist for GAL-13 and the bucket limits.
**Where**: `supabase/migrations/20261204000000_pecas.sql`
**Depends on**: T1
**Reuses**: -
**Requirement**: GAL-13

**Done when**:

- [x] The SQL holds every column, check, policy and bucket setting listed in the design
- [x] Build gate passes

**Tests**: none
**Gate**: build
**Commit**: `feat(pecas): add pecas table, bucket and access policies`

---

### T3: Build the fake Supabase client for tests

**What**: An in-memory `SupabaseClient` stand-in covering `from('pecas')` select/order/insert/update/delete/eq/single, `storage.from('pecas')` upload/remove/getPublicUrl, and `auth.getClaims`/`signInWithPassword`/`signOut`, with a switch per operation to return a Supabase error.
**Where**: `src/test/fakeSupabase.ts`
**Depends on**: T2
**Reuses**: -
**Requirement**: GAL-13

**Done when**:

- [x] Its own tests show insert → select returns the row, a failing switch returns `{ error }`, `getClaims` returns null claims when signed out
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `test(pecas): add in-memory Supabase fake`

---

### T4: Write the piece rules

**What**: `validatePeca(input, mode)` with the GAL-18..21 messages and the photo optional on edit; `whatsappHref(nome)`; `sortNewestFirst(pecas)`; `fotoPath(id, mime)`.
**Where**: `src/lib/pecas/rules.ts`
**Depends on**: T3
**Reuses**: -
**Requirement**: GAL-03, GAL-18, GAL-19, GAL-20, GAL-21, GAL-28, GAL-37

**Done when**:

- [x] One test per criterion and per branch (empty after trim, 80/81 and 600/601 characters, 5 MB exact and 5 MB + 1 byte, each allowed and a refused type, quotes and line breaks in the name)
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add piece validation, order and WhatsApp link rules`

---

### T5: Share the WhatsApp number

**What**: Move `5577998008300` and the `wa.me` base to `src/lib/contact.ts`; `Contact.tsx`, `Hero.tsx` and `whatsappHref` use it.
**Where**: `src/lib/contact.ts`
**Depends on**: T4
**Reuses**: `src/components/Contact/Contact.tsx`, `src/components/Hero/Hero.tsx`
**Requirement**: GAL-03

**Done when**:

- [x] Existing Hero and Contact tests pass unchanged
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `refactor(contact): share the WhatsApp number`

---

### T6: Add the server Supabase client

**What**: `createClient()` with `createServerClient`, cookies `getAll`/`setAll` from `next/headers` (`setAll` in try/catch for Server Components), `server-only`.
**Where**: `src/lib/supabase/server.ts`
**Depends on**: T5
**Reuses**: Supabase SSR guide
**Requirement**: GAL-10

**Done when**:

- [x] Build gate passes

**Tests**: none
**Gate**: build
**Commit**: `feat(pecas): add server Supabase client`

---

### T7: Add the browser and public Supabase clients

**What**: `createClient()` with `createBrowserClient` in `browser.ts`; cookie-less `publicClient()` with `createClient` from supabase-js (no session persistence) in `public.ts`, for cached public reads.
**Where**: `src/lib/supabase/browser.ts`
**Depends on**: T6
**Reuses**: -
**Requirement**: GAL-01

**Done when**:

- [x] Build gate passes

**Tests**: none
**Gate**: build
**Commit**: `feat(pecas): add browser and public Supabase clients`

---

### T8: Write the piece repository

**What**: `listPecas` (query ordered by `created_at desc`, then `sortNewestFirst`), `getPeca`, `insertPeca`, `updatePeca`, `deletePeca`, `uploadFoto`, `removeFoto`, `fotoUrl`, mapping rows to `Peca`; every Supabase error becomes a thrown `PecasError`.
**Where**: `src/lib/pecas/repo.ts`
**Depends on**: T7
**Reuses**: `sortNewestFirst`, `fotoPath`
**Requirement**: GAL-01, GAL-15

**Done when**:

- [x] Tests with the fake: newest first even when the fake returns rows unordered; each function's success and error path
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add piece repository`

---

### T9: Write the access helper

**What**: `requireArtisan()` reads claims with the server client and calls `redirect('/admin/login')` when there are none.
**Where**: `src/lib/auth.ts`
**Depends on**: T8
**Reuses**: `src/lib/supabase/server.ts`
**Requirement**: GAL-09, GAL-36

**Done when**:

- [x] Tests: signed out → redirect to `/admin/login`; signed in → returns the user id
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add requireArtisan access helper`

---

### T10: Add the session proxy

**What**: `proxy()` builds a server client on the request/response cookies, calls `getClaims()`, forwards the cache headers `setAll` hands back, and redirects `/admin/*` (except `/admin/login`) to `/admin/login` without claims; `matcher: ['/admin/:path*']`.
**Where**: `src/proxy.ts`
**Depends on**: T9
**Reuses**: -
**Requirement**: GAL-09

**Done when**:

- [x] Tests: `/admin` signed out → 307 to `/admin/login`; `/admin/pecas/nova` signed out → same; `/admin/login` signed out → passes; `/admin` signed in → passes
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): protect /admin with the session proxy`

---

### T11: Write the cached public read

**What**: `getPecasPublic()` with `'use cache'`, `cacheTag('pecas')`, `cacheLife('hours')`, reading through `publicClient()` and `listPecas`; a failed read throws so it is never cached.
**Where**: `src/lib/pecas/queries.ts`
**Depends on**: T10
**Reuses**: `listPecas`, `publicClient`
**Requirement**: GAL-01, GAL-05, GAL-24

**Done when**:

- [x] Tests (cache functions mocked): returns pieces newest first; tags `pecas`; throws on a Supabase error
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add cached public piece read`

---

### T12: Build the piece card

**What**: Card with `next/image` photo (alt = name), name, description as text, and "Quero essa peça" linking to `whatsappHref(nome)` with `target="_blank"` and `rel="noopener"`.
**Where**: `src/components/Gallery/PecaCard.tsx`
**Depends on**: T11
**Reuses**: `whatsappHref`, palette tokens
**Requirement**: GAL-01, GAL-02, GAL-03, GAL-37

**Done when**:

- [x] Tests for each named criterion, including a name with `<b>` and quotes rendered as text
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add piece card`

---

### T13: Build the gallery

**What**: `<Gallery>` renders one `PecaCard` per piece in the given order, "Novas peças em breve." when empty, and the GAL-05 message when given `error`.
**Where**: `src/components/Gallery/Gallery.tsx`
**Depends on**: T12
**Reuses**: `PecaCard`
**Requirement**: GAL-01, GAL-04, GAL-05

**Done when**:

- [x] Tests: three pieces → three cards in order; empty; error
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add gallery grid`

---

### T14: Add "Peças" to the header

**What**: Add "Peças" → `/pecas`; change the section links to `/#sobre`, `/#como-funciona`, `/#contato`; update the Header tests and keep the landing e2e nav test green.
**Where**: `src/components/Header/Header.tsx`
**Depends on**: T13
**Reuses**: `Header.test.tsx`, `e2e/landing.spec.ts`
**Requirement**: GAL-06, GAL-07

**Done when**:

- [x] Header tests assert the four hrefs
- [x] Gate check passes: `npx vitest run && npx playwright test`

**Tests**: e2e
**Gate**: full
**Commit**: `feat(pecas): add Peças to the header menu`

---

### T15: Add the fake Supabase HTTP server for Playwright

**What**: A Node HTTP server answering `GET /rest/v1/pecas` with fixture rows (or 500 when started with `FAKE_SUPABASE_FAIL=1`) and serving fixture photos under `/storage/v1/object/public/pecas/`; `playwright.config.ts` starts it before `next build && next start` and passes its URL as `NEXT_PUBLIC_SUPABASE_URL`.
**Where**: `e2e/fake-supabase.mjs`
**Depends on**: T14
**Reuses**: `playwright.config.ts`
**Requirement**: GAL-08

**Done when**:

- [x] The landing e2e suite passes with the new config
- [x] Gate check passes: `npx vitest run && npx playwright test`

**Tests**: e2e
**Gate**: full
**Commit**: `test(pecas): add fake Supabase HTTP server for e2e`

---

### T16: Build the /pecas page

**What**: Page with Header, a heading, `<Gallery>` fed by `getPecasPublic()` (catching a failure into `error`), Footer, and metadata title "Peças · Ponto Vê Ateliê".
**Where**: `src/app/pecas/page.tsx`
**Depends on**: T15
**Reuses**: Header, Footer, Gallery, `getPecasPublic`
**Requirement**: GAL-01, GAL-06, GAL-07, GAL-08

**Done when**:

- [x] `e2e/pecas.spec.ts`: cards in order with photos; "Quero essa peça" href; "Sobre" goes to `/#sobre`; no horizontal scroll at 1280 and 390
- [x] Gate check passes: `npx vitest run && npx playwright test`

**Tests**: e2e
**Gate**: full
**Commit**: `feat(pecas): add the /pecas gallery page`

---

### T17: Write the sign-in and sign-out actions

**What**: `signIn(prev, formData)` calls `signInWithPassword`, redirects to `/admin` or returns `{ error: "E-mail ou senha incorretos." }`; `signOut()` signs out and redirects to `/admin/login`.
**Where**: `src/app/admin/actions.ts`
**Depends on**: T16
**Reuses**: server client
**Requirement**: GAL-10, GAL-11, GAL-12

**Done when**:

- [x] Tests with the fake: right password → redirect `/admin`; wrong → the message, no redirect; signOut → session gone and redirect `/admin/login`
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add sign-in and sign-out actions`

---

### T18: Add the admin layout

**What**: `/admin` layout with `metadata.robots = { index: false, follow: false }`, Header and Footer around the admin content.
**Where**: `src/app/admin/layout.tsx`
**Depends on**: T17
**Reuses**: Header, Footer
**Requirement**: GAL-14

**Done when**:

- [x] Test asserts the robots metadata
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add noindex admin layout`

---

### T19: Build the login form and page

**What**: `LoginForm` (client, `useActionState(signIn)`): "E-mail", "Senha", "Entrar", the error text; `/admin/login` page renders it.
**Where**: `src/components/admin/LoginForm.tsx`
**Depends on**: T18
**Reuses**: `signIn`
**Requirement**: GAL-10, GAL-11

**Done when**:

- [x] Tests: fields and button render; an action returning the error shows "E-mail ou senha incorretos."
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add admin login page`

---

### T20: Write the save action

**What**: `savePeca({ id?, nome, descricao, fotoPath? })`: `requireArtisan()`, `validatePeca` on the text, insert or update, delete the replaced photo after an update with a new one, `updateTag('pecas')`, redirect `/admin?ok=salva` or `?ok=atualizada`; returns `{ error: "Não foi possível salvar. Tente novamente." }` on a Supabase error with the row unchanged.
**Where**: `src/app/admin/actions.ts`
**Depends on**: T19
**Reuses**: repo, rules, `requireArtisan`
**Requirement**: GAL-13, GAL-17, GAL-24, GAL-26, GAL-27, GAL-28, GAL-29, GAL-36

**Done when**:

- [x] Tests with the fake for each named criterion, including no session → redirect and nothing written
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add save piece action`

---

### T21: Write the remove action

**What**: `removePeca(id)`: `requireArtisan()`, delete the row, then the photo, `updateTag('pecas')`, redirect `/admin?ok=removida`; returns `{ error: "Não foi possível remover. Tente novamente." }` on failure with the piece kept.
**Where**: `src/app/admin/actions.ts`
**Depends on**: T20
**Reuses**: repo, `requireArtisan`
**Requirement**: GAL-13, GAL-31, GAL-33

**Done when**:

- [x] Tests with the fake: removes row and photo; failure keeps both; no session → redirect and nothing removed
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add remove piece action`

---

### T22: Build the piece form

**What**: Client form "Nome" (maxLength 80), "Descrição" (maxLength 600), "Foto" (`accept="image/jpeg,image/png,image/webp"`), "Salvar"; validates with `validatePeca`; uploads the photo with the browser client, calls `savePeca`, removes the uploaded photo when the action returns an error; "Salvando…" and disabled while saving; in edit mode shows the current photo and fills the text. Upload and action are injected props so tests use fakes.
**Where**: `src/components/admin/PecaForm.tsx`
**Depends on**: T21
**Reuses**: `validatePeca`, `fotoPath`, `savePeca`
**Requirement**: GAL-17, GAL-18, GAL-19, GAL-20, GAL-21, GAL-22, GAL-23, GAL-25, GAL-28

**Done when**:

- [x] Tests for each named criterion, the rollback included
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add piece form`

---

### T23: Build the remove confirmation

**What**: "Remover" opens a `<dialog>` asking `Remover a peça "<nome>"? Isso não pode ser desfeito.` with "Remover" and "Cancelar"; confirm calls `removePeca`; an error result shows its message.
**Where**: `src/components/admin/RemovePeca.tsx`
**Depends on**: T22
**Reuses**: `removePeca`
**Requirement**: GAL-30, GAL-31, GAL-32, GAL-33

**Done when**:

- [x] Tests: question text; confirm calls the action with the id; cancel calls nothing and closes; error shown
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add remove confirmation`

---

### T24: Build the admin piece list

**What**: `<AdminList pecas ok>`: one row per piece with photo, name, "Editar" (→ `/admin/pecas/<id>/editar`) and `RemovePeca`; "Nova peça" link; "Nenhuma peça cadastrada ainda." when empty; "Peça salva.", "Peça atualizada." or "Peça removida." for `ok`; "Sair" button bound to `signOut`.
**Where**: `src/components/admin/AdminList.tsx`
**Depends on**: T23
**Reuses**: `RemovePeca`, `signOut`
**Requirement**: GAL-12, GAL-15, GAL-16, GAL-17, GAL-26, GAL-31

**Done when**:

- [x] Tests for each named text and control
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add admin piece list`

---

### T25: Build the /admin page

**What**: Page that, behind `<Suspense>`, calls `requireArtisan()`, `listPecas` with the server client and renders `<AdminList>` with `searchParams.ok`.
**Where**: `src/app/admin/page.tsx`
**Depends on**: T24
**Reuses**: AdminList, repo, `requireArtisan`
**Requirement**: GAL-15

**Done when**:

- [x] Build gate passes

**Tests**: none
**Gate**: build
**Commit**: `feat(pecas): add /admin page`

---

### T26: Build the new-piece page

**What**: `/admin/pecas/nova` renders `<PecaForm mode="create">` behind `<Suspense>` after `requireArtisan()`, wired to the browser upload and `savePeca`.
**Where**: `src/app/admin/pecas/nova/page.tsx`
**Depends on**: T25
**Reuses**: PecaForm
**Requirement**: GAL-17

**Done when**:

- [x] Build gate passes

**Tests**: none
**Gate**: build
**Commit**: `feat(pecas): add new piece page`

---

### T27: Build the edit-piece page

**What**: `/admin/pecas/[id]/editar` loads the piece with `getPeca` after `requireArtisan()` (unknown id → `notFound()`) and renders `<PecaForm mode="edit">`.
**Where**: `src/app/admin/pecas/[id]/editar/page.tsx`
**Depends on**: T26
**Reuses**: PecaForm, repo
**Requirement**: GAL-25

**Done when**:

- [x] Build gate passes

**Tests**: none
**Gate**: build
**Commit**: `feat(pecas): add edit piece page`

---

### T28: Write the keep-alive script

**What**: `scripts/supabase-keepalive.sh` runs `curl --fail --silent --show-error` on `$SUPABASE_URL/rest/v1/pecas?select=id&limit=1` with `apikey` and `Authorization` headers from `$SUPABASE_PUBLISHABLE_KEY`; exits non-zero on any failure or missing variable.
**Where**: `scripts/supabase-keepalive.sh`
**Depends on**: T27
**Reuses**: -
**Requirement**: GAL-34, GAL-35

**Done when**:

- [x] `scripts/supabase-keepalive.test.ts` (node env, local HTTP server): 200 → exit 0 and the request carried the key; 500 → non-zero; unreachable URL → non-zero
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `feat(pecas): add Supabase keep-alive script`

---

### T29: Schedule the keep-alive workflow

**What**: `.github/workflows/supabase-keepalive.yml`: `schedule: - cron: "0 12 */3 * *"` and `workflow_dispatch`; runs the script with secrets `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.
**Where**: `.github/workflows/supabase-keepalive.yml`
**Depends on**: T28
**Reuses**: `scripts/supabase-keepalive.sh`
**Requirement**: GAL-34

**Done when**:

- [x] Test reads the workflow: the cron, the manual trigger, the script step and both secrets
- [x] Gate check passes: `npx vitest run`

**Tests**: unit
**Gate**: quick
**Commit**: `ci(pecas): schedule the Supabase keep-alive every 3 days`

---

### T30: Add "Ver peças" to the hero

**What**: A third hero button "Ver peças" (`next/link` → `/pecas`, `btn btn-outline` style) after "Ver no Instagram", visible at every width; extend the landing text-parity test's explicit additions with "Ver peças" (AD-005).
**Where**: `src/components/Hero/Hero.tsx`
**Depends on**: T29
**Reuses**: `.btn` styles in `src/app/globals.css`, `e2e/landing.spec.ts`
**Requirement**: GAL-38, GAL-39

**Done when**:

- [x] Hero unit test: "Ver peças" links to `/pecas`
- [x] e2e: at 390 and 1280 the button is visible; using it opens `/pecas`
- [x] Gate check passes: `npx vitest run && npx playwright test`

**Tests**: e2e
**Gate**: full
**Commit**: `feat(landing): add Ver peças to the hero`

---

### T31: Link the logo to the home page

**What**: The header logo links to `/` (`next/link`); the Header test expects `/`; the landing e2e "logo scrolls to the top" keeps passing on `/`.
**Where**: `src/components/Header/Header.tsx`
**Depends on**: T30
**Reuses**: `Header.test.tsx`, `e2e/pecas.spec.ts`
**Requirement**: GAL-40

**Done when**:

- [x] Header unit test: logo links to `/`
- [x] e2e: from `/pecas` the logo opens `/`
- [x] Gate check passes: `npm run build && npx tsc --noEmit && npm run lint && npx vitest run && npx playwright test`

**Tests**: e2e
**Gate**: full
**Commit**: `feat(pecas): link the logo to the home page`

---

## Checks

**C1** - `/pecas` shows one card per piece, newest first, with photo, name and description (GAL-01, AC 1)
Proof: run e2e | ✓ [desktop] pecas.spec.ts shows one card per piece newest first

**C2** - The gallery renders the given pieces in order with photo, name and description (GAL-01, AC 1)
Proof: run unit | ✓ Gallery > renders one card per piece in the given order

**C3** - `listPecas` returns pieces newest first even when Supabase returns them unordered (GAL-01, AC 1)
Proof: run unit | ✓ repo > listPecas returns pieces newest first

**C4** - Each card photo's alt text is the piece name (GAL-02, AC 2)
Proof: run unit | ✓ PecaCard > photo alt is the piece name

**C5** - "Quero essa peça" opens `https://wa.me/5577998008300?text=` + the encoded `Olá! Tenho interesse na peça "<nome>".` in a new tab with `rel="noopener"` (GAL-03, AC 3)
Proof: run unit | ✓ PecaCard > Quero essa peça opens WhatsApp with the piece name in a new tab

**C6** - `whatsappHref` encodes accents, quotes and spaces of the name (GAL-03, AC 3)
Proof: run unit | ✓ rules > whatsappHref encodes the message with the piece name

**C7** - With no pieces, `/pecas` shows "Novas peças em breve." (GAL-04, AC 4)
Proof: run unit | ✓ Gallery > shows Novas peças em breve. when empty

**C8** - When Supabase fails, the gallery shows "Não foi possível carregar as peças agora. Tente novamente mais tarde." and no cards (GAL-05, AC 5)
Proof: run unit | ✓ pecas page > shows the load error when Supabase fails

**C9** - A failed public read throws instead of returning an empty list (GAL-05, AC 5)
Proof: run unit | ✓ queries > getPecasPublic throws when Supabase fails

**C10** - The header shows "Peças" linking to `/pecas` (GAL-06, AC 6)
Proof: run unit | ✓ Header > Peças links to /pecas

**C11** - On `/pecas`, "Sobre", "Como funciona" and "Contato" point to `/#sobre`, `/#como-funciona`, `/#contato` (GAL-07, AC 7)
Proof: run unit | ✓ Header > section links point to the home page sections

**C12** - From `/pecas`, "Sobre" opens the home page at the Sobre section (GAL-07, AC 7)
Proof: run e2e | ✓ [desktop] pecas.spec.ts Sobre opens the home page section

**C13** - `/pecas` has no horizontal scroll at 1280px (GAL-08, AC 8)
Proof: run e2e | ✓ [desktop] pecas.spec.ts no horizontal scroll

**C14** - `/pecas` has no horizontal scroll at 390px (GAL-08, AC 8)
Proof: run e2e | ✓ [mobile] pecas.spec.ts no horizontal scroll

**C15** - Opening `/admin` or `/admin/pecas/nova` signed out redirects to `/admin/login` (GAL-09, AC 1)
Proof: run unit | ✓ proxy > redirects signed-out admin requests to /admin/login

**C16** - `requireArtisan` redirects to `/admin/login` without a session (GAL-09, AC 1)
Proof: run unit | ✓ auth > requireArtisan redirects to /admin/login when signed out

**C17** - Right email and password redirect to `/admin` (GAL-10, AC 2)
Proof: run unit | ✓ actions > signIn with the right password redirects to /admin

**C18** - A wrong password keeps the login page and shows "E-mail ou senha incorretos." (GAL-11, AC 3)
Proof: run unit | ✓ LoginForm > shows E-mail ou senha incorretos. on a failed sign-in

**C19** - `signIn` with a wrong password returns the error and does not redirect (GAL-11, AC 3)
Proof: run unit | ✓ actions > signIn with a wrong password returns the error

**C20** - "Sair" ends the session and redirects to `/admin/login` (GAL-12, AC 4)
Proof: run unit | ✓ actions > signOut ends the session and redirects to /admin/login

**C21** - `savePeca` without a session writes nothing (GAL-13, AC 5)
Proof: run unit | ✓ actions > savePeca without a session writes nothing

**C22** - `removePeca` without a session removes nothing (GAL-13, AC 5)
Proof: run unit | ✓ actions > removePeca without a session removes nothing

**C23** - On the real project, an anonymous insert into `pecas` and an anonymous upload to the bucket are refused (GAL-13, AC 5)
Proof: walk - with the publishable key and no session, `insert` into `pecas` and `upload` to `pecas` both return an RLS error and nothing appears in the dashboard

**C24** - Every `/admin` page is `noindex` (GAL-14, AC 6)
Proof: run unit | ✓ admin layout > metadata robots is noindex

**C25** - The admin list shows each piece newest first with photo, name, "Editar" and "Remover" (GAL-15, AC 1)
Proof: run unit | ✓ AdminList > lists each piece with photo, name, Editar and Remover

**C26** - With no pieces, `/admin` shows "Nenhuma peça cadastrada ainda." (GAL-16, AC 2)
Proof: run unit | ✓ AdminList > shows Nenhuma peça cadastrada ainda. when empty

**C27** - Saving a new piece stores row and photo path and redirects to `/admin?ok=salva` (GAL-17, AC 3)
Proof: run unit | ✓ actions > savePeca creates the piece and redirects to /admin?ok=salva

**C28** - `/admin?ok=salva` shows "Peça salva." (GAL-17, AC 3)
Proof: run unit | ✓ AdminList > shows Peça salva. after a save

**C29** - Submitting with empty fields stores nothing and shows "Preencha este campo." beside each empty field (GAL-18, AC 4)
Proof: run unit | ✓ PecaForm > shows Preencha este campo. beside each empty field and uploads nothing

**C30** - A GIF photo is refused with "Use uma foto JPG, PNG ou WebP." (GAL-19, AC 5)
Proof: run unit | ✓ PecaForm > refuses a photo that is not JPG, PNG or WebP

**C31** - A 5 MB + 1 byte photo is refused with "A foto deve ter no máximo 5 MB.", a 5 MB photo is accepted (GAL-20, AC 6)
Proof: run unit | ✓ rules > validatePeca refuses a photo over 5 MB and accepts exactly 5 MB

**C32** - "Nome" holds at most 80 characters and "Descrição" at most 600 (GAL-21, AC 7)
Proof: run unit | ✓ rules > validatePeca refuses 81-character names and 601-character descriptions

**C33** - The form inputs cap "Nome" at 80 and "Descrição" at 600 characters (GAL-21, AC 7)
Proof: run unit | ✓ PecaForm > caps Nome at 80 and Descrição at 600 characters

**C34** - When the save action fails after the upload, the uploaded photo is removed, the form keeps its values and shows "Não foi possível salvar. Tente novamente." (GAL-22, AC 8)
Proof: run unit | ✓ PecaForm > removes the uploaded photo and keeps the form when saving fails

**C35** - While saving, "Salvar" is disabled and reads "Salvando…" (GAL-23, AC 9)
Proof: run unit | ✓ PecaForm > disables Salvar and shows Salvando… while saving

**C36** - Saving or removing refreshes the `pecas` cache tag that `/pecas` reads (GAL-24, AC 10)
Proof: run unit | ✓ actions > savePeca and removePeca refresh the pecas cache tag

**C37** - On the real project, a piece saved in `/admin` shows on the next load of `/pecas` (GAL-24, AC 10)
Proof: walk - save a piece in /admin, open /pecas: the new card is first

**C38** - "Editar" shows the form filled with the piece's name, description and current photo (GAL-25, AC 1)
Proof: run unit | ✓ PecaForm > edit mode shows the current name, description and photo

**C39** - Saving a text edit updates the row and redirects to `/admin?ok=atualizada`, which shows "Peça atualizada." (GAL-26, AC 2)
Proof: run unit | ✓ actions > savePeca updates the piece and redirects to /admin?ok=atualizada

**C40** - Saving an edit with a new photo stores the new path and deletes the old file (GAL-27, AC 3)
Proof: run unit | ✓ actions > savePeca with a new photo deletes the old photo

**C41** - Saving an edit with no new photo keeps the current photo (GAL-28, AC 4)
Proof: run unit | ✓ actions > savePeca without a new photo keeps the current photo

**C42** - A failed edit leaves the row and photo as they were and returns "Não foi possível salvar. Tente novamente." (GAL-29, AC 5)
Proof: run unit | ✓ actions > savePeca failure leaves the piece unchanged

**C43** - "Remover" asks `Remover a peça "<nome>"? Isso não pode ser desfeito.` with "Remover" and "Cancelar" (GAL-30, AC 1)
Proof: run unit | ✓ RemovePeca > asks to confirm with the piece name

**C44** - Confirming deletes the row and the photo and redirects to `/admin?ok=removida` (GAL-31, AC 2)
Proof: run unit | ✓ actions > removePeca deletes the piece and its photo

**C45** - `/admin?ok=removida` shows "Peça removida." (GAL-31, AC 2)
Proof: run unit | ✓ AdminList > shows Peça removida. after a removal

**C46** - "Cancelar" closes the question and calls nothing (GAL-32, AC 3)
Proof: run unit | ✓ RemovePeca > Cancelar closes and keeps the piece

**C47** - A failed removal keeps the piece and shows "Não foi possível remover. Tente novamente." (GAL-33, AC 4)
Proof: run unit | ✓ RemovePeca > shows the error when removal fails

**C48** - `removePeca` failure keeps row and photo (GAL-33, AC 4)
Proof: run unit | ✓ actions > removePeca failure keeps the piece

**C49** - The workflow runs on `0 12 */3 * *` and by hand, and runs the keep-alive script with both secrets (GAL-34, AC 1)
Proof: run unit | ✓ keepalive workflow > runs every 3 days with both secrets

**C50** - The script reads one row with the key and exits 0 when Supabase answers 200 (GAL-34, AC 1)
Proof: run unit | ✓ keepalive script > exits 0 and sends the key when Supabase answers

**C51** - The script exits non-zero on a 500 and on an unreachable URL (GAL-35, AC 2)
Proof: run unit | ✓ keepalive script > fails on an error answer or an unreachable URL

**C52** - An expired session on "Salvar" redirects to `/admin/login` and stores nothing (GAL-36, Edge 1)
Proof: run unit | ✓ actions > savePeca with an expired session redirects to /admin/login

**C54** - "Ver peças" in the hero links to `/pecas` (GAL-38, AC 1)
Proof: run unit | ✓ Hero > Ver peças links to /pecas

**C55** - Using "Ver peças" on `/` at 390px opens `/pecas` (GAL-38, AC 1)
Proof: run e2e | ✓ [mobile] landing.spec.ts Ver peças opens the gallery

**C56** - "Ver peças" is visible at 1280px (GAL-39, AC 2)
Proof: run e2e | ✓ [desktop] landing.spec.ts Ver peças is visible

**C57** - "Ver peças" is visible at 390px (GAL-39, AC 2)
Proof: run e2e | ✓ [mobile] landing.spec.ts Ver peças is visible

**C58** - The logo links to `/` (GAL-40, AC 3)
Proof: run unit | ✓ Header > logo links to the home page

**C59** - From `/pecas` the logo opens the home page (GAL-40, AC 3)
Proof: run e2e | ✓ [desktop] pecas.spec.ts logo opens the home page

**C60** - On the real project, replacing a piece's photo and removing a piece delete the old file from bucket `pecas` (GAL-27, AC 3; GAL-31, AC 2)
Proof: walk - replace a photo and remove a piece in /admin, then list bucket pecas in the dashboard: the old files are gone

**C61** - With an expired session, "Salvar" goes to `/admin/login` without uploading or saving (GAL-36, Edge 1)
Proof: run unit | ✓ PecaForm > sends an expired session to /admin/login without uploading

**C53** - Quotes, `<b>` and line breaks in a name or description show as text on the card and in the WhatsApp message (GAL-37, Edge 2)
Proof: run unit | ✓ PecaCard > renders markup in name and description as text

---

## Handoff

**Settled mid-build:** 2026-12-04 - execution mode: user chose sub-agents ("Quero fazer com sub-agentes, me informe como seria essa execução"); batches B1-B4 above. Tasks approved later the same day. 2026-12-05 - landing text-parity test: user chose "Ajustar o teste (Recomendado)" (fixed in 02835a4). Over-limit messages: user chose "Use no máximo 80/600 caracteres." (Recomendado).
**Dispatched:** B1 (T1-T5, sonnet) at 8d7e8b1 - sent 2026-12-04, returned 2026-12-04 at b29cf91 (46 vitest pass); B2 (T6-T11, sonnet) at 9210c73 - sent 2026-12-05, returned at f61a612 (75 vitest pass); B3 (T12-T19, haiku) at f61a612 - sent 2026-12-05, returned at 716fe2a (89 vitest, 27 playwright + 1 skipped on mobile); B4 (T20-T27, opus) at 919f947 - sent 2026-12-05, returned at 3eeb0c5 (128 vitest, 27 playwright + 1 skipped); B5 (T28-T31, haiku) at 25fd823 - sent 2026-12-05, returned at 511c553 (133 vitest, 33 playwright + 1 skipped); check_proofs 62 pass at f13cb35; Verifier (opus) at f13cb35 - sent 2026-12-05, returned FAIL at 9b81022 (F1-F6); fix pass (sonnet, F1-F5) at 9b81022 - sent 2026-12-05, returned at 57e6f1a (F1-F5 closed; vitest 138, playwright 33 + 1 skipped; round 2 check_proofs 64 pass)
**Walked:** 2026-12-05 on the real project (rdiqcbxeblcdvgthvrnq), `npm run dev` with `.env.local`. C23 - orchestrator, publishable key, no session: insert into `pecas` 401 `42501` row-level security, upload to bucket `pecas` 403 AccessDenied; select 200 `[]` and bucket list `[]` after (anonymous update/delete returned `[]` on an empty table - not conclusive, outside C23's claim). C37 - user: logged in as the artisan, saved a piece, it showed on `/pecas` ("Todos os passos deram certo, consegui logar com a conta, cadastrar a peça, editar e apagar, tudo certo."). C60 - user replaced the photo and removed the piece; orchestrator then listed bucket `pecas` and table `pecas` with the publishable key: both `[]`, so the first photo (replaced) and the second (removed) were deleted. Found on the walk and fixed: Next "Blocking Route" warning (Date.now() in getClaims during prerender) - 18d8158; remove dialog drawn top-right instead of centered - 05a8569.

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3 → Phase 4 → Phase 5 → Phase 6 → Phase 7

Phase 1:  T1 → T2 → T3 → T4 → T5
Phase 2:  T6 → T7 → T8 → T9 → T10 → T11
Phase 3:  T12 → T13 → T14 → T15 → T16
Phase 4:  T17 → T18 → T19
Phase 5:  T20 → T21 → T22 → T23 → T24 → T25 → T26 → T27
Phase 6:  T28 → T29
Phase 7:  T30 → T31
```
