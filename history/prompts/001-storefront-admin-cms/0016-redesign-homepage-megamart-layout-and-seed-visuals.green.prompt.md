---
id: 0016
title: Redesign Homepage MegaMart Layout and Seed Visuals
stage: green
date: 2026-12-12
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: none
labels: ["storefront", "homepage", "megamart-layout", "svg", "seed"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/app/(storefront)/page.tsx
  - src/components/storefront/SectionHeader.tsx
  - src/components/storefront/HeroSlider.tsx
  - src/components/storefront/FlashDealsSection.tsx
  - src/components/storefront/ProductCard.tsx
  - src/components/storefront/FeaturedCategories.tsx
  - src/components/storefront/BrandShowcase.tsx
  - src/components/storefront/Footer.tsx
  - prisma/seed-data/products.ts
  - prisma/seed.ts
  - public/seed-images/banner-flagship-tech.svg
  - public/seed-images/category-smartphones.svg
  - public/seed-images/category-earbuds-audio.svg
  - public/seed-images/category-chargers-cables.svg
  - public/seed-images/category-power-banks.svg
  - public/seed-images/category-smartwatches.svg
  - public/seed-images/category-cases-protectors.svg
  - public/seed-images/product-smartphone-samsung.svg
  - public/seed-images/product-smartphone-xiaomi.svg
  - public/seed-images/product-earbuds-audionic.svg
  - public/seed-images/product-earbuds-baseus.svg
  - public/seed-images/product-charger-ugreen.svg
  - public/seed-images/product-powerbank-joyroom.svg
  - public/seed-images/product-smartwatch-samsung.svg
  - public/seed-images/product-smartwatch-xiaomi.svg
  - public/seed-images/product-case-baseus.svg
tests:
  - npx prisma db seed (PASS - 6 categories, 8 brands, 216 products, 332 variants)
  - PowerShell XML validation on public/seed-images/*.svg (PASS)
  - npm run typecheck (PASS)
  - npm run lint (PASS)
---

## Prompt

Redesign the Kiswah-Stores.PK homepage (`src/app/(storefront)/page.tsx` and storefront components `HeroSlider.tsx`, `FlashDealsSection.tsx`, `ProductCard.tsx`, `FeaturedCategories.tsx`, `BrandShowcase.tsx`, and `Footer.tsx`) to match the clean, modern e-commerce layout structure and visual hierarchy of the MegaMart reference while strictly preserving our Deep Black (`#09090B`), Royal Purple (`#6D28D9`), and Emerald Green (`#10B981` with Emerald hover states) color palette and Pakistani Karachi domain rules: 1) Update `HeroSlider.tsx` into a sleek rounded wide banner container with floating circular left/right arrow controls straddling the left and right edges, bold left-aligned headline/offer copy with Royal Purple CTA (Emerald hover) and bottom-left pill pagination dots, and a large studio-lit smartwatch/smartphone hardware cutout on the right; 2) Add section headers across all homepage sections featuring a bold title with the key category/brand word highlighted in Emerald/Purple with a crisp bottom accent underline and a right-aligned `View All >` link; 3) Redesign `ProductCard.tsx` and the 5-column product rows (`Grab the best deal on Smartphones` and `Best Sellers in Karachi`) with a clean elevated product image stage, a top-right corner Emerald Green (`#10B981`) discount badge (`14% OFF`), concise product title, bold PKR price (`Rs.`) with strikethrough compare-at price, subtle divider, and Emerald `Save - Rs. X,XXX` savings line plus quick Add-to-Cart action and Emerald hover border; 4) Redesign `FeaturedCategories.tsx` (`Shop From Top Categories`) into a 6-item horizontal row of circular dark-surface image medallions with Emerald (`#10B981`) active/hover ring glow and centered category labels below; 5) Redesign `BrandShowcase.tsx` (`Top Electronics Brands`) into a 3-up horizontal carousel/grid of wide rounded brand cards featuring the brand logo badge, `UP TO 25% OFF` offer tag on the left, and an angled device/gadget graphic on the right; and 6) Upgrade the seed visuals in `public/seed-images/` (and update `prisma/seed-data/products.ts` + run `npx prisma db seed` if new asset filenames are added) with rich, high-detail studio-rendered product illustrations for smartphones, earbuds, GaN chargers, power banks, smartwatches, and cases so every card looks like a real flagship store, then verify with `npm run typecheck` and `npm run lint`.

## Response snapshot

- Redesigned `HeroSlider.tsx` into a sleek rounded wide banner container with concentric geometric background arcs, left-aligned headline/offer copy, Royal Purple CTA (Emerald hover), bottom-left pill pagination dots, floating circular left/right arrow controls straddling the edges, and a large studio-lit smartphone/smartwatch hardware cutout on the right.
- Added `SectionHeader.tsx` and applied it across all homepage sections with highlighted Emerald keywords, a crisp bottom accent underline sitting flush on the section divider, and a right-aligned `View All >` link.
- Redesigned `ProductCard.tsx` and `FlashDealsSection.tsx` into 5-column product rows (`Grab the best deal on Smartphones` with `Flash Deals` badge and `Best Sellers in Karachi`) featuring an elevated `#18181F` product stage, top-right Emerald `XX% OFF` corner badge, bold PKR price with strikethrough compare-at price, divider, `Save - Rs. X,XXX` savings line, and quick Add-to-Cart button.
- Redesigned `FeaturedCategories.tsx` (`Shop From Top Categories`) into a 6-item circular dark-surface medallion row with Emerald hover ring glow and `BrandShowcase.tsx` (`Top Electronics Brands`) into a 3-up horizontal carousel of wide rounded brand cards with brand pill/monogram badge, `UP TO 25% OFF` tag, angled studio hardware cutout, and pill pagination dots, plus refined `Footer.tsx`.
- Upgraded `banner-flagship-tech.svg` and all 6 `category-*.svg` visuals, added 9 brand-specific `product-*.svg` studio hardware illustrations, updated `prisma/seed-data/products.ts` and `prisma/seed.ts` (so existing seeded primary images sync cleanly), and ran `npx prisma db seed`, SVG XML validation, `npm run typecheck`, and `npm run lint`.

## Outcome

- ✅ Impact: Storefront homepage redesigned to match the MegaMart layout hierarchy while preserving Deep Black (`#09090B`), Royal Purple (`#6D28D9`), Emerald (`#10B981`), PKR currency formatting, and Karachi local delivery / Rs. 0 Korangi pickup rules.
- 🧪 Tests: `npx prisma db seed` (PASS), SVG XML validation (PASS), `npm run typecheck` (PASS), `npm run lint` (PASS).
- 📁 Files: `src/app/(storefront)/page.tsx`, `src/components/storefront/SectionHeader.tsx`, `src/components/storefront/HeroSlider.tsx`, `src/components/storefront/FlashDealsSection.tsx`, `src/components/storefront/ProductCard.tsx`, `src/components/storefront/FeaturedCategories.tsx`, `src/components/storefront/BrandShowcase.tsx`, `src/components/storefront/Footer.tsx`, `prisma/seed-data/products.ts`, `prisma/seed.ts`, and `public/seed-images/*.svg`.
- 🔁 Next prompts: Optional `npx playwright test` E2E verification with local dev server running.
- 🧠 Reflection: Updating `prisma/seed.ts` to sync existing `/seed-images/` primary URLs ensured `npx prisma db seed` updated all 216 seeded products without overwriting custom CMS images.

## Evaluation notes (flywheel)

- Failure modes observed: Initial partial edit on `prisma/seed-data/products.ts` removed 8 lines on the Samsung smartphones spec block; caught immediately and restored before running seed and typecheck.
- Graders run and results (PASS/FAIL): `npx prisma db seed` PASS, XML validation PASS, `npm run typecheck` PASS, `npm run lint` PASS.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Run Playwright E2E suite against the updated homepage to confirm visual layout and zero mobile horizontal overflow.
