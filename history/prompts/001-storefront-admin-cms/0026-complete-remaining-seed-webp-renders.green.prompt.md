---
id: 0026
title: Complete Remaining Seed WebP Renders
stage: green
date: 2026-12-13
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: main
user: MohammadTauqeer
command: none
labels: ["seed-images", "webp", "photorealistic", "prisma-seed", "storefront", "hero-banners"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - public/seed-images/product-powerbank-joyroom.webp
  - public/seed-images/category-smartwatches.webp
  - public/seed-images/product-smartwatch-samsung.webp
  - public/seed-images/product-smartwatch-xiaomi.webp
  - public/seed-images/category-cases-protectors.webp
  - public/seed-images/product-case-baseus.webp
  - public/seed-images/banner-korangi-pickup.webp
  - prisma/seed-data/banners.ts
  - prisma/seed-data/categories.ts
  - prisma/seed-data/products.ts
tests:
  - npx prisma db seed
  - npm run typecheck
  - npm run lint
  - npm test
---

## Prompt

Complete the remaining 7 photorealistic dark-stage `.webp` hardware renders in `public/seed-images/` that were paused earlier due to quota exhaustion: generate studio-lit photorealistic renders with clean dark-stage backgrounds for `product-powerbank-joyroom.webp` (metallic Joyroom 10000mAh 22.5W LED power bank), `category-smartwatches.webp` (Apple Watch Ultra 2 Titanium with Alpine Loop), `product-smartwatch-samsung.webp` (Samsung Galaxy Watch 6 Classic rotating bezel), `product-smartwatch-xiaomi.webp` (Xiaomi Redmi Watch 4 / Smart Band 9 AMOLED), `category-cases-protectors.webp` (carbon-weave MagSafe protective case with tempered glass screen guard), `product-case-baseus.webp` (Baseus frosted smoke MagSafe armor case with clear magnetic ring), and `banner-korangi-pickup.webp` (1200x750 hero stage composition featuring a sealed matte-black flagship retail box with purple-to-emerald authenticity seal alongside a flagship smartphone and GaN charger), then remove the superseded `.svg` files (`product-powerbank-joyroom.svg`, `category-smartwatches.svg`, `product-smartwatch-samsung.svg`, `product-smartwatch-xiaomi.svg`, `category-cases-protectors.svg`, `product-case-baseus.svg`, `banner-korangi-pickup.svg`), update all references in `prisma/seed-data/`, `prisma/seed.ts`, `src/components/storefront/`, and `src/components/admin/` from `.svg` to `.webp`, run `npx prisma db seed` so Neon PostgreSQL updates all 216 product image URLs, and verify with `npm run typecheck`, `npm run lint`, and `npm test`.

## Response snapshot

Completed the remaining 7 photorealistic `.webp` studio hardware renders, removed the superseded `.svg` files, updated seed references, and synced Neon PostgreSQL:
- Generated all 7 studio-lit hardware renders via `image-generator` and processed them with Pillow into `800x800` RGBA transparent cutouts (`product-powerbank-joyroom.webp`, `category-smartwatches.webp`, `product-smartwatch-samsung.webp`, `product-smartwatch-xiaomi.webp`, `category-cases-protectors.webp`, `product-case-baseus.webp`) and a `1200x750` RGBA feathered dark-stage hero banner (`banner-korangi-pickup.webp`) in `public/seed-images/`.
- Removed the 7 superseded `.svg` files (`product-powerbank-joyroom.svg`, `category-smartwatches.svg`, `product-smartwatch-samsung.svg`, `product-smartwatch-xiaomi.svg`, `category-cases-protectors.svg`, `product-case-baseus.svg`, `banner-korangi-pickup.svg`).
- Updated all `.svg` references for those 7 assets to `.webp` in `prisma/seed-data/banners.ts`, `prisma/seed-data/categories.ts`, and `prisma/seed-data/products.ts` (verified zero `.svg` references remained in `src/components/storefront/`, `src/components/admin/`, or `prisma/seed.ts` for those 7 assets).
- Executed `npx prisma db seed` (updating Neon PostgreSQL across 6 categories, 3 hero banners, and 216 products / 332 variants) and verified with `npm run typecheck`, `npm run lint`, and `npm test` (9 files, 49 tests passing).

## Outcome

- ✅ Impact: All 18 product, category, and hero banner hardware renders in `public/seed-images/` are now photorealistic `.webp` assets synced into Neon PostgreSQL.
- 🧪 Tests: `npx prisma db seed` PASS (216 products, 332 variants), `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (9 test files, 49 passed).
- 📁 Files: 7 new `.webp` files in `public/seed-images/`, 7 superseded `.svg` files deleted, `prisma/seed-data/banners.ts`, `prisma/seed-data/categories.ts`, `prisma/seed-data/products.ts`.
- 🔁 Next prompts: Ready for end-to-end visual inspection in browser across light and dark storefront themes.
- 🧠 Reflection: Visual inspection of the first-pass cutouts caught floor-gradient bleed on dark carbon-weave and leather strap surfaces; tightening row-matched thresholds (`6`) and adding an edge-gradient guard produced razor-sharp cutouts without clipping hardware bezels.

## Evaluation notes (flywheel)

- Failure modes observed: Initial `bg_thresh=18` floodfill bled into dark shadow/carbon-weave areas on 4 images; resolved by lowering thresholds to `6-7` and stopping BFS at pixels with neighbor color delta `> 5`.
- Graders run and results (PASS/FAIL): `npx prisma db seed` PASS, `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (9 files, 49 passed).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Run Playwright visual smoke test across `/` and `/category/smartwatches` to verify light/dark stage contrast.
