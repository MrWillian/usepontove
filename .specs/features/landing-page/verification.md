# Landing page verification

**Verdict**: PASS
**Proofs**: `proofs.md` at 419ad55
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `captures/landing-desktop-1280.running.png` | yes - 1280x2847, same size as the capture; a throwaway render of the built page at 1280 gave the same bytes (sha256 prefix `81fc4c67977a`), so a page that differed would produce a different picture |
| C2 | `captures/landing-mobile-390.running.png` | yes - 390x4043, same size as the capture; a throwaway render of the built page at 390 gave the same bytes (`03894f647dd6`), so a page that differed would produce a different picture |
| C3 | `landing.spec.ts` `visible text equals the reference HTML` | yes - compares the whole `body.innerText` of the page with the reference's, whitespace-normalised, and asserts `html lang` is `pt-BR` |
| C4 | `Hero.test.tsx` `Fale no WhatsApp opens wa.me/5577998008300 in a new tab` | yes - exact `href`, `target="_blank"`, `rel="noopener"` |
| C5 | `Contact.test.tsx` `Chamar no WhatsApp and the WhatsApp row open wa.me/5577998008300 in a new tab` | yes - button and row (found by different names) both get exact `href`, `target`, `rel` |
| C6 | `Hero.test.tsx` `Ver no Instagram opens instagram.com/usepontove in a new tab` | yes - exact `href`, `target`, `rel` |
| C7 | `Contact.test.tsx` `the Instagram row opens instagram.com/usepontove in a new tab` | yes - exact `href`, `target`, `rel` |
| C8 | `landing.spec.ts` `nav links scroll to their sections` | yes - clicks each link at 1280 and polls the target section's top to ~0 (the at-page-end allowance only helps `contato`) |
| C9 | `landing.spec.ts` `logo scrolls to the top` | yes - scrolls to `contato` first, then asserts `scrollY < 2` after the logo click |
| C10 | `tokens.spec.ts` `root defines the six palette colours` | yes - reads the six custom properties from `html` and compares each to its hex |
| C11 | `layout.test.tsx` `metadata has the title and description from the reference` | yes - `toBe` on the exact title and the exact description sentence |
| C12 | `landing.spec.ts` `hero photo placeholder is a Linho block` | yes - asserts hero `.photo` background `rgb(234, 221, 205)` (Linho) only |
| C13 | `landing.spec.ts` `at 860px nav hides and columns stack` | yes - at exactly 860 the nav is hidden and hero, about, contact stack; my 859/861 probes agree (see Findings) |
| C14 | `tokens.spec.ts` `font fallbacks when web fonts fail` | yes - `Georgia` on `h1`; both `Helvetica Neue` and `Arial` on body, Helvetica Neue first |
| C15 | `landing.spec.ts` `renders fully without JavaScript` | yes - JS off; every section visible, footer text, 3 `wa.me` and 2 `instagram.com/usepontove` links |
| C16 | `landing.spec.ts` `about photo placeholder is a Creme block` | yes - `#sobre .photo` background `rgb(252, 246, 234)` (Creme) |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| C12 and LAND-10 say both placeholders are Linho blocks, but the product, the reference and the test draw the About photo in Creme; nothing is recorded as a departure | `e2e/landing.spec.ts:92` expected Creme for About; reference `.about .photo` is Creme | LAND-14 + C16 for About as Creme; C12 asserts only the Hero as Linho | 419ad55 (C12 now holds; C16 proves LAND-14) |
| C14 asserts the body font stack with an alternation, so dropping "Helvetica Neue" or "Arial" leaves it green | `e2e/tokens.spec.ts:42` used an alternation that passed with either name missing | assert Georgia, Helvetica Neue and Arial, Helvetica Neue before Arial | 403cd0a |

## Own examples (throwaway, not committed)

Run against `next start` on the build at HEAD with Chrome; the script and server were removed afterwards.

- LAND-11 on the other side of the boundary (861 and 1024 wide, plus 859): at 861 and 1024 the nav is `display: flex` and hero, about and contact are not stacked; at 859 and 860 the nav is `none` and all three stack. The bound sits on 860, as the spec says. No break. `landing.spec.ts` only tests 860 and narrower, so a breakpoint moved to 900 would stay green, but the product is right.
- LAND-04 and LAND-05 over the whole page, not component by component: the 5 external links (Hero 2, Contact 3) all carry `target="_blank"` and `rel="noopener"`, and point to `https://wa.me/5577998008300` (3) and `https://instagram.com/usepontove` (2); the 4 in-page links carry no `target` or `rel`. LAND-09: title and meta description are read back from the served page and equal the spec. No break.
