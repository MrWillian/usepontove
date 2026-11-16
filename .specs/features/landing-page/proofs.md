# landing-page proofs

**HEAD**: 419ad55
**Tree**: clean
**Shell**: /bin/sh
**Result**: 19 pass, 0 fail

| Check | Proof | Result |
| --- | --- | --- |
| C1 | `browser captures/landing-desktop-1280.running.png` | pass |
| C2 | `browser captures/landing-mobile-390.running.png` | pass |
| C3 | `run e2e / ✓ [desktop] landing.spec.ts visible text equals the reference HTML` | pass |
| C4 | `run unit / ✓ Hero > Fale no WhatsApp opens wa.me/5577998008300 in a new tab` | pass |
| C5 | `run unit / ✓ Contact > Chamar no WhatsApp and the WhatsApp row open wa.me/5577998008300 in a new tab` | pass |
| C6 | `run unit / ✓ Hero > Ver no Instagram opens instagram.com/usepontove in a new tab` | pass |
| C7 | `run unit / ✓ Contact > the Instagram row opens instagram.com/usepontove in a new tab` | pass |
| C8 | `run e2e / ✓ [desktop] landing.spec.ts nav links scroll to their sections` | pass |
| C9 | `run e2e / ✓ [desktop] landing.spec.ts logo scrolls to the top` | pass |
| C10 | `run e2e / ✓ [desktop] tokens.spec.ts root defines the six palette colours` | pass |
| C11 | `run unit / ✓ layout > metadata has the title and description from the reference` | pass |
| C12 | `run e2e / ✓ [desktop] landing.spec.ts hero photo placeholder is a Linho block` | pass |
| C13 | `run e2e / ✓ [desktop] landing.spec.ts at 860px nav hides and columns stack` | pass |
| C14 | `run e2e / ✓ [desktop] tokens.spec.ts font fallbacks when web fonts fail` | pass |
| C15 | `run e2e / ✓ [desktop] landing.spec.ts renders fully without JavaScript` | pass |
| C16 | `run e2e / ✓ [desktop] landing.spec.ts about photo placeholder is a Creme block` | pass |
| Build | `npm run build` | pass |
| Build | `npx tsc --noEmit` | pass |
| Build | `npm run lint` | pass |

## Output

`Run e2e` - exit 0

```
(Use `node --trace-warnings ...` to show where the warning was created)
(node:158435) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:159464) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:159472) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:159483) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:159496) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:159504) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
(node:160364) Warning: The 'NO_COLOR' env is ignored due to the 'FORCE_COLOR' env being set.
(Use `node --trace-warnings ...` to show where the warning was created)
```

`Run unit` - exit 0

```
 ✓ src/components/Hero/Hero.test.tsx > Hero > Ver no Instagram opens instagram.com/usepontove in a new tab 15ms
 ✓ src/components/Hero/Hero.test.tsx > Hero > shows the photo placeholder 6ms
 ✓ src/components/Contact/Contact.test.tsx > Contact > has id contato 39ms
 ✓ src/components/Contact/Contact.test.tsx > Contact > Chamar no WhatsApp and the WhatsApp row open wa.me/5577998008300 in a new tab 141ms
 ✓ src/components/Contact/Contact.test.tsx > Contact > the Instagram row opens instagram.com/usepontove in a new tab 20ms
 ✓ src/components/Contact/Contact.test.tsx > Contact > location text is not a link 7ms
 ✓ src/components/Header/Header.test.tsx > Header > logo links to # with aria-label Ponto Vê Ateliê, início 127ms
 ✓ src/components/Header/Header.test.tsx > Header > Sobre links to #sobre 10ms
 ✓ src/components/Header/Header.test.tsx > Header > Como funciona links to #como-funciona 9ms
 ✓ src/components/Header/Header.test.tsx > Header > Contato links to #contato 9ms

 Test Files  8 passed (8)
      Tests  23 passed (23)
   Start at  22:17:56
   Duration  1.72s (environment 67%, setup 18%, tests 9%, transform 4%, worker 1%, import 1%)
```
