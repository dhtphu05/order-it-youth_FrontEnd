# Showcase Xuân Tình Nguyện 2026

The showcase is the visual recap of **Gùi Xuân Gieo Bản Nhỏ**, held at A Lưới on **31 January–1 February 2026**. The frontend refresh does not change the campaign year or attach later donations to that edition.

The original campaign homepage lives at `/2026` with its existing anchors and certificate lookup. The redesign lives at `/showcase-2026`. Use the **Chiến dịch 2026** and **Bản tổng kết** links in the header to switch versions.

## Content and images

Edit `lib/recap-2026.ts` for copy, chapters and verified statistics. Keep the stable chapter IDs `community`, `sharing` and `connection`: navigation and gallery filters use them. The original `components/activities.tsx` supplies the activity counts; `components/hero.tsx` supplies the dates. These are repository campaign records, not independently audited impact figures. Add a source when adding a new fact. Do not invent testimonials, people or outcomes.

The 36 photographs come from the existing `public/xtn26` campaign gallery. The Sharp script contains an explicit allowlist, visually reviewed captions and chapter assignments. Original JPGs and artwork remain intact; `logo_tt.jpg` is unrelated and excluded. Rights and consent for these existing photographs remain the responsibility of the campaign organizers. Do not replace campaign photos with unrelated stock images.

To prepare an added or replaced photograph:

1. Add the original to `public/xtn26` and update the allowlist/caption/chapter in `scripts/prepare-recap-media.mjs`. Keep existing order and IDs stable; append new photos.
2. Run `pnpm media:prepare` using the locked Sharp version. Review the resulting image, caption and focal point.
3. Commit the script, generated `lib/recap-media.json`, optimized WebPs and original together. Remove superseded fingerprinted WebPs only when no manifest or source refers to them.

The deterministic pipeline auto-orients images, strips source metadata, preserves aspect ratios, limits the hero to 3,840 pixels and other images to 2,560 pixels, and lowers WebP quality to meet the 500 KB hero / 800 KB gallery budgets. It records dimensions, blur data URLs, source and output SHA-256 hashes, provenance and byte counts. Output names contain content fingerprints. `campaign-title.webp` flattens the 14 MB embedded-bitmap title SVG for the hero, preserving the original artwork.

The original campaign identity is reused visibly: `public/bg3.png` supplies the terraced-field spring backdrop (peach blossoms and gùi basket), `public/new_title2.svg` supplies the campaign title artwork, and `public/logo.svg` supplies the three official partner logos. The pipeline prepares `background.webp` (maximum 2,560 px / 450 KB), `campaign-title.webp` (maximum 1,400 px / 450 KB) and transparent `partner-logos.webp` (maximum 854 px / 80 KB). `recapArtwork` exports their metadata from `lib/recap-2026.ts`; the manifest records source/output SHA-256 hashes and dimensions. These stable artwork filenames are regenerated deterministically. Preserve the original logos and their proportions. A 48 px PNG favicon is also derived from `public/final_main_logo.png`, so browsers do not download the 472 KB master as an icon.

A clean production checkout uses committed outputs; it needs no OpenAPI, image processing or backend call during the build. `next/image` creates smaller responsive variants on demand. Use `sizes` and intrinsic dimensions on every image; only the hero receives preload. A caption/alt fallback remains available when the lightbox cannot load an image.

## Fonts and component sources

Be Vietnam Pro weights 400, 500, 600, 700 and 800 are self-hosted in `public/fonts`. These WOFF2s contain the full glyph set, including Vietnamese; they were converted without subsetting from Google Fonts' Be Vietnam Pro TTF release. The unchanged SIL Open Font License is in `public/fonts/BeVietnamPro-OFL.txt`. Production makes no Google Fonts request. Upstream: [Google Fonts Be Vietnam Pro](https://github.com/google/fonts/tree/main/ofl/bevietnampro).

**Recap Display italic**, a modified derivative of [Google Fonts Lora italic](https://github.com/google/fonts/tree/main/ofl/lora), is self-hosted at the existing `public/fonts/lora-italic.woff2` path. The variable 400–700 font retains all original Latin/Vietnamese characters, combining marks, punctuation, fractions, mathematical symbols and currencies; only Cyrillic ranges are excluded (778 → 536 mapped characters). Its internal family/PostScript names are renamed to Recap Display / RecapDisplay-Italic because the original OFL reserves the name Lora. Original copyright/trademark notices and the unchanged `public/fonts/Lora-OFL.txt` are preserved. The resulting font is 57,340 bytes, down from 91,580 bytes. Use `style: "italic"` and `weight: "400 700"` with `next/font/local`.

To reproduce this optional authoring step, download the [primary source TTF](https://raw.githubusercontent.com/google/fonts/main/ofl/lora/Lora-Italic%5Bwght%5D.ttf), install `fonttools==4.68.0` and `brotli==1.2.1` in an isolated Python environment, and run `python scripts/prepare-display-font.py /path/to/Lora-Italic[wght].ttf`. The script checks source SHA-256 `22d8d8854b53807aa664ca34f2031a9ed57a1d0dea296b8b96cdd3aad937a2b3`, subsets conservatively, renames the derivative and writes the committed WOFF2. Production builds use the committed result and need no Python tools or font download.

The following small components are adapted to the campaign design system. Their sources and terms must stay with the project:

| Component | Upstream | Terms |
| --- | --- | --- |
| Number Ticker | [Magic UI registry](https://magicui.design/r/number-ticker.json) | [MIT](https://github.com/magicuidesign/magicui/blob/main/LICENSE.md), copyright Magic UI |
| Scroll Reveal | [React Bits source](https://github.com/DavidHDev/react-bits/blob/main/src/content/TextAnimations/ScrollReveal/ScrollReveal.jsx) | [MIT + Commons Clause](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md), copyright David Haz; website use permitted, redistribution as a standalone component product restricted |
| Focus Cards | [Aceternity free registry](https://ui.aceternity.com/registry/focus-cards.json) | [Aceternity license](https://ui.aceternity.com/licence); use in this end product, not resale as a component/template |

Installed packages retain their own license files. GSAP/ScrollTrigger handle the two cinematic timelines and load only on desktop with motion enabled; the once-only word reveal uses IntersectionObserver and native animations. Motion handles local UI transitions; React Photo Album and Yet Another React Lightbox provide the image album and viewer. Native scrolling, keyboard operation and direct anchor links remain available. Reduced motion disables pinning, parallax and scrub. Below 1,024 pixels the story reads vertically.

## Verification and release

Use Node 22 and pnpm 10.28.0. Run `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` and `pnpm test:e2e`. `pnpm dev` starts Next.js directly; regenerate the committed API client explicitly with `pnpm orval` only when intentionally updating the API schema. Browser tests use mocked API responses so gallery, donations, certificates and commerce can be checked without a live backend. Test actual backend integration separately when the service is available.

Review 360/390/768/1,440 pixel layouts, forward/backward scrolling, direct section links, gallery keyboard/zoom/close/focus restoration, certificate downloads and checkout. Verify that every chapter is readable with reduced motion or before hydration. Use a Vercel Preview for stakeholder review; promote only the exact tested SHA and retain the previous deployment for rollback.

Performance targets are mobile Lighthouse Performance ≥90 and Accessibility ≥95, LCP ≤2.5s, CLS ≤0.1 and field INP p75 ≤200ms when enough real traffic exists. They require measurement on the deployed build and an Android device/trace; source-level image budgets or automated browser tests alone do not establish those results.

## Local verification — 23 November 2026

- A clean copy with no `node_modules`, build cache or local environment file passed frozen offline install, production build and all four media integrity tests using Node 22 / pnpm 10.28.0. Production compilation uses only the committed API client and media.
- Strict TypeScript and ESLint pass. Legacy lint warnings remain; they are not suppressed build errors. Production dependency audit reports zero known vulnerabilities for the locked graph.
- Playwright passes 40/40 checks across Chromium, Firefox, WebKit and mobile Chromium. Coverage includes the original artwork at 360/390/768/1,440 px, gallery controls and fallback, certificate lookup/download, donation retry/pagination, mocked checkout, both desktop pins, reverse scrolling, resize, reduced motion, keyboard/focus and readable content before hydration. Automated WCAG AA scans pass.
- Lighthouse 13.6 against the local production build produced **Performance 83 / Accessibility 100** with default simulated mobile throttling (LCP 4.72 s, TBT 38 ms, CLS 0.00018). A separate run with applied DevTools mobile throttling produced **Performance 93 / Accessibility 100** (LCP 2.13 s, TBT 212 ms, CLS 0.00018). Both results must be retained; the default performance target is not yet met. [The two throttling methods differ](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md). Local results do not establish deployed performance, physical Android frame rates or field INP. The final pass reduced initial transfer from 806 KB to 727 KB by subsetting the display font and deferring desktop GSAP engines. Further performance work should target the remaining initial font/client bundle payload, with the default simulated score tracked separately from applied throttling.
- Reports and screenshots are local artifacts under ignored `artifacts/`; Playwright writes `playwright-report/` and `test-results/`.
- Vercel Preview, live backend checks and production promotion have not been performed. This workspace has no configured Vercel project/authentication. Review the local build first, then deploy the exact reviewed commit as a Preview and repeat deployed measurements before production promotion.
