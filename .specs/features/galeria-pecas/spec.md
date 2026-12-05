# Galeria de Peças Specification

**Approved**: 2026-12-04 - user: "spec aprovada, perta para o Design"

## Problem Statement

The site shows the studio but none of its pieces. Pieces are shown today only through Instagram, and the artisan has no way to publish them on the site herself. This feature adds a public gallery at `/pecas` and a login-protected area at `/admin` where the artisan registers, edits and removes pieces (name, description, one photo). Pieces are stored in Supabase (AD-002), with no backend of our own.

## Goals

- [ ] The artisan registers a piece from her phone or computer in under 2 minutes, and it appears on `/pecas` on the next page load
- [ ] Visitors see every registered piece on `/pecas` and can ask about any one on WhatsApp in one tap
- [ ] Only the artisan's account can change pieces

## Out of Scope

| Feature | Reason |
| ------- | ------ |
| Price, stock, cart, checkout | Belongs to the future catalogue/shop feature |
| More than one photo per piece | User chose "Nome + descrição + 1 foto (Recomendado)" |
| A page per piece, photo zoom/modal | User chose "Só ver + botão WhatsApp (Recomendado)" |
| Categories, search, filters, manual ordering | Not requested |
| More than one admin account, sign-up screen, password-reset screen | One artisan; her account is created and reset in the Supabase dashboard |
| Image cropping or editing | Not requested; Supabase image transforms are a paid feature |
| Creating the Supabase project, table, bucket, policies and user in the user's account | A remote change in the user's account: the repo ships the SQL and the steps; running them needs the user's go-ahead |
| Deploy and hosting | Not requested; needs a separate go-ahead |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Storage service | Supabase: Postgres table for pieces, Storage bucket for photos, Auth for login | User asked for a benchmark, then: "Prefiro o Supabase, já tenho uma conta nele" (AD-002) | y |
| Where visitors see the gallery | Page `/pecas`, "Peças" link in the header | User chose "Página /pecas (Recomendado)" | y |
| Fields | Name, description, one photo, all required on create | User chose "Nome + descrição + 1 foto (Recomendado)" | y |
| Operations | Register, edit, remove | User chose "Sim, editar também" | y |
| Login | Email and password, one account created in the Supabase dashboard; public sign-up disabled in Supabase | User chose "E-mail e senha (Recomendado)" | y |
| Visitor actions | View the cards plus a "Quero essa peça" button opening WhatsApp with the piece name | User chose "Só ver + botão WhatsApp (Recomendado)" | y |
| Free-plan pause | Scheduled GitHub Action reads Supabase every 3 days (under the 7-day pause window) | User chose "Ping semanal automático (Recomendado)"; the option described every 3 days, which stays clear of the 7-day window | y - user approved the spec with this default ("semanal" label, every 3 days kept) |
| Order | Newest first, on `/pecas` and `/admin` | No manual ordering requested; newest work leads | y - user approved the spec with this default |
| Text limits | Name 1-80 characters, description 1-600 characters, both trimmed | Fits a card; prevents empty or runaway text | y - user approved the spec with this default |
| Over-limit messages | "Use no máximo 80 caracteres." (Nome), "Use no máximo 600 caracteres." (Descrição) | 2026-12-05: asked; user chose "\"Use no máximo 80/600 caracteres.\" (Recomendado)" | y |
| Gallery entry on mobile | "Ver peças" button in the landing hero, every width (GAL-38, 39) | Header links are hidden at 860px and below; asked 2026-12-05, user chose "Botão na hero" (AD-005) | y |
| Logo target | Logo links to `/` on every page (GAL-40) | Asked 2026-12-05; user chose "Sim, logo leva à home (Recomendado)" | y |
| Photo limits | JPEG, PNG or WebP, up to 5 MB; on a phone the picker offers the camera | Phone photos fit under 5 MB; the gallery stays light | y - user approved the spec with this default |
| UI texts | The pt-BR texts quoted in the criteria below | No capture exists; written in the landing's tone | y - user approved the spec with this default |
| Freshness of `/pecas` | A change shows on the next load of `/pecas` (the page is revalidated when a piece is saved or removed) | The artisan checks her change right away | y - user approved the spec with this default |
| Old photos | Replacing or removing a piece deletes its photo file from the bucket | No orphan files eating the 1 GB free storage | y - user approved the spec with this default |
| Window widths | 1280px and 390px, the landing's sizes, for `/pecas` and `/admin` | The artisan will often register from her phone | y - user approved the spec with this default |
| Look | `/pecas` and `/admin` use the landing's header, footer, palette tokens and fonts; layout is the builder's call | No capture for these screens | y - user approved the spec with this default |
| Keys | Only the Supabase URL and anon (publishable) key reach the browser; writes are allowed by Row Level Security to signed-in users only; no service-role key in the app | Safe with a public anon key | y - user approved the spec with this default |

**Open questions:** none - all resolved or logged above.

---

## User Stories

### P1: Visitor browses the pieces ⭐ MVP

**User Story**: As a visitor, I want to see the studio's pieces with photo and description so that I can pick one and ask about it.

**Why P1**: It is the reason the gallery exists.

**Acceptance Criteria**:

1. WHEN a visitor opens `/pecas` THEN the system SHALL show one card per registered piece, newest first, each with its photo, name and description <!-- GAL-01 -->
2. The system SHALL give each piece photo on `/pecas` the piece name as its alt text <!-- GAL-02 -->
3. WHEN a visitor uses "Quero essa peça" on a card THEN the system SHALL open `https://wa.me/5577998008300?text=` followed by the URL-encoded message `Olá! Tenho interesse na peça "<nome>".` in a new tab with `rel="noopener"` <!-- GAL-03 -->
4. IF no piece is registered THEN the system SHALL show "Novas peças em breve." on `/pecas` <!-- GAL-04 -->
5. IF Supabase does not answer when `/pecas` loads THEN the system SHALL show "Não foi possível carregar as peças agora. Tente novamente mais tarde." instead of the cards <!-- GAL-05 -->
6. The system SHALL show a "Peças" link to `/pecas` in the header menu on every page <!-- GAL-06 -->
7. WHEN a visitor uses "Sobre", "Como funciona" or "Contato" in the header on `/pecas` THEN the system SHALL open that section of the home page (`/#sobre`, `/#como-funciona`, `/#contato`) <!-- GAL-07 -->
8. WHEN a visitor opens `/pecas` in a 390px or 1280px wide window THEN the system SHALL show the cards without horizontal scrolling <!-- GAL-08 -->

**Independent Test**: With two pieces in the table, open `/pecas`: two cards, newest first; "Quero essa peça" opens WhatsApp with the name in the message.

---

### P1: Artisan signs in ⭐ MVP

**User Story**: As the artisan, I want to sign in to a private area so that only I can change the pieces.

**Why P1**: Without it the registration tool is open to anyone on the internet.

**Acceptance Criteria**:

1. WHEN someone who is not signed in opens any `/admin` page THEN the system SHALL redirect to `/admin/login` <!-- GAL-09 -->
2. WHEN the artisan submits her email and password on `/admin/login` THEN the system SHALL open `/admin` <!-- GAL-10 -->
3. IF the email or password is wrong THEN the system SHALL stay on `/admin/login` and show "E-mail ou senha incorretos." <!-- GAL-11 -->
4. WHEN the artisan uses "Sair" THEN the system SHALL end the session and redirect to `/admin/login` <!-- GAL-12 -->
5. IF a request without a signed-in session tries to create, change or delete a piece or a photo THEN the system SHALL refuse it and leave the data unchanged <!-- GAL-13 -->
6. The system SHALL mark every `/admin` page `noindex` <!-- GAL-14 -->

**Independent Test**: Open `/admin` signed out → login page; wrong password → message; right password → list; "Sair" → login page.

---

### P1: Artisan registers a piece ⭐ MVP

**User Story**: As the artisan, I want to register a piece with name, description and photo so that it appears in the gallery.

**Why P1**: The gallery is empty without it.

**Acceptance Criteria**:

1. WHEN the signed-in artisan opens `/admin` THEN the system SHALL list every piece, newest first, with its photo, name, an "Editar" button and a "Remover" button <!-- GAL-15 -->
2. IF no piece is registered THEN the system SHALL show "Nenhuma peça cadastrada ainda." on `/admin` <!-- GAL-16 -->
3. WHEN the artisan uses "Nova peça", fills "Nome", "Descrição" and "Foto", and uses "Salvar" THEN the system SHALL store the piece and its photo, return to `/admin` with the piece at the top and show "Peça salva." <!-- GAL-17 -->
4. IF "Nome", "Descrição" or "Foto" is empty when the artisan uses "Salvar" on a new piece THEN the system SHALL store nothing and show "Preencha este campo." next to each empty field <!-- GAL-18 -->
5. IF the chosen photo is not JPEG, PNG or WebP THEN the system SHALL store nothing and show "Use uma foto JPG, PNG ou WebP." <!-- GAL-19 -->
6. IF the chosen photo is larger than 5 MB THEN the system SHALL store nothing and show "A foto deve ter no máximo 5 MB." <!-- GAL-20 -->
7. The system SHALL accept at most 80 characters in "Nome" and 600 in "Descrição" <!-- GAL-21 -->
8. IF storing the piece fails after the photo was uploaded THEN the system SHALL delete that photo, keep the form filled and show "Não foi possível salvar. Tente novamente." <!-- GAL-22 -->
9. WHILE a piece is being saved the system SHALL disable "Salvar" and label it "Salvando…" <!-- GAL-23 -->
10. WHEN a piece is saved THEN the system SHALL show it on the next load of `/pecas` <!-- GAL-24 -->

**Independent Test**: Sign in, register a piece with a 1 MB JPEG; it heads the `/admin` list and appears on `/pecas`.

---

### P2: Artisan edits a piece

**User Story**: As the artisan, I want to fix a piece's text or swap its photo so that I don't have to remove and register it again.

**Why P2**: Remove + register covers the need, at more effort.

**Acceptance Criteria**:

1. WHEN the artisan uses "Editar" on a piece THEN the system SHALL show the form filled with its name and description and its current photo <!-- GAL-25 -->
2. WHEN the artisan changes the name or description and uses "Salvar" THEN the system SHALL store the change, return to `/admin` and show "Peça atualizada." <!-- GAL-26 -->
3. WHEN the artisan chooses a new photo and uses "Salvar" THEN the system SHALL show the new photo on `/admin` and `/pecas` and delete the old photo file <!-- GAL-27 -->
4. WHEN the artisan saves an edit without choosing a new photo THEN the system SHALL keep the current photo <!-- GAL-28 -->
5. IF storing the edit fails THEN the system SHALL keep the piece as it was, keep the form filled and show "Não foi possível salvar. Tente novamente." <!-- GAL-29 -->

**Independent Test**: Edit a piece's name and photo; `/pecas` shows the new name and photo; the old file is gone from the bucket.

---

### P2: Artisan removes a piece

**User Story**: As the artisan, I want to remove a piece that is sold or no longer made so that the gallery shows only current work.

**Why P2**: The gallery works without removal for a while; it degrades as pieces sell.

**Acceptance Criteria**:

1. WHEN the artisan uses "Remover" on a piece THEN the system SHALL ask `Remover a peça "<nome>"? Isso não pode ser desfeito.` with the buttons "Remover" and "Cancelar" <!-- GAL-30 -->
2. WHEN the artisan confirms with "Remover" THEN the system SHALL delete the piece and its photo file, drop it from the `/admin` list and show "Peça removida." <!-- GAL-31 -->
3. WHEN the artisan uses "Cancelar" THEN the system SHALL close the question and keep the piece <!-- GAL-32 -->
4. IF the removal fails THEN the system SHALL keep the piece and show "Não foi possível remover. Tente novamente." <!-- GAL-33 -->

**Independent Test**: Remove a piece and confirm; it leaves `/admin` and `/pecas`; cancel on another leaves it in place.

---

### P2: Project stays awake

**User Story**: As the site owner, I want the Supabase project to stay active so that the gallery does not go offline on the free plan.

**Why P2**: The gallery works without it until the first 7-day quiet spell.

**Acceptance Criteria**:

1. WHEN the schedule fires every 3 days THEN the GitHub Actions workflow SHALL read one row of the pieces table with the anon key <!-- GAL-34 -->
2. IF that read fails THEN the workflow run SHALL fail, so GitHub notifies the repo owner <!-- GAL-35 -->

**Independent Test**: Run the workflow by hand with valid secrets → green; with a wrong URL → red.

---

### P1: Visitor reaches the gallery from any screen ⭐ MVP

**User Story**: As a visitor on a phone or computer, I want a visible way into the gallery and back home so that I can browse the pieces from the landing page.

**Why P1**: On phones the header links are hidden (landing reference), so without it `/pecas` is unreachable there. Added 2026-12-05 (AD-005).

**Acceptance Criteria**:

1. WHEN a visitor uses "Ver peças" in the home page hero THEN the system SHALL open `/pecas` <!-- GAL-38 -->
2. WHILE the window is 390px or 1280px wide the system SHALL show "Ver peças" in the home page hero <!-- GAL-39 -->
3. WHEN a visitor uses the logo on `/pecas` or `/admin` THEN the system SHALL open the home page `/` <!-- GAL-40 -->

**Independent Test**: At 390px open `/`, use "Ver peças" → `/pecas`; use the logo → `/`.

---

## Edge Cases

- IF the session expires while the artisan fills the form THEN the system SHALL redirect to `/admin/login` on "Salvar" and store nothing <!-- GAL-36 -->
- WHEN a name or description has line breaks or quotes THEN the system SHALL show them as text on `/pecas` and in the WhatsApp message, never as HTML <!-- GAL-37 -->

Implicit-requirement sweep: input bounds → GAL-18..21; failure states → GAL-05, 22, 29, 33; duplicates → GAL-23; auth boundary → GAL-09, 13; data lifecycle → GAL-27, 31; external dependency → GAL-05, 34, 35. Concurrency N/A because one artisan edits; observability N/A because errors are shown on screen and the workflow reports failures; state transitions N/A because a piece has no status.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| -------------- | ----- | ----- | ------ |
| GAL-01 | P1: Visitor browses the pieces | Design | Pending |
| GAL-02 | P1: Visitor browses the pieces | Design | Pending |
| GAL-03 | P1: Visitor browses the pieces | Design | Pending |
| GAL-04 | P1: Visitor browses the pieces | Design | Pending |
| GAL-05 | P1: Visitor browses the pieces | Design | Pending |
| GAL-06 | P1: Visitor browses the pieces | Design | Pending |
| GAL-07 | P1: Visitor browses the pieces | Design | Pending |
| GAL-08 | P1: Visitor browses the pieces | Design | Pending |
| GAL-09 | P1: Artisan signs in | Design | Pending |
| GAL-10 | P1: Artisan signs in | Design | Pending |
| GAL-11 | P1: Artisan signs in | Design | Pending |
| GAL-12 | P1: Artisan signs in | Design | Pending |
| GAL-13 | P1: Artisan signs in | Design | Pending |
| GAL-14 | P1: Artisan signs in | Design | Pending |
| GAL-15 | P1: Artisan registers a piece | Design | Pending |
| GAL-16 | P1: Artisan registers a piece | Design | Pending |
| GAL-17 | P1: Artisan registers a piece | Design | Pending |
| GAL-18 | P1: Artisan registers a piece | Design | Pending |
| GAL-19 | P1: Artisan registers a piece | Design | Pending |
| GAL-20 | P1: Artisan registers a piece | Design | Pending |
| GAL-21 | P1: Artisan registers a piece | Design | Pending |
| GAL-22 | P1: Artisan registers a piece | Design | Pending |
| GAL-23 | P1: Artisan registers a piece | Design | Pending |
| GAL-24 | P1: Artisan registers a piece | Design | Pending |
| GAL-25 | P2: Artisan edits a piece | Design | Pending |
| GAL-26 | P2: Artisan edits a piece | Design | Pending |
| GAL-27 | P2: Artisan edits a piece | Design | Pending |
| GAL-28 | P2: Artisan edits a piece | Design | Pending |
| GAL-29 | P2: Artisan edits a piece | Design | Pending |
| GAL-30 | P2: Artisan removes a piece | Design | Pending |
| GAL-31 | P2: Artisan removes a piece | Design | Pending |
| GAL-32 | P2: Artisan removes a piece | Design | Pending |
| GAL-33 | P2: Artisan removes a piece | Design | Pending |
| GAL-34 | P2: Project stays awake | Design | Pending |
| GAL-35 | P2: Project stays awake | Design | Pending |
| GAL-36 | Edge cases | Design | Pending |
| GAL-37 | Edge cases | Design | Pending |
| GAL-38 | P1: Visitor reaches the gallery | Tasks | Pending |
| GAL-39 | P1: Visitor reaches the gallery | Tasks | Pending |
| GAL-40 | P1: Visitor reaches the gallery | Tasks | Pending |

**Coverage:** 40 total, 0 mapped to tasks, 37 unmapped ⚠️ (Tasks not written yet)

---

## Sources

- `.specs/features/galeria-pecas/context.md` - the user's answers and the storage benchmark
- `.specs/STATE.md` AD-002 - Supabase as the store
- `.specs/features/landing-page/spec.md` - WhatsApp number, palette, fonts and widths reused here

---

## Success Criteria

- [ ] The artisan registers, edits and removes a piece on a 390px phone screen without help
- [ ] `/pecas` shows every registered piece and no removed one
- [ ] A request without the artisan's session changes nothing in the table or the bucket
