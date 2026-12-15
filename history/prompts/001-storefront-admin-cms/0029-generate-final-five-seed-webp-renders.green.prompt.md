---
id: 0029
title: Generate Final Five Seed WebP Renders
stage: green
date: 2026-12-15
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: main
user: MohammadTauqeer
command: none
labels: ["seed-images", "webp", "photorealistic", "prisma-seed", "storefront", "verification"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - public/seed-images/product-authenticity-seal.webp
  - public/seed-images/product-karachi-dispatch.webp
  - public/seed-images/product-smartphone-apple.webp
  - public/seed-images/product-case-magsafe.webp
  - public/seed-images/product-tempered-glass.webp
  - prisma/seed-data/banners.ts
  - prisma/seed-data/products.ts
  - src/components/storefront/BrandShowcase.tsx
tests:
  - npx prisma db seed
  - npm run typecheck
  - npm run lint
  - npm test
  - npm run build
---

## Prompt

Generate and process the remaining 5 photorealistic 800x800 RGBA `.webp` renders in `public/seed-images/` (`product-authenticity-seal.webp`, `product-karachi-dispatch.webp`, `product-smartphone-apple.webp`, `product-case-magsafe.webp`, and `product-tempered-glass.webp`), delete `product-authenticity-seal.svg` and `product-karachi-dispatch.svg`, wire all 5 `.webp` files into `prisma/seed-data/banners.ts`, `prisma/seed-data/products.ts`, and `src/components/storefront/BrandShowcase.tsx`, run `npx prisma db seed`, and verify with `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.

## Response snapshot

Generated and processed all 5 remaining photorealistic `800x800` RGBA `.webp` renders, removed the final 2 non-brand `.svg` files, wired every asset into seed data and storefront UI, re-seeded Neon PostgreSQL, and verified all checks:
- Generated studio renders via `image-generator` and processed them with Pillow (`800x800`, `RGBA`) into `public/seed-images/product-authenticity-seal.webp`, `public/seed-images/product-karachi-dispatch.webp`, `public/seed-images/product-smartphone-apple.webp`, `public/seed-images/product-case-magsafe.webp`, and `public/seed-images/product-tempered-glass.webp` (including dark-mode inspection, drop-shadow cleanup, anti-aliased circular cutout on the authenticity medallion, and translucent glass rendering on the clear MagSafe case and tempered glass protector).
- Deleted `public/seed-images/product-authenticity-seal.svg` and `public/seed-images/product-karachi-dispatch.svg`.
- Updated `prisma/seed-data/banners.ts` (Banner #3 `mobileImageUrl` -> `/seed-images/product-karachi-dispatch.webp`), `prisma/seed-data/products.ts` (Apple smartphones -> `product-smartphone-apple.webp`, MagSafe/clear cases -> `product-case-magsafe.webp`, glass/film/lens protector models -> `product-tempered-glass.webp`, gallery `sortOrder` 1 & 2 -> `product-authenticity-seal.webp` & `product-karachi-dispatch.webp`), and `src/components/storefront/BrandShowcase.tsx` (Apple `deviceImage` -> `/seed-images/product-smartphone-apple.webp`).
- Ran `npx prisma db seed` (216 products, 332 variants, 6 categories, 8 brands, 6 FAQs) and verified zero `.svg` product or banner URLs remain in Neon PostgreSQL.
- Verified `npm run typecheck` PASS, `npm run lint` PASS (no ESLint warnings or errors), `npm test` PASS (9 test files, 49 tests), and `npm run build` PASS.

## Outcome

- ✅ Impact: 100% of product, category, and hero banner assets in `public/seed-images/` and Neon PostgreSQL are now photorealistic `.webp` renders; only `brand-*.svg` wordmarks remain as `.svg`.
- 🧪 Tests: `npx prisma db seed` PASS, `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (9 files, 49 tests), `npm run build` PASS.
- 📁 Files: 5 new `800x800` RGBA `.webp` files in `public/seed-images/`, 2 `.svg` files deleted, `prisma/seed-data/banners.ts`, `prisma/seed-data/products.ts`, `src/components/storefront/BrandShowcase.tsx`.
- 🔁 Next prompts: Ready for browser visual smoke testing or production deployment.
- 🧠 Reflection: Compositing all 5 RGBA cutouts over `#09090B` before shipping caught perimeter shadow halos on `product-authenticity-seal.webp` and `product-karachi-dispatch.webp` as well as opaque white fills on the clear MagSafe case and tempered glass.

## Evaluation notes (flywheel)

- Failure modes observed: Initial white-background floodfill left light gray drop-shadow artifacts on dark mode and opaque white fills inside clear polycarbonate/glass regions; resolved via tuned shadow thresholds, translucent glass masking, and an anti-aliased circular cutout for the medallion.
- Graders run and results (PASS/FAIL): `npx prisma db seed` PASS, `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (9 files, 49 passed), `npm run build` PASS.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Visually verify `/` and `/products` in light and dark modes in Playwright or headless browser.
