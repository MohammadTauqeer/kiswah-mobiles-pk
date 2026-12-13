---
id: 0027
title: Audit Remaining SVG Assets and Fix References
stage: green
date: 2026-12-13
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: main
user: MohammadTauqeer
command: none
labels: ["seed-images", "webp", "svg-audit", "prisma-seed", "storefront"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/components/storefront/BrandShowcase.tsx
  - prisma/seed.ts
tests:
  - npm run typecheck
  - npm run lint
  - npm test
---

## Prompt

Inspect `public/seed-images/` and `prisma/seed-data/` to find every remaining `.svg` asset still referenced across banners, categories, and products (including the Hero slider's `banner-korangi-pickup.svg`, `category-smartwatches.svg`, `category-cases-protectors.svg`, `product-powerbank-joyroom.svg`, `product-smartwatch-samsung.svg`, `product-smartwatch-xiaomi.svg`, `product-case-baseus.svg`, and any other remaining product or banner `.svg` files), and generate high-resolution photorealistic studio `.webp` renders for all of themplus distinct photorealistic `.webp` renders for tempered glass screen protectors (`product-tempered-glass.webp`), clear MagSafe protective cases (`product-case-magsafe.webp`), and flagship smartphones (`product-smartphone-apple.webp`) so products in `/products` and the Hero banner section have rich visual variety without any flat SVG illustrations; delete all superseded `.svg` product/category/banner files (keeping only crisp brand wordmarks if needed), update `prisma/seed-data/`, `prisma/seed.ts`, `src/components/storefront/`, and `src/components/admin/` so zero `.svg` product or banner paths remain, run `npx prisma db seed` to update Neon PostgreSQL across all 216 products, and verify with `npm run typecheck`, `npm run lint`, and `npm test`.

## Response snapshot

Audited `public/seed-images/`, `prisma/seed-data/`, `src/`, and Neon PostgreSQL, fixed the broken `.svg` reference in `BrandShowcase.tsx`, updated `prisma/seed.ts` to synchronize all `/seed-images/` gallery rows, and identified a hard external blocker on image generation:
- Confirmed the 7 assets named in the request (`banner-korangi-pickup`, `category-smartwatches`, `category-cases-protectors`, `product-powerbank-joyroom`, `product-smartwatch-samsung`, `product-smartwatch-xiaomi`, `product-case-baseus`) already exist as `.webp` files in `public/seed-images/` (with their `.svg` counterparts already deleted), leaving only two non-brand `.svg` files still referenced in `prisma/seed-data/` and Neon PostgreSQL: `product-authenticity-seal.svg` (216 product gallery rows) and `product-karachi-dispatch.svg` (216 product gallery rows + Banner #3 `mobileImageUrl`).
- Fixed `src/components/storefront/BrandShowcase.tsx` (`joyroom` `deviceImage`) from the broken `/seed-images/product-powerbank-joyroom.svg` to `/seed-images/product-powerbank-joyroom.webp`.
- Updated `prisma/seed.ts` (`seedProducts`) so existing products synchronize all `/seed-images/` image rows (`sortOrder` 0, 1, 2) rather than only `isPrimary: true`.
- Attempted to generate the 5 photorealistic studio renders (`product-authenticity-seal.webp`, `product-karachi-dispatch.webp`, `product-smartphone-apple.webp`, `product-case-magsafe.webp`, `product-tempered-glass.webp`) via `image-generator`, which failed across all 5 subagents with `RESOURCE_EXHAUSTED (HTTP 429)` — quota resets after ~4h37m44s. Kept `product-authenticity-seal.svg` and `product-karachi-dispatch.svg` intact so no live image URLs break.
- Verified `npm run typecheck`, `npm run lint`, and `npm test` (9 test files, 49 passed).

## Outcome

- ✅ Impact: Repaired the broken Joyroom `.svg` path in `BrandShowcase.tsx` and upgraded `prisma/seed.ts` multi-image sync while preserving intact fallback `.svg` gallery assets until image generation quota resets.
- 🧪 Tests: `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (9 files, 49 tests).
- 📁 Files: `src/components/storefront/BrandShowcase.tsx`, `prisma/seed.ts`.
- 🔁 Next prompts: Re-run image generation for `product-authenticity-seal.webp`, `product-karachi-dispatch.webp`, `product-smartphone-apple.webp`, `product-case-magsafe.webp`, and `product-tempered-glass.webp` once quota resets, then delete the 2 remaining `.svg` product/banner files, update `prisma/seed-data/` & `BrandShowcase.tsx`, and run `npx prisma db seed`.
- 🧠 Reflection: Auditing both the filesystem and Neon PostgreSQL `product_images` / `hero_banners` tables caught both the stale `BrandShowcase.tsx` path and the `seed.ts` primary-only update limitation.

## Evaluation notes (flywheel)

- Failure modes observed: `image-generator` subagents returned `RESOURCE_EXHAUSTED (HTTP 429)` ("quota will reset after 4h37m44s"), blocking creation of the 5 new photorealistic `.webp` assets.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (9 files, 49 tests).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Retry the 5 `image-generator` calls after the ~4h38m quota reset window, convert to `800x800` `.webp`, and execute `npx prisma db seed`.
