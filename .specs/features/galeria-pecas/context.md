# Galeria de Peças Context

**Gathered:** 2026-12-04
**Spec:** `.specs/features/galeria-pecas/spec.md` (not written yet - waiting for the storage choice)
**Status:** Spec approved 2026-12-04 - design next

---

## Feature Boundary

A gallery of pieces that the artisan registers, edits and removes by hand (name, description, one photo), shown to visitors on the site. No backend of our own.

Original request: "Quero uma nova feature para o ateliê, nesta feature, vamos disponibilizar uma galeria de peças para a artesã registrar e remover manualmente informações das peças, bem como imagem e descrição. Para isto, precisamos definir uma ferramenta simples para gravar a imagem e a descrição, sem backend até então."

---

## Implementation Decisions

### Where visitors see the gallery

- A page of its own at `/pecas`, with a "Peças" link in the header menu. User chose: "Página /pecas (Recomendado)".

### Fields per piece

- Name, description and one photo, all three required. The name is the card title and the photo's alt text. User chose: "Nome + descrição + 1 foto (Recomendado)".

### Operations

- Register, edit and remove. Editing changes the text and swaps the photo. User chose: "Sim, editar também".

### Where the pieces are stored

- Supabase: Postgres table for the pieces, Supabase Storage bucket for the photos, Supabase Auth for the artisan's login. Asked "Sem backend, onde as peças cadastradas ficam gravadas?"; user asked for a benchmark (below) and then chose: "Prefiro o Supabase, já tenho uma conta nele". Recorded as AD-002.
- Known risk taken with it: free projects pause after ~7 days without database activity.
- Consequence of an online service: the registration tool is reachable on the internet, so it needs a login for the artisan only (auth boundary).

---

## Benchmark: hosted services (researched 2026-12-04)

Figures come mostly from third-party 2026 summaries; the providers' own pricing pages were not reached. Check them before committing.

| Criterion | Firebase (Firestore + Storage + Auth) | Supabase (Postgres + Storage + Auth) | Sanity (headless CMS) | Firestore + Cloudinary | Appwrite Cloud |
| --- | --- | --- | --- | --- | --- |
| Free plan covers photos | No: Cloud Storage needs the Blaze plan (billing account, card) since Feb 2026 | Yes: 1 GB files, 500 MB DB | Yes: 100 GB assets, 10k documents | Yes: Cloudinary 25 credits/month (1 credit = 1 GB storage or bandwidth) | Yes: 2 GB storage |
| Pauses when idle | No | Yes: after ~7 days without DB activity; site offline until restored | Not reported | No | Reported (third-party): after 7 days without development activity |
| Editing screen for the artisan | We build it (form, list, upload, login) | We build it | Ready-made (Sanity Studio, can live at `/studio` inside the Next app), login included | We build it | We build it |
| Login | Firebase Auth (Google/email) | Supabase Auth | Sanity accounts (Google/email), up to 20 users free | Firebase Auth | Appwrite Auth |
| Image resizing/CDN | No (raw files) | Image transforms are a paid feature | Yes, image CDN with resizing | Yes, best of the group | Yes, basic previews |
| Vendors to manage | 1 | 1 | 1 | 2 | 1 |
| Cost risk | Pay-as-you-go with no hard cap; budgets only alert | Hard limits on Free | Free stops at the limit, no overage bill | Hard limits on Free | Hard stop on Free |
| Work to build | High | High | Low | High | High |

### Reading of the benchmark

- **Sanity** gives the artisan a finished editing screen (register, edit, remove, photo upload, login), a free plan that fits a studio's catalogue many times over, and an image CDN. We build only `/pecas`. Trade-off: the tool is Sanity's interface, not our own, and the content lives in Sanity.
- **Firebase** is the one the user named. It works, but photos need the Blaze plan with a card, billing has no hard cap, and we build the whole admin (form, upload, login, list).
- **Supabase** is free and complete, but a small site with few edits risks the 7-day pause, which takes the gallery offline.
- **Firestore + Cloudinary** avoids the card but adds a second vendor and the admin is still ours to build.
- **Appwrite** matches Supabase's shape with a smaller free storage and a reported idle pause.

Sources: firebase pricing summaries (dev.to/androve2k, ployz.dev, omidsaffari.com), supabase (designrevision.com, mykavo.app), sanity (nayankyada.com, pagepro.co), cloudinary.com/documentation/billing_and_plans, appwrite.io/pricing and appwrite.io/blog/post/appwrite-pricing-update.

---

## Deferred Ideas

- Price, stock and sales: belong to the future catalogue/shop feature.

---

## Mid-build decisions (2026-12-05)

- **Reaching `/pecas` on mobile**: the landing hides the header links at 860px and below, so "Peças" was unreachable on phones. Asked; user chose "Botão na hero": a "Ver peças" button in the landing hero, next to the WhatsApp and Instagram buttons, at every width. Departure from the landing reference - to be recorded as AD-005 and added to the spec and tasks after B4 returns (B4 is editing tasks.md).
- **Logo target**: asked whether the logo should lead home; user chose "Sim, logo leva à home (Recomendado)": the logo links to `/` on every page (on the home page it still lands at the top).
