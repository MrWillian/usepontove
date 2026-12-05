# galeria-pecas proofs

**HEAD**: acdf8e5
**Tree**: clean
**Shell**: /bin/sh
**Result**: 64 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `run e2e / ✓ [desktop] pecas.spec.ts shows one card per piece newest first` | pass |
| C2 | `run unit / ✓ Gallery > renders one card per piece in the given order` | pass |
| C3 | `run unit / ✓ repo > listPecas returns pieces newest first` | pass |
| C4 | `run unit / ✓ PecaCard > photo alt is the piece name` | pass |
| C5 | `run unit / ✓ PecaCard > Quero essa peça opens WhatsApp with the piece name in a new tab` | pass |
| C6 | `run unit / ✓ rules > whatsappHref encodes the message with the piece name` | pass |
| C7 | `run unit / ✓ Gallery > shows Novas peças em breve. when empty` | pass |
| C8 | `run unit / ✓ pecas page > shows the load error when Supabase fails` | pass |
| C9 | `run unit / ✓ queries > getPecasPublic throws when Supabase fails` | pass |
| C10 | `run unit / ✓ Header > Peças links to /pecas` | pass |
| C11 | `run unit / ✓ Header > section links point to the home page sections` | pass |
| C12 | `run e2e / ✓ [desktop] pecas.spec.ts Sobre opens the home page section` | pass |
| C13 | `run e2e / ✓ [desktop] pecas.spec.ts no horizontal scroll` | pass |
| C14 | `run e2e / ✓ [mobile] pecas.spec.ts no horizontal scroll` | pass |
| C15 | `run unit / ✓ proxy > redirects signed-out admin requests to /admin/login` | pass |
| C16 | `run unit / ✓ auth > requireArtisan redirects to /admin/login when signed out` | pass |
| C17 | `run unit / ✓ actions > signIn with the right password redirects to /admin` | pass |
| C18 | `run unit / ✓ LoginForm > shows E-mail ou senha incorretos. on a failed sign-in` | pass |
| C19 | `run unit / ✓ actions > signIn with a wrong password returns the error` | pass |
| C20 | `run unit / ✓ actions > signOut ends the session and redirects to /admin/login` | pass |
| C21 | `run unit / ✓ actions > savePeca without a session writes nothing` | pass |
| C22 | `run unit / ✓ actions > removePeca without a session removes nothing` | pass |
| C23 | `walk - with the publishable key and no session, insert into pecas and upload to pecas both return an RLS error` | pass (Walked) |
| C24 | `run unit / ✓ admin layout > metadata robots is noindex` | pass |
| C25 | `run unit / ✓ AdminList > lists each piece with photo, name, Editar and Remover` | pass |
| C26 | `run unit / ✓ AdminList > shows Nenhuma peça cadastrada ainda. when empty` | pass |
| C27 | `run unit / ✓ actions > savePeca creates the piece and redirects to /admin?ok=salva` | pass |
| C28 | `run unit / ✓ AdminList > shows Peça salva. after a save` | pass |
| C29 | `run unit / ✓ PecaForm > shows Preencha este campo. beside each empty field and uploads nothing` | pass |
| C30 | `run unit / ✓ PecaForm > refuses a photo that is not JPG, PNG or WebP` | pass |
| C31 | `run unit / ✓ rules > validatePeca refuses a photo over 5 MB and accepts exactly 5 MB` | pass |
| C32 | `run unit / ✓ rules > validatePeca refuses 81-character names and 601-character descriptions` | pass |
| C33 | `run unit / ✓ PecaForm > caps Nome at 80 and Descrição at 600 characters` | pass |
| C34 | `run unit / ✓ PecaForm > removes the uploaded photo and keeps the form when saving fails` | pass |
| C35 | `run unit / ✓ PecaForm > disables Salvar and shows Salvando… while saving` | pass |
| C36 | `run unit / ✓ actions > savePeca and removePeca refresh the pecas cache tag` | pass |
| C37 | `walk - save a piece in /admin, open /pecas: the new card is first` | pass (Walked) |
| C38 | `run unit / ✓ PecaForm > edit mode shows the current name, description and photo` | pass |
| C39 | `run unit / ✓ actions > savePeca updates the piece and redirects to /admin?ok=atualizada` | pass |
| C40 | `run unit / ✓ actions > savePeca with a new photo deletes the old photo` | pass |
| C41 | `run unit / ✓ actions > savePeca without a new photo keeps the current photo` | pass |
| C42 | `run unit / ✓ actions > savePeca failure leaves the piece unchanged` | pass |
| C43 | `run unit / ✓ RemovePeca > asks to confirm with the piece name` | pass |
| C44 | `run unit / ✓ actions > removePeca deletes the piece and its photo` | pass |
| C45 | `run unit / ✓ AdminList > shows Peça removida. after a removal` | pass |
| C46 | `run unit / ✓ RemovePeca > Cancelar closes and keeps the piece` | pass |
| C47 | `run unit / ✓ RemovePeca > shows the error when removal fails` | pass |
| C48 | `run unit / ✓ actions > removePeca failure keeps the piece` | pass |
| C49 | `run unit / ✓ keepalive workflow > runs every 3 days with both secrets` | pass |
| C50 | `run unit / ✓ keepalive script > exits 0 and sends the key when Supabase answers` | pass |
| C51 | `run unit / ✓ keepalive script > fails on an error answer or an unreachable URL` | pass |
| C52 | `run unit / ✓ actions > savePeca with an expired session redirects to /admin/login` | pass |
| C54 | `run unit / ✓ Hero > Ver peças links to /pecas` | pass |
| C55 | `run e2e / ✓ [mobile] landing.spec.ts Ver peças opens the gallery` | pass |
| C56 | `run e2e / ✓ [desktop] landing.spec.ts Ver peças is visible` | pass |
| C57 | `run e2e / ✓ [mobile] landing.spec.ts Ver peças is visible` | pass |
| C58 | `run unit / ✓ Header > logo links to the home page` | pass |
| C59 | `run e2e / ✓ [desktop] pecas.spec.ts logo opens the home page` | pass |
| C60 | `walk - replace a photo and remove a piece in /admin, then list bucket pecas in the dashboard: the old files ar` | pass (Walked) |
| C61 | `run unit / ✓ PecaForm > sends an expired session to /admin/login without uploading` | pass |
| C53 | `run unit / ✓ PecaCard > renders markup in name and description as text` | pass |
| Build | `npm run build` | pass |
| Build | `npx tsc --noEmit` | pass |
| Build | `npm run lint` | pass |

## Output

`Run e2e` - exit 0

```
  ✓  25 [mobile] › e2e/landing.spec.ts:161:3 › without JavaScript › renders fully without JavaScript (320ms)
  -  29 [mobile] › e2e/pecas.spec.ts:34:1 › Sobre opens the home page section
  ✓  26 [mobile] › e2e/pecas.spec.ts:6:1 › shows one card per piece newest first (443ms)
  ✓  28 [mobile] › e2e/pecas.spec.ts:22:1 › Quero essa peça opens WhatsApp with the piece name in a new tab (363ms)
  ✓  20 [mobile] › e2e/landing.spec.ts:94:1 › logo scrolls to the top (1.8s)
  ✓  30 [mobile] › e2e/pecas.spec.ts:43:1 › logo opens the home page (514ms)
  ✓  31 [mobile] › e2e/pecas.spec.ts:49:1 › no horizontal scroll (504ms)
  ✓  32 [mobile] › e2e/smoke.spec.ts:3:1 › opens / with HTTP 200 (425ms)
  ✓  33 [mobile] › e2e/tokens.spec.ts:12:1 › root defines the six palette colours (451ms)
  ✓  27 [mobile] › e2e/landing.spec.ts:115:1 › hero photo shows the featured piece (793ms)
  ✓  34 [mobile] › e2e/tokens.spec.ts:26:1 › font fallbacks when web fonts fail (391ms)
  ✓  19 [mobile] › e2e/landing.spec.ts:79:1 › nav links scroll to their sections (3.7s)

  1 skipped
  33 passed (19.7s)
```

`Run unit` - exit 0

```
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

stderr | src/components/admin/PecaForm.test.tsx > PecaForm > removes the upload and rethrows when saving redirects to /admin/login
An error occurred in the <PecaForm> component.

Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries.


stderr | src/components/admin/PecaForm.test.tsx > PecaForm > keeps the upload when saving redirects to /admin?ok=salva
An error occurred in the <PecaForm> component.

Consider adding an error boundary to your tree to customize error handling behavior.
Visit https://react.dev/link/error-boundaries to learn more about error boundaries.
```
