---
id: 0018
title: Add Dual-Theme Dark and Light Mode Support
stage: green
date: 2026-12-12
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: none
labels: ["dual-theme", "light-mode", "dark-mode", "emerald-green", "storefront"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/app/globals.css
  - src/app/layout.tsx
  - src/app/(storefront)/layout.tsx
  - src/components/storefront/ThemeToggle.tsx
  - src/components/storefront/Navbar.tsx
  - src/components/storefront/Footer.tsx
  - src/components/storefront/HeroSlider.tsx
  - src/components/storefront/ProductCard.tsx
  - src/components/storefront/FeaturedCategories.tsx
  - src/components/storefront/BrandShowcase.tsx
  - src/components/storefront/SectionHeader.tsx
  - src/components/storefront/TrustBar.tsx
  - src/components/storefront/CatalogResultsView.tsx
  - src/components/storefront/FilterSidebar.tsx
  - src/components/storefront/CartDrawer.tsx
  - src/components/storefront/PdpGallery.tsx
  - src/components/storefront/ProductPurchasePanel.tsx
  - src/components/storefront/VariantSelector.tsx
  - src/components/storefront/StickyMobilePdpBar.tsx
  - src/components/storefront/TechSpecsTable.tsx
  - src/components/storefront/ProductReviewsSection.tsx
  - src/components/storefront/OrderTimeline.tsx
  - src/components/storefront/CustomerAuthForm.tsx
  - src/components/storefront/AccountDashboardClient.tsx
  - src/components/storefront/CheckoutForm.tsx
  - src/components/ui/badge.tsx
  - src/components/ui/button.tsx
  - src/components/ui/card.tsx
  - src/components/ui/dialog.tsx
  - src/components/ui/input.tsx
  - src/components/ui/label.tsx
  - src/components/ui/select.tsx
  - src/components/ui/separator.tsx
  - src/components/ui/sheet.tsx
  - src/components/ui/skeleton.tsx
  - src/components/ui/sonner.tsx
  - src/components/ui/table.tsx
  - src/components/ui/tabs.tsx
  - src/components/ui/textarea.tsx
  - src/app/(storefront)/products/[slug]/page.tsx
  - src/app/(storefront)/cart/page.tsx
  - src/app/(storefront)/track-order/page.tsx
  - src/app/(storefront)/order-confirmation/[orderNumber]/page.tsx
  - src/app/(storefront)/account/page.tsx
  - src/app/(storefront)/contact/page.tsx
  - src/app/(storefront)/faqs/page.tsx
  - src/app/(storefront)/error.tsx
  - src/app/admin/(dashboard)/layout.tsx
  - src/app/admin/login/page.tsx
  - src/components/admin/AdminSidebar.tsx
  - src/components/admin/PaymentVerifyDialog.tsx
  - src/components/admin/BannersManager.tsx
  - src/components/admin/BrandsManager.tsx
  - src/components/admin/CategoriesManager.tsx
  - src/components/admin/CouponsManager.tsx
  - src/components/admin/FaqsManager.tsx
tests:
  - npm run typecheck
  - npm run lint
  - npm test
---

## Prompt

Add full dual-theme Dark Mode and Light Mode support across the entire Kiswah-Stores.PK application (`src/app/globals.css`, `src/app/layout.tsx`, `Navbar.tsx`, `Footer.tsx`, `HeroSlider.tsx`, `ProductCard.tsx`, `FeaturedCategories.tsx`, `BrandShowcase.tsx`, `SectionHeader.tsx`, `TrustBar.tsx`, and all storefront/catalog/PDP/cart/checkout/track-order/account pages) inspired by the MegaMart light-mode reference while replacing all MegaMart blue accents with our signature Emerald Green (`#10B981` / `#059669`) and keeping Royal Purple (`#6D28D9`) primary CTAs and Deep Black (`#09090B`) dark mode intact: 1) Configure class-based `.dark` and `:root` light-mode semantic CSS custom properties in `src/app/globals.css` (defaulting to Dark Mode `#09090B` with an anti-flash inline script in `src/app/layout.tsx` reading `localStorage` key `kiswah-theme`) and add a sleek accessible Sun/Moon theme toggle button in `Navbar.tsx` (desktop header and mobile drawer); 2) In Light Mode, style the page canvas as crisp `#FFFFFF` with soft `#F4F5F7` elevated product/category image stages, `#E4E4E7` hairline borders, `#09090B` primary text, `#52525B` muted text, Emerald Green (`#10B981`) active category pills, section underline accents, top-right discount ribbons, `Save - Rs.` badges, and Emerald hover borders (`emerald-hover-surface`), while keeping `HeroSlider.tsx` as a high-contrast dark obsidian-slate showcase card so studio product renders pop cleanly; and 3) Style `Footer.tsx` in Light Mode with a rich Emerald Green (`#065F46` to `#059669`) full-width background with crisp white headings, emerald bottom underline accents, white/emerald-tinted links, and complete Karachi delivery (`Rs. 500`) and Korangi Crossing pickup (`Rs. 0` at Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi) details, then verify with `npm run typecheck`, `npm run lint`, and `npm test`.

## Response snapshot

Implemented full class-based Dark Mode (`.dark`) and Light Mode (`:root`) dual-theme support across Kiswah-Stores.PK:
- Configured Tailwind v4 `@custom-variant dark (&:where(.dark, .dark *));` and dual `:root` (Light Mode `#FFFFFF` canvas, `#F4F5F7` stage, `#E4E4E7` borders, `#09090B` text, `#52525B` muted text) and `.dark` (Deep Black `#09090B` palette) semantic CSS variables in `src/app/globals.css`.
- Added an anti-flash inline script in `src/app/layout.tsx` reading `localStorage` key `kiswah-theme` (defaulting to Dark Mode) and added `ThemeToggle.tsx` with accessible Sun/Moon controls in both the desktop header and mobile drawer of `Navbar.tsx` alongside Emerald Green (`#10B981`) active category pills.
- Updated `ProductCard.tsx`, `FeaturedCategories.tsx`, `BrandShowcase.tsx`, `SectionHeader.tsx`, `TrustBar.tsx`, all Shadcn UI primitives, and all storefront/catalog/PDP/cart/checkout/track-order/account/auth/contact/FAQ views to use semantic tokens, keeping `HeroSlider.tsx` as a high-contrast dark obsidian-slate showcase card and styling `Footer.tsx` in Light Mode with a rich Emerald Green (`#065F46` to `#059669`) gradient, white headings, emerald underline accents, and full Karachi delivery/pickup details.
- Scoped Admin CMS containers and portals with `.dark` so Admin CMS contrast stays intact regardless of storefront theme preference.
- Verified with `npm run typecheck`, `npm run lint`, and `npm test` (all 4 test files, 27 tests passing).

## Outcome

- ✅ Impact: Full dual-theme Dark Mode and Light Mode storefront experience with zero flash on load, MegaMart-inspired Light Mode hierarchy using Emerald Green (`#10B981`/`#059669`) and Royal Purple (`#6D28D9`), and preserved Deep Black (`#09090B`) Dark Mode.
- 🧪 Tests: `npm run typecheck` (passed), `npm run lint` (0 warnings/errors), `npm test` (4 files, 27/27 tests passed).
- 📁 Files: 55 files updated/created across `src/app/`, `src/components/ui/`, `src/components/storefront/`, and `src/components/admin/`.
- 🔁 Next prompts: Optional Playwright visual verification in Light and Dark modes (`npm run test:e2e`).
- 🧠 Reflection: Scoping Tailwind v4 `@custom-variant dark` and keeping Admin CMS layouts/portals `.dark`-scoped prevented any contrast regressions when Light Mode is active.

## Evaluation notes (flywheel)

- Failure modes observed: None after final edits; caught Tailwind v4 default media-query `dark:` behavior and Admin portal contrast early during audit.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (27/27).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Add automated Playwright E2E assertion toggling `kiswah-theme` between dark and light.
