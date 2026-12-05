# Landing Page Specification

**Approved**: 2026-11-15 - user: "Next.js, approved"

## Problem Statement

Ponto Vê Ateliê, a crochet studio in Bahia, has no website. Customers find it only through Instagram and WhatsApp. The first version of the site is a landing page that presents the studio and sends visitors to WhatsApp or Instagram. It is the first page of a frontend that will later hold a product catalog with online sales.

## Goals

- [x] The landing page matches the reference HTML (`captures/reference.html`) at 1280px and 390px wide
- [x] Every contact link opens the studio's WhatsApp or Instagram
- [x] The project is ready to grow into a catalog and shop without changing the stack

## Out of Scope

| Feature | Reason |
| ------- | ------ |
| Product catalog, cart, checkout, payments | Future feature; the user plans it for later |
| Real photos | User: "Keep the placeholder, i will put the photos here later" |
| Screenshot layout (nav "Peças · Sob medida · Contato", buttons "Ver peças"/"Encomendar") | User: "The screenshot is just a preview of the colour palette, consider only the HTML to implement." |
| Deploy, domain and hosting | Not requested; needs a separate go-ahead |
| Other languages than pt-BR | The reference is pt-BR only |
| Analytics, CMS, contact form | Not in the reference |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --------------------- | -------------- | --------- | ---------- |
| Which reference binds | The HTML binds; the screenshot is the palette preview only | User: "The screenshot is just a preview of the colour palette, consider only the HTML to implement." | y |
| Photos | Keep the Linho placeholder blocks with their labels | User: "Keep the placeholder, i will put the photos here later" | y |
| Placeholder labels after the real photos | The text-parity test (`e2e/landing.spec.ts`) drops "Foto de destaque de uma peça" and "Foto da artesã ou do ateliê" from the reference text: commits 6e6b046 and 39de5ee replaced both blocks with real photos | 2026-12-05: asked about the failing test; user chose "Ajustar o teste (Recomendado)" | y |
| Contact data | WhatsApp (77) 99800-8300 → `https://wa.me/5577998008300`, Instagram `@usepontove` → `https://instagram.com/usepontove`, location "Bahia · envio para todo o Brasil" | User: "Yes." | y |
| Stack | Next.js (App Router) + TypeScript, page statically generated; Vitest + Testing Library for content and links, Playwright for screenshots | A future shop needs product pages indexed by Google and with link previews for WhatsApp/Instagram shares (server rendering), and server routes for payment webhooks. Vite + React would need a separate backend and an SEO workaround later | n - recommended, waiting for the user |
| Styling | Plain CSS (CSS Modules plus one global stylesheet with the palette tokens) | The reference is plain CSS; porting it 1:1 keeps the look exact without a new library | y - user approved the spec with this default |
| Fonts | Cormorant Garamond and Jost, loaded via `next/font/google` | The same fonts as the reference, served from the site itself | y - user approved the spec with this default |
| Window widths | 1280px (desktop) and 390px (mobile), the capture sizes; the reference's 860px and 480px breakpoints kept | The captures are taken at those sizes | y - user approved the spec with this default |
| Year in footer | "© 2026" as in the reference, fixed text | Copied character for character from the source | y - user approved the spec with this default |
| Package manager | npm | Already installed; pnpm is not | y - user approved the spec with this default |

**Open questions:** none - all resolved or logged above.

---

## User Stories

### P1: Visitor learns about the studio and contacts it ⭐ MVP

**User Story**: As a visitor, I want to see what Ponto Vê makes and how to order so that I can contact the studio on WhatsApp or Instagram.

**Why P1**: This is the whole landing page.

**Acceptance Criteria**:

1. WHEN a visitor opens `/` in a 1280px wide window THEN the system SHALL show the page drawn in `.specs/features/landing-page/captures/landing-desktop-1280.png` <!-- LAND-01 -->
2. WHEN a visitor opens `/` in a 390px wide window THEN the system SHALL show the page drawn in `.specs/features/landing-page/captures/landing-mobile-390.png`, with the nav links hidden and the hero buttons at full width <!-- LAND-02 -->
3. The system SHALL render every heading, paragraph, label and button text of `.specs/features/landing-page/captures/reference.html` character for character, in pt-BR (`<html lang="pt-BR">`) <!-- LAND-03 -->
4. WHEN a visitor uses "Fale no WhatsApp", "Chamar no WhatsApp" or the WhatsApp contact row THEN the system SHALL open `https://wa.me/5577998008300` in a new tab with `rel="noopener"` <!-- LAND-04 -->
5. WHEN a visitor uses "Ver no Instagram" or the Instagram contact row THEN the system SHALL open `https://instagram.com/usepontove` in a new tab with `rel="noopener"` <!-- LAND-05 -->
6. WHEN a visitor uses the nav link "Sobre", "Como funciona" or "Contato" THEN the system SHALL scroll to the section with id `sobre`, `como-funciona` or `contato` respectively <!-- LAND-06 -->
7. WHEN a visitor uses the logo THEN the system SHALL scroll to the top of the page <!-- LAND-07 -->
8. The system SHALL define the colours `--creme #FCF6EA`, `--linho #EADDCD`, `--areia #C3B0A1`, `--mocha #856B5A`, `--cafe #45200A` and `--terracota #B5694A` as CSS custom properties on `:root` <!-- LAND-08 -->
9. The system SHALL set the page title to "Ponto Vê Ateliê" and the meta description to "Peças de crochê feitas 100% à mão na Bahia, com envio para todo o Brasil. Peças prontas e sob medida." <!-- LAND-09 -->
10. The system SHALL show the photo placeholders "Foto de destaque de uma peça" (hero) and "Foto da artesã ou do ateliê" (about) as Linho blocks <!-- LAND-10 -->
11. WHILE the window is 860px wide or narrower the system SHALL hide the nav links and stack the hero, about and contact columns <!-- LAND-11 -->
12. The system SHALL show the about placeholder "Foto da artesã ou do ateliê" as a Creme block on the Linho Sobre section, as in `captures/reference.html` <!-- LAND-14 -->

**Independent Test**: Run `npm run dev`, open `/` at 1280px and at 390px, compare with the captures, and click every link.

---

## Edge Cases

- IF a web font fails to load THEN the system SHALL fall back to Georgia (titles) and Helvetica Neue/Arial (text), as in the reference <!-- LAND-12 -->
- WHEN JavaScript is disabled THEN the system SHALL still show the full page and working links (static HTML output) <!-- LAND-13 -->

Remaining dimensions N/A for this scope: no input, persistence, auth, concurrency or state transitions on a static page.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| -------------- | ----- | ----- | ------ |
| LAND-01 | P1: Visitor contacts studio | T12 | Implemented |
| LAND-02 | P1: Visitor contacts studio | T12 | Implemented |
| LAND-03 | P1: Visitor contacts studio | T5–T12 | Implemented |
| LAND-04 | P1: Visitor contacts studio | T7, T10 | Implemented |
| LAND-05 | P1: Visitor contacts studio | T7, T10 | Implemented |
| LAND-06 | P1: Visitor contacts studio | T6, T8–T12 | Implemented |
| LAND-07 | P1: Visitor contacts studio | T6, T12 | Implemented |
| LAND-08 | P1: Visitor contacts studio | T4 | Implemented |
| LAND-09 | P1: Visitor contacts studio | T5 | Implemented |
| LAND-10 | P1: Visitor contacts studio | T7, T8, T12 | Implemented |
| LAND-11 | P1: Visitor contacts studio | T6–T8, T10, T12 | Implemented |
| LAND-12 | P1: Visitor contacts studio | T4 | Implemented |
| LAND-13 | P1: Visitor contacts studio | T1, T12 | Implemented |
| LAND-14 | P1: Visitor contacts studio | T12 | Implemented |

**Coverage:** 14 total, 14 mapped to tasks, 0 unmapped

---

## Differences from the source

| Source shows | Product shows | Confirmed |
| ------------ | ------------- | --------- |
| Header nav "Sobre · Como funciona · Contato" | Adds "Peças" → `/pecas`; section links become `/#sobre`, `/#como-funciona`, `/#contato` | y - AD-005 |
| Hero buttons "Fale no WhatsApp", "Ver no Instagram" | Adds "Ver peças" → `/pecas`, visible at every width | y - AD-005 |
| Logo `href="#"` | Logo links to `/` | y - AD-005 |

## Sources

- ![reference.html](captures/reference.html) - binding - the full landing page: header, hero, Sobre, Como funciona, Contato, footer
- ![landing-desktop-1280](captures/landing-desktop-1280.png) - binding - reference.html rendered at 1280px
- ![landing-mobile-390](captures/landing-mobile-390.png) - binding - reference.html rendered at 390px
- Palette screenshot from the request - non-binding - user: "The screenshot is just a preview of the colour palette, consider only the HTML to implement."

---

## Success Criteria

- [x] A screens check finds no difference from the captures at 1280px and 390px
- [x] All 7 external links point to the right WhatsApp or Instagram URL
