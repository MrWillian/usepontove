# Landing Page Tasks

## Execution Protocol (MANDATORY -- do not skip)

Implement these tasks with the `tlc-spec-driven` skill: **activate it by name and follow its Execute flow and Critical Rules.** Do not search for skill files by filesystem path. The skill is the source of truth for the full flow (per-task cycle, sub-agent delegation, the walk, check_proofs, the Verifier and the screens sub-agent).

**If the skill cannot be activated, STOP and tell the user - do not proceed without it.**

---

**Design**: none - design inline (one static page; stack fixed by AD-001)
**Status**: In Progress
**Approved**: 2026-11-15 - user: "tasks approved"
**Build**: `npm run build; npx tsc --noEmit; npm run lint`
**Run unit**: `npx vitest run --reporter=verbose`
**Run e2e**: `npx playwright test --reporter=list`

---

## Test Coverage Matrix

> Generated from the approved spec (Vitest + Testing Library, Playwright) - the repo has no tests or guidelines yet; strong defaults applied.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| ---------- | ------------------ | -------------------- | ---------------- | ----------- |
| Section component (`src/components/*`) | unit | Every text, link target, `target`/`rel` and anchor id the component renders, 1:1 to its ACs | `src/components/**/*.test.tsx` | `npx vitest run` |
| Root layout / metadata (`src/app/layout.tsx`) | unit | Title, description, `lang` | `src/app/*.test.tsx` | `npx vitest run` |
| Page in a browser (`src/app/page.tsx`, `globals.css`) | e2e | Text parity with the reference, anchors, tokens, breakpoints, no-JS render, font fallback | `e2e/*.spec.ts` | `npx playwright test` |
| Tooling / config | none | build gate only | - | build gate only |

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
T1 → T2 → T3
```

### Phase 2: Styles, layout and sections

```
T3 → T4 → T5 → T6 → T7 → T8 → T9 → T10 → T11
```

### Phase 3: Page

```
T11 → T12
```

---

## Task Breakdown

### T1: Scaffold the Next.js app

**What**: Create the Next.js (App Router) + TypeScript + ESLint app with `src/` directory, no Tailwind, npm, at the repo root; remove the starter content.
**Where**: `package.json`
**Depends on**: None
**Reuses**: `create-next-app` defaults
**Requirement**: LAND-13

**Done when**:

- [x] `npm run build` prerenders `/` as static
- [x] `npx tsc --noEmit` and `npm run lint` pass

**Tests**: none
**Gate**: build
**Commit**: `chore: scaffold Next.js app`

---

### T2: Set up Vitest and Testing Library

**What**: Add Vitest (jsdom), `@testing-library/react`, `@testing-library/jest-dom`, `@vitejs/plugin-react`, path alias `@/`, and an `npm test` script.
**Where**: `vitest.config.mts`
**Depends on**: T1
**Reuses**: Next.js Vitest guide setup

**Done when**:

- [x] A smoke test renders a component and passes with `npx vitest run`
- [x] Test count: 1 test passes

**Tests**: unit
**Gate**: quick
**Commit**: `chore: add Vitest and Testing Library`

---

### T3: Set up Playwright

**What**: Add `@playwright/test` with a config that builds and serves the app (`npm run build && npm run start`) on port 3000, uses the installed Chrome (`channel: "chrome"`), and has projects `desktop` (1280×800) and `mobile` (390×844).
**Where**: `playwright.config.ts`
**Depends on**: T2
**Reuses**: none

**Done when**:

- [x] A smoke test opens `/` and gets HTTP 200 with `npx playwright test`
- [x] Test count: 1 e2e test passes per project

**Tests**: e2e
**Gate**: full
**Commit**: `chore: add Playwright`

---

### T4: Global stylesheet with the palette tokens

**What**: Port the reference `:root` tokens (six colours, `--serif`, `--sans`, `--max`, `--gutter`), reset, body, `.container`, `.eyebrow`, headings, `.lead`, `.btn*` and `.photo` styles, and the 480px gutter rule, verbatim from `captures/reference.html`.
**Where**: `src/app/globals.css`
**Depends on**: T3
**Reuses**: `.specs/features/landing-page/captures/reference.html` `<style>`
**Requirement**: LAND-08, LAND-12

**Done when**:

- [x] e2e: `:root` exposes the six colours with their hex values
- [x] e2e: with Google fonts blocked, `h1` uses Georgia and `body` Helvetica Neue/Arial
- [x] Gate passes; test count: +2 e2e tests per project

**Tests**: e2e
**Gate**: full
**Commit**: `feat(landing): add palette tokens and global styles`

---

### T5: Root layout with fonts and metadata

**What**: `lang="pt-BR"`, Cormorant Garamond (500, 600, italic 500) and Jost (400, 500) via `next/font/google` bound to `--serif`/`--sans` with the reference fallbacks, title "Ponto Vê Ateliê" and the meta description from the spec.
**Where**: `src/app/layout.tsx`
**Depends on**: T4
**Requirement**: LAND-09, LAND-03, LAND-12

**Done when**:

- [x] Unit tests: `metadata.title` and `metadata.description` equal the spec values; `<html lang="pt-BR">`
- [x] Gate passes; test count: +3 unit tests

**Tests**: unit
**Gate**: quick
**Commit**: `feat(landing): add root layout, fonts and metadata`

---

### T6: Header component

**What**: Logo "Ponto Vê" / "Ateliê" linking to `#` (aria-label "Ponto Vê Ateliê, início") and nav links Sobre, Como funciona, Contato to `#sobre`, `#como-funciona`, `#contato`, with its CSS module ported from the reference (nav hidden ≤860px).
**Where**: `src/components/Header/Header.tsx`
**Depends on**: T5
**Requirement**: LAND-03, LAND-06, LAND-07, LAND-11

**Done when**:

- [x] Unit tests: each nav link's text and `href`; logo `href="#"` and aria-label
- [x] Gate passes; test count: +4 unit tests

**Tests**: unit
**Gate**: quick
**Commit**: `feat(landing): add header`

---

### T7: Hero component

**What**: Eyebrow, h1 with `<em>100% à mão</em>`, lead, "Fale no WhatsApp" (with icon) and "Ver no Instagram" buttons, and the "Foto de destaque / de uma peça" placeholder, with its CSS module.
**Where**: `src/components/Hero/Hero.tsx`
**Depends on**: T6
**Requirement**: LAND-03, LAND-04, LAND-05, LAND-10, LAND-11

**Done when**:

- [x] Unit tests: texts; WhatsApp button → `https://wa.me/5577998008300`, Instagram → `https://instagram.com/usepontove`, both `target="_blank"` `rel="noopener"`; placeholder text
- [x] Gate passes; test count: +4 unit tests

**Tests**: unit
**Gate**: quick
**Commit**: `feat(landing): add hero`

---

### T8: About component

**What**: Section `id="sobre"` on Linho with the "Foto da artesã / ou do ateliê" placeholder, eyebrow, h2 and both paragraphs, with its CSS module.
**Where**: `src/components/About/About.tsx`
**Depends on**: T7
**Requirement**: LAND-03, LAND-06, LAND-10, LAND-11

**Done when**:

- [x] Unit tests: `id="sobre"`, texts, placeholder text
- [x] Gate passes; test count: +3 unit tests

**Tests**: unit
**Gate**: quick
**Commit**: `feat(landing): add about section`

---

### T9: HowItWorks component

**What**: Section `id="como-funciona"` with head (eyebrow, h2, paragraph) and three cards (Peças prontas, Sob medida, Envio para todo o Brasil) with their icons, with its CSS module.
**Where**: `src/components/HowItWorks/HowItWorks.tsx`
**Depends on**: T8
**Requirement**: LAND-03, LAND-06

**Done when**:

- [x] Unit tests: `id="como-funciona"`, head texts, three card titles and texts in order
- [x] Gate passes; test count: +3 unit tests

**Tests**: unit
**Gate**: quick
**Commit**: `feat(landing): add how-it-works section`

---

### T10: Contact component

**What**: Section `id="contato"` on Café with eyebrow, h2, lead, "Chamar no WhatsApp" button and the WhatsApp / Instagram / Localização list, with its CSS module.
**Where**: `src/components/Contact/Contact.tsx`
**Depends on**: T9
**Requirement**: LAND-03, LAND-04, LAND-05, LAND-06, LAND-11

**Done when**:

- [x] Unit tests: `id="contato"`; "Chamar no WhatsApp" and the WhatsApp row → `https://wa.me/5577998008300`; Instagram row → `https://instagram.com/usepontove`; all `target="_blank"` `rel="noopener"`; location text is not a link
- [x] Gate passes; test count: +4 unit tests

**Tests**: unit
**Gate**: quick
**Commit**: `feat(landing): add contact section`

---

### T11: Footer component

**What**: "© 2026 Ponto Vê Ateliê de Crochê" and "Feito à mão, com carinho.", with its CSS module.
**Where**: `src/components/Footer/Footer.tsx`
**Depends on**: T10
**Requirement**: LAND-03

**Done when**:

- [x] Unit test: both texts
- [x] Gate passes; test count: +1 unit test

**Tests**: unit
**Gate**: quick
**Commit**: `feat(landing): add footer`

---

### T12: Compose the landing page

**What**: `page.tsx` renders Header, `<main>` with Hero, About, HowItWorks, Contact, then Footer; e2e suite for the whole page.
**Where**: `src/app/page.tsx`
**Depends on**: T11
**Requirement**: LAND-01, LAND-02, LAND-03, LAND-06, LAND-07, LAND-11, LAND-13

**Done when**:

- [x] e2e: the page's visible text equals `captures/reference.html`'s visible text at 1280px
- [x] e2e: nav links scroll each section to the top; logo returns to the top
- [x] e2e: at 390px nav links hidden and hero buttons full width; at 860px hero/about/contact single column
- [x] e2e: with JavaScript disabled all sections and the 5 external links render
- [x] Pictures `captures/landing-desktop-1280.running.png` and `captures/landing-mobile-390.running.png` saved from browser windows at 1280 and 390 wide, matching `.specs/features/landing-page/captures/landing-desktop-1280.png` and `.specs/features/landing-page/captures/landing-mobile-390.png`
- [x] Gate passes; test count: +6 e2e tests per project

**Tests**: e2e
**Gate**: build
**Commit**: `feat(landing): compose the landing page`

---

## Checks

**C1** - At 1280px the page matches `captures/landing-desktop-1280.png` (LAND-01, AC 1)
Proof: browser captures/landing-desktop-1280.running.png

**C2** - At 390px the page matches `captures/landing-mobile-390.png` (LAND-02, AC 2)
Proof: browser captures/landing-mobile-390.running.png

**C3** - The rendered page's visible text equals `captures/reference.html`'s visible text, and `<html lang="pt-BR">` (LAND-03, AC 3)
Proof: run e2e | ✓ [desktop] landing.spec.ts visible text equals the reference HTML

**C4** - "Fale no WhatsApp" opens `https://wa.me/5577998008300` in a new tab with `rel="noopener"` (LAND-04, AC 4)
Proof: run unit | ✓ Hero > Fale no WhatsApp opens wa.me/5577998008300 in a new tab

**C5** - "Chamar no WhatsApp" and the WhatsApp row open `https://wa.me/5577998008300` in a new tab with `rel="noopener"` (LAND-04, AC 4)
Proof: run unit | ✓ Contact > Chamar no WhatsApp and the WhatsApp row open wa.me/5577998008300 in a new tab

**C6** - "Ver no Instagram" opens `https://instagram.com/usepontove` in a new tab with `rel="noopener"` (LAND-05, AC 5)
Proof: run unit | ✓ Hero > Ver no Instagram opens instagram.com/usepontove in a new tab

**C7** - The Instagram row opens `https://instagram.com/usepontove` in a new tab with `rel="noopener"` (LAND-05, AC 5)
Proof: run unit | ✓ Contact > the Instagram row opens instagram.com/usepontove in a new tab

**C8** - Nav links Sobre, Como funciona, Contato scroll `#sobre`, `#como-funciona`, `#contato` to the top of the window (LAND-06, AC 6)
Proof: run e2e | ✓ [desktop] landing.spec.ts nav links scroll to their sections

**C9** - The logo scrolls the page back to the top (LAND-07, AC 7)
Proof: run e2e | ✓ [desktop] landing.spec.ts logo scrolls to the top

**C10** - `:root` defines `--creme #FCF6EA`, `--linho #EADDCD`, `--areia #C3B0A1`, `--mocha #856B5A`, `--cafe #45200A`, `--terracota #B5694A` (LAND-08, AC 8)
Proof: run e2e | ✓ [desktop] tokens.spec.ts root defines the six palette colours

**C11** - The title is "Ponto Vê Ateliê" and the description is the spec's sentence (LAND-09, AC 9)
Proof: run unit | ✓ layout > metadata has the title and description from the reference

**C12** - The hero placeholder "Foto de destaque de uma peça" renders as a Linho block (LAND-10, AC 10)
Proof: run e2e | ✓ [desktop] landing.spec.ts hero photo placeholder is a Linho block

**C13** - At 860px the nav links are hidden and the hero, about and contact columns stack (LAND-11, AC 11)
Proof: run e2e | ✓ [desktop] landing.spec.ts at 860px nav hides and columns stack

**C14** - With Google fonts blocked, titles use Georgia and text uses Helvetica Neue/Arial (LAND-12, Edge 1)
Proof: run e2e | ✓ [desktop] tokens.spec.ts font fallbacks when web fonts fail

**C15** - With JavaScript disabled every section and the 5 external links render (LAND-13, Edge 2)
Proof: run e2e | ✓ [desktop] landing.spec.ts renders fully without JavaScript

**C16** - The about placeholder "Foto da artesã ou do ateliê" renders as a Creme block on the Linho Sobre section (LAND-14, AC 12)
Proof: run e2e | ✓ [desktop] landing.spec.ts about photo placeholder is a Creme block

---

## Handoff

**Settled mid-build:** none
**Dispatched:** Verifier (returned) and screens (returned) at 57cbe2f
**Walked:** P1, open `/` with no sign-in. At 1280×800 Chrome: page shows header, hero, Sobre, Como funciona, Contato and footer; nav Sobre / Como funciona / Contato scroll to `#sobre` / `#como-funciona` / `#contato`; logo returns to the top; Fale no WhatsApp is `https://wa.me/5577998008300` and Ver no Instagram is `https://instagram.com/usepontove`. At 390×844: nav hidden, hero buttons full width. Pictures saved as `captures/landing-desktop-1280.running.png` and `captures/landing-mobile-390.running.png` from those window sizes, full page.

---

## Phase Execution Map

```
Phase 1 → Phase 2 → Phase 3

Phase 1:  T1 → T2 → T3
Phase 2:  T4 → T5 → T6 → T7 → T8 → T9 → T10 → T11
Phase 3:  T12
```
