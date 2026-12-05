# Galeria de Peças Design

**Spec**: `.specs/features/galeria-pecas/spec.md`
**Status**: Approved 2026-12-04 - user: "Design aprovado, seguimos para as tasks"

Constraints: AD-001 (Next.js App Router, static where possible), AD-002 (Supabase for data, photos and login). `next.config.mjs` has `cacheComponents: true`, so every request-time read (cookies, session) sits behind `<Suspense>` and shared data is cached with `'use cache'` + `cacheTag`.

---

## Approaches

All three deliver the same spec. They differ in how the photo reaches Supabase.

| | A. Photo straight to Storage, text through a Server Action (recommended) | B. Everything through a Server Action | C. Everything from the browser |
| --- | --- | --- | --- |
| Photo path | Browser → Supabase Storage, with the artisan's session; RLS and the bucket's own size/type limits enforce the rules | Browser → Next server → Storage | Browser → Storage |
| Text and row | Server Action re-checks the session and the text, writes the row, refreshes `/pecas` (`updateTag`) | Same action | Browser writes the row; a route handler refreshes `/pecas` |
| 5 MB photos | Fine: the photo never passes through Next | Needs `serverActions.bodySizeLimit` raised to 6 MB, and Vercel functions cap request bodies at 4.5 MB, so 5 MB photos fail there | Fine |
| Failure cleanup (GAL-22) | Browser deletes the uploaded photo when the action fails | Server does it in one place | Browser does it |
| Verdict | Works on any host; server keeps the last word on text and cache | Simplest code, breaks on Vercel | Least server code, but the browser decides when `/pecas` refreshes |

**Chosen: A.** User: "A: Navegador → Storage (Recomendado)".

---

## Architecture Overview (approach A)

```mermaid
sequenceDiagram
    actor A as Artesã
    participant F as PecaForm (client)
    participant S as Supabase Storage
    participant SA as savePeca (Server Action)
    participant DB as Supabase Postgres
    participant C as Next cache (tag "pecas")
    A->>F: Nome, Descrição, Foto, "Salvar"
    F->>F: validatePeca (GAL-18..21)
    F->>S: upload <uuid>.<ext> to bucket pecas (session, RLS)
    S-->>F: path
    F->>SA: {id?, nome, descricao, fotoPath?}
    SA->>SA: requireArtisan() + validatePeca
    SA->>DB: insert / update (RLS: authenticated)
    SA->>S: delete old photo (edit with new photo)
    SA->>C: updateTag("pecas")
    SA-->>F: redirect /admin?ok=salva
    Note over F,S: action fails → F deletes the new photo, keeps the form, shows the error
```

```mermaid
flowchart LR
    V[Visitante] --> P["/pecas page (static shell)"]
    P --> G["getPecasPublic() 'use cache' + cacheTag('pecas')"]
    G --> DB[(pecas table, anon read)]
    P --> IMG[(bucket pecas, public URLs)]
    GH[GitHub Action every 3 days] --> K[scripts/supabase-keepalive.sh] --> DB
    X[proxy.ts on /admin/*] -->|no session| L["/admin/login"]
```

Visitors never touch the session: `/pecas` reads with a cookie-less client inside `'use cache'`, so it is served from the cache and refreshed only when the artisan saves or removes (`updateTag("pecas")`) or when the cache life expires (`hours`).

---

## Code Reuse Analysis

### Existing Components to Leverage

| Component | Location | How to Use |
| --- | --- | --- |
| Header | `src/components/Header/Header.tsx` | Add "Peças" → `/pecas`; anchors become `/#sobre`, `/#como-funciona`, `/#contato` (GAL-06, GAL-07) |
| Footer | `src/components/Footer/Footer.tsx` | Reused on `/pecas` and `/admin` |
| Palette tokens, fonts, `.container` | `src/app/globals.css`, `src/app/layout.tsx` | All new screens use them |
| WhatsApp number | `src/components/Contact/Contact.tsx` (`wa.me/5577998008300`) | Extract to `src/lib/contact.ts` and reuse in the card button |
| Test setup | `vitest.config.mts`, `playwright.config.ts` (1280 and 390 projects) | Same runners; Playwright gets Supabase env and a global setup |

### Integration Points

| System | Integration Method |
| --- | --- |
| Supabase Postgres | `@supabase/supabase-js` via `@supabase/ssr`; table `public.pecas` with RLS |
| Supabase Storage | Public bucket `pecas`, 5 MB limit, JPEG/PNG/WebP only, writes for `authenticated` |
| Supabase Auth | Email + password; sign-up disabled; session in cookies refreshed by `src/proxy.ts` (`getClaims()`) |
| Next cache | `cacheTag("pecas")` on the public read, `updateTag("pecas")` in every mutating action |
| GitHub Actions | `.github/workflows/supabase-keepalive.yml`, cron every 3 days, secrets `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` |

---

## Components

### Database and bucket (migration)

- **Purpose**: The table, bucket and access rules, as code.
- **Location**: `supabase/migrations/<timestamp>_pecas.sql`, `supabase/config.toml` (`enable_signup = false`)
- **Interfaces**: table `pecas(id uuid pk default gen_random_uuid(), nome text check (char_length(nome) between 1 and 80), descricao text check (char_length(descricao) between 1 and 600), foto_path text not null, created_at timestamptz default now(), updated_at timestamptz default now())`; RLS: `select` to `anon, authenticated`; `insert/update/delete` to `authenticated`. Bucket `pecas`: `public = true`, `file_size_limit = 5242880`, `allowed_mime_types = {image/jpeg,image/png,image/webp}`; `storage.objects` select/insert/update/delete policies to `authenticated` (select lives in `20261205000000_pecas_storage_select.sql`; Storage needs it to delete files) with `bucket_id = 'pecas'`.
- **Dependencies**: Supabase CLI (`supabase` dev dependency)
- **Reuses**: -

### Supabase clients

- **Purpose**: One way to reach Supabase per context.
- **Location**: `src/lib/supabase/server.ts` (`createServerClient`, cookies `getAll/setAll`), `src/lib/supabase/browser.ts` (`createBrowserClient`), `src/lib/supabase/public.ts` (cookie-less client for cached public reads)
- **Interfaces**: `createClient(): Promise<SupabaseClient>` (server), `createClient(): SupabaseClient` (browser), `publicClient(): SupabaseClient`
- **Dependencies**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

### Session proxy and access layer

- **Purpose**: Refresh the session and keep `/admin` closed to visitors.
- **Location**: `src/proxy.ts` (matcher `/admin/:path*`, skips `/admin/login`; `getClaims()`; no claims → redirect `/admin/login`), `src/lib/auth.ts`
- **Interfaces**: `requireArtisan(): Promise<{ id: string }>` - reads claims, `redirect('/admin/login')` when absent; called by every admin page and every Server Action (GAL-09, GAL-36)
- **Dependencies**: server client

### Piece rules

- **Purpose**: The rules the screens show, in plain functions.
- **Location**: `src/lib/pecas/rules.ts`
- **Interfaces**:
  - `validatePeca(input: { nome: string; descricao: string; foto?: { type: string; size: number } }, mode: "create" | "edit"): Partial<Record<"nome" | "descricao" | "foto", string>>` - the pt-BR messages of GAL-18..21; photo required only on create (GAL-28)
  - `whatsappHref(nome: string): string` - GAL-03
  - `fotoPath(id: string, mime: string): string` - `<uuid>.<ext>`, the object path inside bucket `pecas`
- **Dependencies**: none

### Piece repository

- **Purpose**: Every read and write of pieces and photos.
- **Location**: `src/lib/pecas/repo.ts`
- **Interfaces**: `listPecas(db): Promise<Peca[]>` (newest first), `getPeca(db, id)`, `insertPeca(db, input)`, `updatePeca(db, id, input)`, `deletePeca(db, id)`, `uploadFoto(db, path, file)`, `removeFoto(db, path)`, `fotoUrl(path): string`
- **Dependencies**: a `SupabaseClient`

### Public gallery

- **Purpose**: `/pecas` for visitors.
- **Location**: `src/app/pecas/page.tsx`, `src/lib/pecas/queries.ts` (`getPecasPublic()` with `'use cache'`, `cacheTag("pecas")`, `cacheLife("hours")`; a failed read throws, so it is never cached), `src/components/Gallery/Gallery.tsx`, `src/components/Gallery/PecaCard.tsx`
- **Interfaces**: `<Gallery pecas={Peca[]} />`; the page catches a failed read and renders the GAL-05 message; empty list → GAL-04 text
- **Rendering**: the page's shell (Header, heading, Footer) is static; the gallery is an async child behind `<Suspense>` that calls `await connection()` before `getPecasPublic()`. The build never needs Supabase, and a failed read is never baked into the static shell; successful reads still come from the `pecas`-tagged cache. (Added 2026-12-05 before B3: without it the build would prerender the gallery with no Supabase reachable.)
- **Reuses**: Header, Footer, `whatsappHref`, `next/image` (`remotePatterns` from the Supabase URL)

### Admin screens

- **Purpose**: Login, list, create, edit, remove.
- **Location**: `src/app/admin/layout.tsx` (`robots: { index: false }`, GAL-14), `admin/login/page.tsx` + `LoginForm`, `admin/page.tsx` (list behind `<Suspense>`, flash text from `?ok=salva|atualizada|removida`), `admin/pecas/nova/page.tsx`, `admin/pecas/[id]/editar/page.tsx`, `src/components/admin/PecaForm.tsx`, `src/components/admin/RemovePeca.tsx` (native `<dialog>` confirm)
- **Interfaces** (Server Actions in `src/app/admin/actions.ts`): `signIn(prev, formData)`, `signOut()`, `savePeca({ id?, nome, descricao, fotoPath? }): Promise<{ error: string } | never>`, `removePeca(id): Promise<{ error: string } | never>`
- **Dependencies**: server client, browser client (photo upload only), rules, repo

### Keep-alive

- **Purpose**: Stop the free project pausing.
- **Location**: `scripts/supabase-keepalive.sh` (`curl --fail` on `/rest/v1/pecas?select=id&limit=1` with the publishable key), `.github/workflows/supabase-keepalive.yml` (`schedule: cron "0 12 */3 * *"`, `workflow_dispatch`)

---

## Data Models

```typescript
interface Peca {
  id: string          // uuid
  nome: string        // 1-80
  descricao: string   // 1-600
  fotoPath: string    // object path in bucket "pecas"
  createdAt: string   // ISO, sort key (newest first)
  updatedAt: string
}
```

---

## Error Handling Strategy

| Error Scenario | Handling | User Impact |
| --- | --- | --- |
| Supabase down on `/pecas` | Read throws (not cached); page catches | "Não foi possível carregar as peças agora. Tente novamente mais tarde." (GAL-05) |
| Wrong login | `signInWithPassword` error | "E-mail ou senha incorretos." (GAL-11) |
| Photo upload fails | Nothing stored | "Não foi possível salvar. Tente novamente." |
| Row write fails after upload | Browser removes the new photo | Form kept, same message (GAL-22) |
| Edit fails | Old row and photo untouched; new photo removed | Form kept, same message (GAL-29) |
| Remove fails | Row kept; photo deleted only after the row | "Não foi possível remover. Tente novamente." (GAL-33) |
| Session expired | `requireArtisan()` redirects before any write | Lands on `/admin/login` (GAL-36) |
| Request without session hits Supabase | RLS refuses | Nothing changes (GAL-13) |

---

## Risks & Concerns

| Concern | Location (file:line) | Impact | Mitigation |
| --- | --- | --- | --- |
| Header anchors are page-relative (`#sobre`) | `src/components/Header/Header.tsx:11-13` | On `/pecas` they go nowhere | Change to `/#sobre` etc. (GAL-07); update the landing tests that assert hrefs |
| WhatsApp number hard-coded in one component | `src/components/Contact/Contact.tsx` | Two copies would drift | Move to `src/lib/contact.ts` |
| 1 GB free storage, photos up to 5 MB | bucket `pecas` | ~200 full-size photos fill it | Old photos deleted on edit/remove (GAL-27, GAL-31); resizing before upload left for later |
| Session cookies cached by a CDN | `src/proxy.ts` | One user sees another's session | Apply the `Cache-Control` headers `setAll` hands back, as Supabase's guide says; admin pages read cookies, so they are never in the static shell |
| Publishable key naming | env | Older projects show "anon key" | Same variable takes either key |
| RLS policies and bucket limits have no automated test (user chose fakes only) | `supabase/migrations/*_pecas.sql` | A wrong policy would let anyone write, or block the artisan | Actions re-check the session (tested); the photo type/size rules are also enforced in tested code; a manual checklist runs on the real project before launch |

---

## Test strategy

User chose "Não, só fakes" over a local Supabase in Docker (AD-003). Supabase is replaced by fakes in every automated test; what only the real service can prove is checked by hand in the user's project.

| Layer | Tool | Covers |
| --- | --- | --- |
| Rules | Vitest | GAL-03, 18-21, 28, newest-first sort (`sortNewestFirst`, applied in `listPecas` so the order rule runs in tested code) |
| Repository | Vitest with an in-memory fake `SupabaseClient` (`src/test/fakeSupabase.ts`: `from('pecas')` select/insert/update/delete, `storage.from('pecas')` upload/remove, `auth.getClaims`/`signInWithPassword`/`signOut`, each able to fail on demand) | ordering, photo cleanup on edit/remove (GAL-27, 31), failure paths (GAL-22, 29, 33) |
| Server Actions and proxy | Vitest, `@/lib/supabase/server` mocked to return the fake; `next/navigation` and `next/cache` mocked | GAL-09, 10, 11, 12, 13 (action refuses without session), 17, 24 (`updateTag("pecas")` called), 26, 36 |
| Components | Vitest + Testing Library, actions injected | GAL-01, 02, 04, 05, 15, 16, 18-23, 25, 30, 32, 33, 37 |
| `/pecas` end to end | Playwright (1280 and 390) against `next start`, with `NEXT_PUBLIC_SUPABASE_URL` pointed at a tiny fake HTTP server (`e2e/fake-supabase.mjs`, answers `GET /rest/v1/pecas` and serves fixture photos) | GAL-06, 07, 08, 14 |
| Keep-alive | Vitest runs `scripts/supabase-keepalive.sh` against a local fake HTTP server: 200 → exit 0, 500/unreachable → non-zero; and reads the workflow YAML for the 3-day cron | GAL-34, 35 |
| Real Supabase (manual, after the user's go-ahead to `supabase db push`) | Checklist in `supabase/README.md`, run with the user | RLS refusing anonymous writes (GAL-13 at the database), bucket 5 MB and type limits, sign-up disabled |

## Tech Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Photo upload | Browser → Storage directly | Avoids Next/Vercel body limits; bucket enforces size and type server-side |
| Cache refresh | `updateTag("pecas")` in actions | Read-your-own-writes on `/pecas` (GAL-24) |
| Flash messages | `?ok=` query param on `/admin` | No client state to keep across the redirect |
| Remove confirm | Native `<dialog>` | Accessible, no library |
| Order of pieces | Query orders by `created_at desc` and `listPecas` sorts with `sortNewestFirst` | The rule runs in code the fakes reach |
| Schema as code | Supabase CLI migrations in `supabase/` | The user's project is set up by `supabase db push` after a go-ahead |
| Packages | `@supabase/ssr` 0.12.x, `@supabase/supabase-js` 2.x, dev `supabase` CLI 3.x | Current versions on npm (2026-12-04) |
