---
id: "0009"
title: "Execute Phase 3 Storefront Catalog PDP Cart"
stage: green
date: 2026-12-11
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: /sp.implement
labels: ["phase-3", "storefront", "catalog", "pdp", "cart", "tailwind-v4", "seo"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - next.config.ts
  - src/components/storefront/CartProvider.tsx
  - src/components/storefront/Navbar.tsx
  - src/components/storefront/Footer.tsx
  - src/components/storefront/CartDrawer.tsx
  - src/components/storefront/ProductCard.tsx
  - src/components/storefront/HeroSlider.tsx
  - src/components/storefront/TrustBar.tsx
  - src/components/storefront/FeaturedCategories.tsx
  - src/components/storefront/FlashDealsSection.tsx
  - src/components/storefront/BrandShowcase.tsx
  - src/components/storefront/FilterSidebar.tsx
  - src/components/storefront/CatalogResultsView.tsx
  - src/components/storefront/PdpGallery.tsx
  - src/components/storefront/VariantSelector.tsx
  - src/components/storefront/TechSpecsTable.tsx
  - src/components/storefront/StickyMobilePdpBar.tsx
  - src/components/storefront/ProductPurchasePanel.tsx
  - src/components/storefront/ProductReviewsSection.tsx
  - src/app/(storefront)/layout.tsx
  - src/app/(storefront)/loading.tsx
  - src/app/(storefront)/error.tsx
  - src/app/(storefront)/page.tsx
  - src/app/(storefront)/products/page.tsx
  - src/app/(storefront)/products/[slug]/page.tsx
  - src/app/(storefront)/category/[slug]/page.tsx
  - src/app/(storefront)/cart/page.tsx
  - src/app/api/products/route.ts
  - src/app/api/coupons/validate/route.ts
  - src/app/api/reviews/route.ts
  - specs/001-storefront-admin-cms/tasks.md
tests:
  - "npx next typegen (PASS)"
  - "npx tsc --noEmit (PASS)"
  - "npm run lint (PASS - 0 warnings/errors)"
  - "Select-String zero any/TODO/FIXME scan on src/ (PASS)"
---

## Prompt

/sp.implement Execute ONLY Phase 3 (Tasks T021 through T033) from `specs/001-storefront-admin-cms/tasks.md`. Build the complete Customer Storefront UI and public catalog routes with the Deep Black (#09090B), Royal Purple (#6D28D9), and Emerald Green (#10B981 + Emerald hover states) theme: 1. Storefront Header (live search bar, category navigation, cart badge counter, Track Order link, Account/Admin link) and Footer (prominently displaying Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi, delivery policy, and quick links). 2. Home Page (`src/app/page.tsx`): CMS-managed Hero Banner Slider, 4-pillar Trust & Authenticity bar (100% Original Products, Official Brand Warranty, Karachi Delivery & Shop Pickup, 7-Day Replacement), Featured Categories grid, Flash Deals / Best Sellers section, and Brand Showcase. 3. Product Catalog & Search (`src/app/products/page.tsx` and `src/app/category/[slug]/page.tsx`): Filtering by Brand, Category, PKR Price Range, Authenticity/PTA badges, Stock Availability, sorting, and pagination over the 216 seeded items. 4. Product Detail Page (`src/app/products/[slug]/page.tsx`): Multi-image gallery with zoom, PKR pricing & % discount badge, SKU, live stock indicator, variant selector, quantity selector, technical specs table, Add to Cart, Buy Now, sticky mobile action bar, and verified Customer Reviews. 5. Client Cart State (`CartProvider`), slide-out Cart Drawer, and full Cart page (`src/app/cart/page.tsx`) with accessible loading skeletons, empty states, and error boundaries. Do NOT start Phase 4 yetstop after Phase 3 verification (`tsc --noEmit` & `next lint`) and report status.

## Response snapshot

Completed Phase 3 (Tasks `T021`–`T033`) for Kiswah-Stores.PK under the `(storefront)` App Router group (`/`, `/products`, `/category/[slug]`, `/products/[slug]`, `/cart`): built `Navbar` (live debounced `/api/products` search dropdown, categories, mobile drawer, cart badge), `Footer` (prominently displaying `Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi` and flat `Rs. 500` Karachi delivery / `Rs. 0` Store Pickup policy), Storefront Shell (`layout.tsx`, `loading.tsx`, `error.tsx`), `ProductCard`, Homepage sections (`HeroSlider`, `TrustBar`, `FeaturedCategories`, `FlashDealsSection`, `BrandShowcase`), `FilterSidebar` + `/api/products` + `CatalogResultsView`, zoomable `PdpGallery` + `VariantSelector` + `TechSpecsTable` + `StickyMobilePdpBar` + `ProductPurchasePanel` + `/api/reviews` + `ProductReviewsSection` + JSON-LD PDP, and `CartProvider` + `CartDrawer` + `/api/coupons/validate` + `/cart`. Verified `next typegen`, `tsc --noEmit`, `npm run lint`, and zero-`any`/zero-`TODO` scan, and stopped prior to Phase 4.

## Outcome

- ✅ Impact: Complete mobile-first customer storefront discovery, multi-facet catalog filtering over 216 seeded products, zoomable PDPs, and persistent cart/coupon flows styled in `#09090B` / `#6D28D9` / `#10B981`.
- 🧪 Tests: `npx next typegen`, `npx tsc --noEmit`, `npm run lint`, and `Select-String` hygiene check all passed with 0 errors/warnings.
- 📁 Files: `next.config.ts`, `src/components/storefront/*`, `src/app/(storefront)/**`, `src/app/api/{products,coupons/validate,reviews}/route.ts`, `specs/001-storefront-admin-cms/tasks.md`.
- 🔁 Next prompts: `/sp.implement Execute Phase 4 (Tasks T034 through T040) from specs/001-storefront-admin-cms/tasks.md`.
- 🧠 Reflection: Enabling `dangerouslyAllowSVG: true` with CSP sandbox in `next.config.ts` and isolating the Storefront under `src/app/(storefront)/` keeps public storefront chrome cleanly separated from upcoming `/admin` layouts.

## Evaluation notes (flywheel)

- Failure modes observed: none.
- Graders run and results (PASS/FAIL): PASS (`next typegen`, `tsc --noEmit`, `next lint`, zero `any`/`TODO` scan).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Proceed to Phase 4 (`T034`–`T040`).
