---
id: 0012
title: Fix Seed SVG XML and Image Paths
stage: green
date: 2026-12-11
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: none
labels: ["seed-images", "svg", "xml", "storefront", "admin"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - public/seed-images/banner-flagship-tech.svg
  - public/seed-images/banner-korangi-pickup.svg
  - public/seed-images/banner-power-accessories.svg
  - public/seed-images/brand-anker.svg
  - public/seed-images/brand-apple.svg
  - public/seed-images/brand-audionic.svg
  - public/seed-images/brand-baseus.svg
  - public/seed-images/brand-joyroom.svg
  - public/seed-images/brand-samsung.svg
  - public/seed-images/brand-ugreen.svg
  - public/seed-images/brand-xiaomi.svg
  - public/seed-images/category-cases-protectors.svg
  - public/seed-images/category-chargers-cables.svg
  - public/seed-images/category-earbuds-audio.svg
  - public/seed-images/category-power-banks.svg
  - public/seed-images/category-smartphones.svg
  - public/seed-images/category-smartwatches.svg
  - public/seed-images/product-authenticity-seal.svg
  - public/seed-images/product-karachi-dispatch.svg
  - src/components/admin/BannersManager.tsx
  - src/components/storefront/HeroSlider.tsx
tests:
  - python xml.etree.ElementTree validation across all 19 SVGs in public/seed-images/ (PASS)
  - Playwright Chrome check across /, /products, PDP, /category/smartphones, and all 19 /seed-images/*.svg (0 broken images)
  - npm run typecheck (PASS)
  - npm run lint (PASS)
  - npm test (4 test files, 27 tests PASS)
---

## Prompt

Inspect `public/seed-images/` and the image URLs seeded in `prisma/seed-data/` and `src/components/storefront/` (`HeroSlider.tsx`, `FeaturedCategories.tsx`, `ProductCard.tsx`, `BrandShowcase.tsx`), ensure every referenced image file exists on disk with valid XML/image headers and renders without broken icons in the browser, and re-run `npx prisma db seed` if any path was updated.

## Response snapshot

- Found 12 of 19 SVGs in `public/seed-images/` had unescaped `&` characters in `<text>` nodes causing strict XML parse failures and broken image icons (`naturalWidth === 0`) in Chrome, and all 19 SVGs lacked `<?xml version="1.0" encoding="UTF-8"?>` headers and explicit `width`/`height` attributes.
- Escaped all unescaped `&` as `&amp;`, added `<?xml version="1.0" encoding="UTF-8"?>` and explicit `width`/`height` matching `viewBox` to all 19 SVGs, and verified strict XML well-formedness.
- Verified all seeded paths in `prisma/seed-data/` (`banners.ts`, `brands.ts`, `categories.ts`, `products.ts`) and live PostgreSQL records match existing files on disk (no seed path updates needed, so `npx prisma db seed` was not required).
- Fixed a stale non-existent default banner path `/seed-images/hero-flagship-tech.svg` in `src/components/admin/BannersManager.tsx` to `/seed-images/banner-flagship-tech.svg`, and updated `src/components/storefront/HeroSlider.tsx` from `object-cover` to `object-contain` so wide `1440x520` banner SVGs are not horizontally clipped.
- Verified with Playwright Chrome (`broken=0` across `/`, `/products`, PDP, `/category/smartphones`, and all 19 direct SVG checks), `npm run typecheck`, `npm run lint`, and `npm test` (27/27 passed).

## Outcome

- ✅ Impact: All 19 seeded SVG assets parse as valid XML and render cleanly without broken icons or horizontal banner clipping across storefront and admin views.
- 🧪 Tests: XML parse check (19/19 PASS), Playwright Chrome image check (0 broken across all routes & 19 SVGs), `npm run typecheck` (PASS), `npm run lint` (PASS), `npm test` (27/27 PASS).
- 📁 Files: 19 SVGs in `public/seed-images/`, `src/components/admin/BannersManager.tsx`, `src/components/storefront/HeroSlider.tsx`.
- 🔁 Next prompts: Optional `npx playwright test` for full E2E regression suite.
- 🧠 Reflection: Visual screenshot inspection caught `object-cover` horizontal clipping on `HeroSlider.tsx` in addition to the XML entity parse failures.

## Evaluation notes (flywheel)

- Failure modes observed: Unescaped `&` in SVG `<text>` nodes caused silent `naturalWidth === 0` broken images in Chrome even though HTTP returned 200 `image/svg+xml`; `BannersManager.tsx` also had a stale `/seed-images/hero-flagship-tech.svg` default.
- Graders run and results (PASS/FAIL): XML validation PASS, Playwright DOM/visual check PASS, typecheck PASS, lint PASS, Vitest PASS.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Add an automated XML/SVG validation check to CI or tests.
