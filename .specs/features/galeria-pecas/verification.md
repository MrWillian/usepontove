# Galeria de Peças verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at f13cb35 (verified at d4a0c54: `npx vitest run` 133 pass, `npx playwright test` 33 pass and 1 skipped, `next build` passes with the Supabase env unset)
**Verifier**: independent sub-agent (author != verifier)

On the real project the photo files are never deleted: the storage policies have no `select`, and Storage needs `select` and `delete` to remove a file. The fake allows it, so every test stays green. GAL-36 also breaks in the form: an expired session shows the save error instead of the login page. C23 and C37 were not walked.

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `e2e/pecas.spec.ts` `shows one card per piece newest first` | yes - order by `h3`, photo loaded; the description is only checked non-empty (C2 checks the text) |
| C2 | `Gallery.test.tsx` `renders one card per piece in the given order` | yes |
| C3 | `repo.test.ts` `listPecas returns pieces newest first` | yes - an unordered client still comes back newest first |
| C4 | `PecaCard.test.tsx` `photo alt is the piece name` | yes |
| C5 | `PecaCard.test.tsx` `Quero essa peça opens WhatsApp with the piece name in a new tab` | yes - exact href, `target`, `rel` |
| C6 | `rules.test.ts` `whatsappHref encodes the message with the piece name` | partly - the name `Bolsa Mar` has no accent or quote, so the claim's own cases are not in the test (F3) |
| C7 | `Gallery.test.tsx` `shows Novas peças em breve. when empty` | yes |
| C8 | `Gallery.test.tsx` `shows the load error instead of cards` | partly - renders `<Gallery error />` directly; the page's catch and a Supabase that never answers are untested (F4) |
| C9 | `queries.test.ts` `getPecasPublic throws when Supabase fails` | yes |
| C10 | `Header.test.tsx` `Peças links to /pecas` | yes |
| C11 | `Header.test.tsx` `section links point to the home page sections` | yes |
| C12 | `e2e/pecas.spec.ts` `Sobre opens the home page section` (desktop) | yes |
| C13 | `e2e/pecas.spec.ts` `no horizontal scroll` (desktop) | yes |
| C14 | `e2e/pecas.spec.ts` `no horizontal scroll` (mobile) | yes |
| C15 | `proxy.test.ts` `redirects signed-out admin requests to /admin/login` | yes |
| C16 | `auth.test.ts` `requireArtisan redirects to /admin/login when signed out` | yes |
| C17 | `actions.test.ts` `signIn with the right password redirects to /admin` | yes - redirect and the fake's session |
| C18 | `LoginForm.test.tsx` `shows E-mail ou senha incorretos. on a failed sign-in` | yes |
| C19 | `actions.test.ts` `signIn with a wrong password returns the error` | yes |
| C20 | `actions.test.ts` `signOut ends the session and redirects to /admin/login` | yes |
| C21 | `actions.test.ts` `savePeca without a session writes nothing` | yes - rows in the fake unchanged |
| C22 | `actions.test.ts` `removePeca without a session removes nothing` | yes - rows and file unchanged |
| C23 | walk - anonymous insert and upload refused on the real project | yes - walked 2026-12-05: insert 401 `42501` row-level security, upload 403 AccessDenied, table and bucket empty after (9fdd2db) |
| C24 | `layout.test.tsx` `metadata robots is noindex` | yes |
| C25 | `AdminList.test.tsx` `lists each piece with photo, name, Editar and Remover` | yes |
| C26 | `AdminList.test.tsx` `shows Nenhuma peça cadastrada ainda. when empty` | yes |
| C27 | `actions.test.ts` `savePeca creates the piece and redirects to /admin?ok=salva` | yes - trimmed row and path in the fake |
| C28 | `AdminList.test.tsx` `shows Peça salva. after a save` | yes |
| C29 | `PecaForm.test.tsx` `shows Preencha este campo. beside each empty field and uploads nothing` | yes - three messages tied by `aria-describedby`, no upload, no save |
| C30 | `PecaForm.test.tsx` `refuses a photo that is not JPG, PNG or WebP` | yes |
| C31 | `rules.test.ts` `validatePeca refuses a photo over 5 MB and accepts exactly 5 MB` | yes - both sides of the bound; matches the bucket's 5242880 |
| C32 | `rules.test.ts` `validatePeca refuses 81-character names and 601-character descriptions` | yes - 80/600 pass, 81/601 fail with the exact texts |
| C33 | `PecaForm.test.tsx` `caps Nome at 80 and Descrição at 600 characters` | yes |
| C34 | `PecaForm.test.tsx` `removes the uploaded photo and keeps the form when saving fails` | yes - the bucket fake is empty afterwards |
| C35 | `PecaForm.test.tsx` `disables Salvar and shows Salvando… while saving` | yes |
| C36 | `actions.test.ts` `savePeca and removePeca refresh the pecas cache tag` | yes - a spy call; GAL-24 itself rests on C37 |
| C37 | walk - a saved piece shows first on the next `/pecas` load | yes - walked 2026-12-05 by the user on the real project (9fdd2db) |
| C38 | `PecaForm.test.tsx` `edit mode shows the current name, description and photo` | yes |
| C39 | `actions.test.ts` `savePeca updates the piece and redirects to /admin?ok=atualizada` | yes - the message is in `AdminList.test.tsx` `shows Peça atualizada. after an edit` |
| C40 | `actions.test.ts` `savePeca with a new photo deletes the old photo` | partly - holds on the fake; the fake's `remove` ignores RLS, and the real bucket keeps the old file (F1) |
| C41 | `actions.test.ts` `savePeca without a new photo keeps the current photo` | yes |
| C42 | `actions.test.ts` `savePeca failure leaves the piece unchanged` | yes |
| C43 | `RemovePeca.test.tsx` `asks to confirm with the piece name` | yes - exact text with quotes in the name |
| C44 | `actions.test.ts` `removePeca deletes the piece and its photo` | partly - same as C40: the real bucket keeps the file (F1) |
| C45 | `AdminList.test.tsx` `shows Peça removida. after a removal` | yes |
| C46 | `RemovePeca.test.tsx` `Cancelar closes and keeps the piece` | yes |
| C47 | `RemovePeca.test.tsx` `shows the error when removal fails` | yes |
| C48 | `actions.test.ts` `removePeca failure keeps the piece` | yes |
| C49 | `supabase-keepalive.test.ts` `runs every 3 days with both secrets` | yes |
| C50 | `supabase-keepalive.test.ts` `exits 0 and sends the key when Supabase answers` | yes - path and `apikey` asserted |
| C51 | `supabase-keepalive.test.ts` `fails on an error answer or an unreachable URL` | yes |
| C52 | `actions.test.ts` `savePeca with an expired session redirects to /admin/login` | no - the action redirects, but the "Salvar" gesture goes through the form, which uploads first and shows the save error (F2) |
| C53 | `PecaCard.test.tsx` `renders markup in name and description as text` | yes |
| C54 | `Hero.test.tsx` `Ver peças links to /pecas` | yes |
| C55 | `e2e/landing.spec.ts` `Ver peças opens the gallery` (mobile) | yes |
| C56 | `e2e/landing.spec.ts` `Ver peças is visible` (desktop) | yes |
| C57 | `e2e/landing.spec.ts` `Ver peças is visible` (mobile) | yes |
| C58 | `Header.test.tsx` `logo links to the home page` | yes |
| C59 | `e2e/pecas.spec.ts` `logo opens the home page` | yes |
| C60 | walk - replace a photo and remove a piece on the real project, then list bucket `pecas` | yes - walked 2026-12-05: after replace and remove, bucket `pecas` and table `pecas` list `[]` (9fdd2db) |
| C61 | `PecaForm.test.tsx` `sends an expired session to /admin/login without uploading` | partly - asserts no upload, no save and an empty bucket; the `/admin/login` target lives in `BrowserPecaForm.tsx` (`router.push("/admin/login")`), wiring the matrix leaves to the build gate; added by the fix pass for F2, judged by the orchestrator |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| F1 (High) - Photo files are never deleted on the real project (GAL-27, GAL-31, GAL-22 cleanup) and no test fails | `supabase/migrations/20261204000000_pecas.sql:40-53` has insert/update/delete policies on `storage.objects` but no `select`; `storage-js` `remove` needs "`delete` and `select`" (`StorageFileApi.ts:1176`). Without `select`, Storage deletes 0 rows and returns no error, and `.catch(() => {})` in `actions.ts` hides it. `fakeSupabase.ts` `remove` deletes regardless, so C40/C44 pass. Same gap in `design.md` | add `create policy ... on storage.objects for select to authenticated using (bucket_id = 'pecas')`; add "replacing and removing a piece deletes its file" to the `supabase/README.md` checklist and a walk check for GAL-27/31 | 7a36552 - new migration `20261205000000_pecas_storage_select.sql`; proven on the real project by C60 (walk, pending the user's go-ahead) |
| F2 (Medium) - With an expired session, "Salvar" shows "Não foi possível salvar. Tente novamente." instead of redirecting to `/admin/login` (GAL-36) | `PecaForm.tsx:50` uploads before calling the action; with a dead session the upload fails RLS and the form shows the error (probe: alert shown, `save` never called). On create a photo is always required, so this is the normal path. When the upload succeeds and the action then redirects to login, `PecaForm.tsx:63` rethrows before `:66`, so the photo stays in the bucket (probe: 1 file left). C52 tests the action only | check the session before uploading and send the artisan to `/admin/login` when it is gone; on a redirect to `/admin/login`, remove the upload before rethrowing; add `PecaForm.test.tsx` cases for both | 16bddeb - C61 (`PecaForm > sends an expired session to /admin/login without uploading`) plus redirect-cleanup tests |
| F3 (Low) - C6 asserts less than it claims | `rules.test.ts:92` uses `Bolsa Mar`: no accent and no quote in the name | use a name like `Bolsa "Maré"` and assert the exact href | 8f0c744 - C6 now uses `Bolsa "Maré"` with the exact href |
| F4 (Medium) - GAL-05's page path is untested, and a Supabase that never answers leaves `/pecas` blank | `src/app/pecas/page.tsx:20-23` catch has no test (C8 renders `<Gallery error />`; `FAKE_SUPABASE_FAIL` in `e2e/fake-supabase.mjs` is unused). `src/lib/supabase/public.ts:5` sets no fetch timeout, so a hung Supabase streams nothing (fallback `null`) for minutes instead of the message | pass a `fetch` with `AbortSignal.timeout(...)` to `publicClient`; add an e2e or unit test that drives the failing read through the page and asserts the message | 96f39a7 - C8 (`pecas page > shows the load error when Supabase fails`); 8 s fetch timeout in `publicClient` |
| F5 (Low) - Any read error on the edit page becomes a 404 | `src/app/admin/pecas/[id]/editar/page.tsx:20` calls `notFound()` for every `PecasError`, including an outage or network error; the artisan sees "page not found" for a piece that exists | carry the PostgREST code on `PecasError`; call `notFound()` only for "no row" (`PGRST116`, bad uuid `22P02`) and rethrow the rest | 57e6f1a - repo tests carry the PostgREST code; edit page 404s only on PGRST116/22P02 |
| F6 (Medium) - C23 and C37 are reported as passing but were not walked | `proofs.md:32,46` say "pass (Walked)"; `tasks.md:881` says "none yet ... they are NOT walked". GAL-13 at the database and GAL-24 end to end are unproven | after the user's go-ahead, apply the migration, walk C23 and C37 (and F1's new check) on the real project and record the `**Walked:**` line | 9fdd2db - migrations applied by the user, C23/C37/C60 walked on the real project and recorded on the `**Walked:**` line |

## Rulings on the items named in the dispatch

- (a) Edit page 404 on any repo error: a finding, F5.
- (b) Best-effort deletion of the old photo after the row write: acceptable. The row is the source of truth, and failing the save after the row changed would be worse. The swallowed error is what hides F1, though.
- (c) Redirect rethrow: correct. Next 16.4.6 rejects the action promise with a redirect error (`server-action-reducer.js:236-254`). A probe with a real `getRedirectError("/admin?ok=salva")` showed `removeUpload` not called and the photo kept. No committed test pins this; a regression would delete the new photo of every saved piece.
- (d) `dangerouslyAllowLocalIP`: correct. The regex requires `127.0.0.1` or `localhost` followed by `:`, `/` or the end, so `localhost.evil.com` does not match. A hosted `https://*.supabase.co` URL leaves it off.
- (e) "Área da artesã": not a finding. The spec leaves layout to the builder, and no criterion contradicts the heading. The same applies to "Entrar", "E-mail", "Senha", "Nova peça" and "Editar peça". The user may want to confirm the wording.
- (f) SQL: the table, its checks (`char_length` 1-80 and 1-600), the table RLS and the bucket limits (public, 5242880, jpeg/png/webp) match the design. The missing storage `select` policy is F1. `authenticated` means any signed-in user; that is safe only while sign-up and anonymous sign-in stay off (`config.jsonc`, README step 4).
- (g) `src/proxy.ts` follows the Supabase SSR pattern. `setAll` writes the cookies to the request and to a fresh response and forwards the cache headers. The redirect copies both. `getClaims()` runs right after the client is created. `proxy.test.ts` covers both forwards.
- (h) No session leak found. `getPecasPublic` (`'use cache'`) uses the cookie-less `publicClient`. Every admin read runs after `requireArtisan()` inside `<Suspense>`. The build shows the admin routes and `/pecas` as partial prerenders whose static shell is only the header and the `h1`. The build passes with the Supabase env unset.

## Own examples (throwaway, not committed)

- `whatsappHref('Bolsa "Maré" 🧶\nlinha & <b>')` round-trips exactly through `URL.searchParams`.
- Whitespace-only fields (`" \t"`, `"　"`) get "Preencha este campo."; a 5 MB + 1 byte WebP is refused.
- 41 yarn emoji (41 characters, 82 UTF-16 units) are refused by "Use no máximo 80 caracteres."; Postgres would accept them. The bound holds for ordinary text.
- An 80-character name with no spaces wraps (`overflow-wrap: anywhere` on card and list).
- Expired session and successful-redirect probes: see F2 and (c).
