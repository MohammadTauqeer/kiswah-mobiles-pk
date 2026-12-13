---
id: 0017
title: Upgrade Seed Images to Photorealistic Studio WebP Renders
stage: green
date: 2026-12-12
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: none
labels: ["seed-images", "webp", "photorealistic", "storefront", "hero-banners"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - public/seed-images/product-smartphone-samsung.webp
  - public/seed-images/category-smartphones.webp
  - public/seed-images/product-smartphone-xiaomi.webp
  - public/seed-images/category-earbuds-audio.webp
  - public/seed-images/product-earbuds-audionic.webp
  - public/seed-images/product-earbuds-baseus.webp
  - public/seed-images/category-chargers-cables.webp
  - public/seed-images/product-charger-ugreen.webp
  - public/seed-images/category-power-banks.webp
  - public/seed-images/banner-flagship-tech.webp
  - public/seed-images/banner-power-accessories.webp
  - prisma/seed.ts
  - prisma/seed-data/banners.ts
  - prisma/seed-data/categories.ts
  - prisma/seed-data/products.ts
  - src/components/storefront/BrandShowcase.tsx
  - src/components/storefront/FeaturedCategories.tsx
  - src/components/storefront/PdpGallery.tsx
  - src/services/product.service.ts
  - src/components/admin/BannersManager.tsx
  - src/components/admin/CategoriesManager.tsx
  - src/components/admin/ImageManager.tsx
  - src/components/admin/ProductForm.tsx
  - tests/integration/order-service.test.ts
tests:
  - npm run typecheck
  - npm run lint
  - npm test
---

## Prompt

Upgrade all product and category seed images in `public/seed-images/` (`product-smartphone-samsung.svg`, `product-smartphone-xiaomi.svg`, `product-earbuds-audionic.svg`, `product-earbuds-baseus.svg`, `product-charger-ugreen.svg`, `product-powerbank-joyroom.svg`, `product-smartwatch-samsung.svg`, `product-smartwatch-xiaomi.svg`, `product-case-baseus.svg`, `banner-flagship-tech.svg`, `banner-power-accessories.svg`, `banner-korangi-pickup.svg`, and category-*.svg) into photorealistic, ultra-detailed 3D studio hardware product photographs and renders on transparent/dark stage backgroundsdepicting the genuine real-world devices in authentic retail finishes (such as an authentic Titanium Black Samsung Galaxy S24 Ultra with quad-camera array and S-Pen, genuine Apple iPhone 15 Pro Max in Natural Titanium with triple lenses, actual matte-black Anker Nano II 65W GaN and Baseus 100W GaN chargers with brass prongs and illuminated USB-C ports, authentic Anker Soundcore R50i wireless earbuds with charging case, real Xiaomi Smart Band 9 with AMOLED screen, and realistic carbon-weave MagSafe cases with physical specular highlights, lens reflections, brushed metallic textures, and accurate brand insignias) so the storefront cards and hero displays feature authentic product imagery instead of abstract icons or stylized illustrations, then verify with `npm run typecheck` and `npm run lint`.

## Response snapshot

- Generated 9 photorealistic studio hardware renders via `image-generator` (Galaxy S24 Ultra Titanium Black + S-Pen, iPhone 15 Pro Max Natural Titanium, Xiaomi 14T Pro Obsidian Black, Anker Soundcore R50i, Audionic Airbud 595 Flip, Baseus Bowie M2s Pro ANC, Anker 65W GaN + Baseus 100W GaN + braided cable, Ugreen Nexode 140W GaN, Anker 737 PowerCore 24K 140W).
- Processed those 9 renders into transparent dark-stage `.webp` cutouts and composited 2 matching 1200x750 `.webp` hero banners (`banner-flagship-tech.webp`, `banner-power-accessories.webp`) in `public/seed-images/`.
- Updated all seed data, `prisma/seed.ts` banner synchronization, storefront/admin fallback paths, and integration test fixture paths to `.webp`, removed the 11 replaced `.svg` files, and re-ran `npx prisma db seed`.
- Remaining 7 assets (`product-powerbank-joyroom.svg`, `category-smartwatches.svg`, `product-smartwatch-samsung.svg`, `product-smartwatch-xiaomi.svg`, `category-cases-protectors.svg`, `product-case-baseus.svg`, `banner-korangi-pickup.svg`) were kept intact on their working `.svg` paths because `image-generator` hit `RESOURCE_EXHAUSTED` (HTTP 429; resets after ~4h57m).
- Verified `npm run typecheck`, `npm run lint`, and `npm test` (4 files, 27 tests passed).

## Outcome

- ✅ Impact: Replaced 11 abstract smartphone, earbuds, charger, power-bank, and hero-banner SVGs with photorealistic transparent WebP studio hardware imagery across storefront cards, category circles, PDP galleries, and hero banners.
- 🧪 Tests: `npm run typecheck` passed, `npm run lint` passed with zero warnings/errors, `npm test` passed (4 files, 27 tests).
- 📁 Files: 11 new `.webp` assets in `public/seed-images/`, 11 replaced `.svg` files removed, 13 `.ts`/`.tsx` files updated, DB re-seeded.
- 🔁 Next prompts: Generate the remaining 7 hardware renders (`product-powerbank-joyroom`, `category-smartwatches`, `product-smartwatch-samsung`, `product-smartwatch-xiaomi`, `category-cases-protectors`, `product-case-baseus`, `banner-korangi-pickup`) once the image-generation quota resets.
- 🧠 Reflection: Row-matched edge floodfill cleanly isolated dark matte devices without clipping bezels while keeping file sizes between 23KB and 74KB.

## Evaluation notes (flywheel)

- Failure modes observed: Nano Banana `image-generator` hit `RESOURCE_EXHAUSTED` (HTTP 429) after generating 9 renders; high-threshold floodfill initially clipped dark matte cases until constrained with row-matched margin median and step delta.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (27/27).
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): Re-run the remaining 7 `image-generator` prompts after quota reset and run the same `.webp` processing + `npx prisma db seed` sync.
