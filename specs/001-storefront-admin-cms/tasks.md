# Tasks: Kiswah-Stores.PK E-Commerce Storefront & Integrated Admin CMS

**Input**: Design documents from `/specs/001-storefront-admin-cms/`  
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

**Organization**: Tasks are ordered across Phases 1–6 matching the architectural rollout, with User Story tags (`[US1]`–`[US6]`) applied across feature phases so each increment can be verified independently.

## Format: `[ID] [P?] [Story?] Description with exact file path`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User Story traceability (`[US1]`–`[US6]`) for feature-phase tasks
- **Zero Placeholder Rule**: Every task MUST produce production-ready TypeScript (`strict: true`, zero `any`), zero `TODO` comments, and accessible loading/empty/error states.

---

## Phase 1: Setup (Next.js 15 + Tailwind v4 Theme + Shadcn UI)

**Purpose**: Initialize Next.js 15 App Router project, strict TypeScript configuration, Deep Black / Royal Purple / Emerald Green Tailwind CSS v4 theme, Shadcn UI primitives, and shared core helpers.

- [x] T001 Initialize Next.js 15 + React 19 + TypeScript strict project (`package.json`, `next.config.ts`, `tsconfig.json` with `strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`)
- [x] T002 Install core dependencies (`prisma`, `@prisma/client`, `zod`, `jose`, `bcryptjs`, `@types/bcryptjs`, `lucide-react`, `sonner`, `clsx`, `tailwind-merge`, `class-variance-authority`) and dev dependencies (`vitest`, `@playwright/test`, `tsx`) in `package.json`
- [x] T003 [P] Create `.env.example` and `.gitignore` rules (ignoring `.env`, `public/uploads/products/*`, `public/uploads/receipts/*` while keeping `.gitkeep` files in `public/uploads/products/.gitkeep` and `public/uploads/receipts/.gitkeep`)
- [x] T004 [P] Configure Tailwind CSS v4 `@theme` design tokens (`#09090B` Deep Black, `#6D28D9` Royal Purple, `#10B981` Emerald Green, interactive Emerald hover utilities) and Shadcn CSS variables in `src/app/globals.css`
- [x] T005 [P] Configure ESLint strict rules (forbidding `any` via `@typescript-eslint/no-explicit-any` and `TODO` warnings) in `eslint.config.mjs` and Vitest config in `vitest.config.ts`
- [x] T006 [P] Create shared formatting and domain constants in `src/lib/utils.ts`, `src/lib/currency.ts` (PKR `Rs.` formatting & discount % helper), and `src/lib/karachi-zones.ts` (Korangi Crossing / Bhittai Colony & supported Karachi zones + shop address constant)
- [x] T007 Scaffold Shadcn UI base components styled with Deep Black / Royal Purple / Emerald Green theme tokens and Emerald hover states in `src/components/ui/button.tsx`, `input.tsx`, `label.tsx`, `textarea.tsx`, `select.tsx`, `badge.tsx`, `card.tsx`, `dialog.tsx`, `sheet.tsx`, `skeleton.tsx`, `table.tsx`, `tabs.tsx`, `separator.tsx`
- [x] T008 Implement root layout (`src/app/layout.tsx`) with semantic font loading, SEO base metadata, dark Deep Black canvas defaults, and accessible Sonner toaster (`src/components/ui/sonner.tsx`)

**Checkpoint**: Project compiles cleanly (`npx tsc --noEmit`), Tailwind v4 theme tokens render `#09090B` / `#6D28D9` / `#10B981`, and Shadcn UI primitives are ready.

---

## Phase 2: Foundational (Prisma PostgreSQL Schema, RBAC Auth, Storage Service & 200+ Product Seeder)

**Purpose**: Establish database schema, migrations, Zod contracts, HTTP-only JWT + bcrypt RBAC, local storage adapter, pure AI-ready domain services, and idempotent 200+ product + admin + FAQ seeder.

**⚠️ CRITICAL**: No storefront or `/admin` feature phase can begin until Phase 2 completes.

- [x] T009 Author complete PostgreSQL Prisma schema (`UserRole`, `ProductStatus`, `AuthenticityTag`, `FulfillmentType`, `PaymentMethod`, `PaymentVerificationStatus`, `OrderStatus`, `DiscountType`, all 15+ models, relations, and indexes) in `prisma/schema.prisma`
- [x] T010 Create Prisma singleton client with strict typing in `src/lib/prisma.ts` and generate initial SQL migration in `prisma/migrations/`
- [x] T011 [P] Define shared Zod schemas with zero `any` in `src/schemas/auth.schema.ts`, `src/schemas/catalog.schema.ts`, `src/schemas/checkout.schema.ts` (Karachi-only zone validation, Pakistani phone regex, 5 payment methods + Transaction ID), `src/schemas/order.schema.ts`, and `src/schemas/settings.schema.ts`
- [x] T012 Implement `jose` HTTP-only JWT cookie session helpers, `bcryptjs` password hashing, `getSession()`, and `requireAdminRole()` DB-verified RBAC guards in `src/lib/auth.ts`
- [x] T013 Implement Edge middleware protecting `/admin/*` (excluding `/admin/login`) in `src/middleware.ts` and auth endpoints in `src/app/api/auth/login/route.ts`, `src/app/api/auth/register/route.ts`, `src/app/api/auth/logout/route.ts`, `src/app/api/auth/me/route.ts`
- [x] T014 [P] Implement `IStorageService` interface (`src/services/storage/storage.interface.ts`) and `LocalDiskStorageService` (`src/services/storage/local-storage.service.ts`) with MIME allowlist (`image/jpeg`, `image/png`, `image/webp`), `5 MB` cap, UUID naming, and path-traversal protection
- [x] T015 Implement upload Route Handlers: Admin RBAC-protected `src/app/api/uploads/product/route.ts` and checkout `src/app/api/uploads/receipt/route.ts`
- [x] T016 [P] Implement `AuditService` (`src/services/audit.service.ts`) and `StoreSettingsService` (`src/services/settings.service.ts` defaulting to `PKR 500` Karachi delivery fee, no free delivery, and `Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi`)
- [x] T017 [P] Implement AI-ready pure domain services (zero React/UI imports) in `src/services/category.service.ts`, `src/services/brand.service.ts`, `src/services/banner.service.ts`, `src/services/faq.service.ts`, and `src/services/coupon.service.ts`
- [x] T018 Implement decoupled `ProductService` (`src/services/product.service.ts`) supporting global search, multi-facet filters (brand, category, PKR range, authenticity/PTA badges, stock), sorting, variant resolution, and full CRUD
- [x] T019 [P] Generate crisp local category & brand-styled product visual assets in `public/seed-images/` (zero broken external URLs) and create modular seed data files in `prisma/seed-data/categories.ts`, `prisma/seed-data/brands.ts`, `prisma/seed-data/banners.ts`, `prisma/seed-data/faqs.ts`
- [x] T020 Implement deterministic `200+` realistic electronics & mobile accessories product/variant generator (`prisma/seed-data/products.ts`) and idempotent `prisma/seed.ts` (seeding `StoreSettings`, default `SUPER_ADMIN`, categories, brands, banners, FAQs, sample coupons, and 200+ editable products) and register seed script in `package.json`

**Checkpoint**: `npx prisma migrate dev` and `npx prisma db seed` populate 200+ products, Karachi `StoreSettings`, FAQs, and `SUPER_ADMIN` user idempotently; auth/RBAC and local image uploads pass contract checks.

---

## Phase 3: Customer Storefront — Home, Catalog Filters, PDP & Cart Drawer

**Goal**: Deliver the Deep Black / Royal Purple / Emerald Green customer storefront with interactive Emerald hover states, Homepage sections, 200+ product filtering/sorting, zoomable PDP with sticky mobile bar & reviews, and persistent Cart Drawer + Full Cart Page.

**Independent Test**: Browse `/` and `/products` on `375px` mobile and desktop viewports, verify 200+ seeded items, filters/sorts, PDP variant switching, zoom gallery, sticky mobile bar, cart drawer quantity bounds, and Footer shop address without placing an order yet.

- [x] T021 [P] [US1] Build mobile-first Storefront Header/Navigation (category dropdowns, live search bar, Track Order link, Account link, Cart badge trigger, Emerald Green hover states) in `src/components/storefront/Navbar.tsx`
- [x] T022 [P] [US1] Build Storefront Footer prominently featuring `"Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi"`, Karachi Local Delivery (`PKR 500`) & Store Pickup (`PKR 0`) info, brand links, and Emerald hover links in `src/components/storefront/Footer.tsx`
- [x] T023 [US1] Implement Storefront Shell Layout (`src/app/(storefront)/layout.tsx`), route-level skeleton loader (`src/app/(storefront)/loading.tsx`), and accessible Error Boundary (`src/app/(storefront)/error.tsx`)
- [x] T024 [P] [US1] Build reusable `ProductCard` component (`src/components/storefront/ProductCard.tsx`) featuring Deep Black card styling, Royal Purple badge highlights, interactive Emerald Green hover borders/CTAs, PKR original/discounted pricing, `% saved`, authenticity/PTA badges, and stock status
- [x] T025 [P] [US1] Build Homepage sections in `src/components/storefront/HeroSlider.tsx`, `src/components/storefront/TrustBar.tsx` (4 pillars: 100% Original Products, Official Brand Warranty, Karachi Delivery & Store Pickup, Easy 7-Day Replacement), `src/components/storefront/FeaturedCategories.tsx`, `src/components/storefront/FlashDealsSection.tsx`, and `src/components/storefront/BrandShowcase.tsx`
- [x] T026 [US1] Implement Homepage (`src/app/(storefront)/page.tsx`) with dynamic SSR data fetching, semantic HTML landmarks, and root storefront SEO metadata
- [x] T027 [P] [US1] Build catalog search/filter API (`src/app/api/products/route.ts`) and interactive filter sidebar/mobile sheet (`src/components/storefront/FilterSidebar.tsx`: Brand, Category, PKR Price Range, Authenticity/PTA badge, Stock Availability, Sort selector)
- [x] T028 [US1] Implement Catalog Search & Category pages (`src/app/(storefront)/products/page.tsx` and `src/app/(storefront)/category/[slug]/page.tsx`) with `generateMetadata()`, loading skeletons, pagination, and clear empty states
- [x] T029 [P] [US1] Build PDP components: zoomable multi-image gallery (`src/components/storefront/PdpGallery.tsx`), variant & quantity selector (`src/components/storefront/VariantSelector.tsx`), technical specifications table (`src/components/storefront/TechSpecsTable.tsx`), and sticky bottom mobile action bar (`src/components/storefront/StickyMobilePdpBar.tsx`)
- [x] T030 [US1] Build Customer Reviews submission API (`src/app/api/reviews/route.ts`) and PDP Reviews UI (`src/components/storefront/ProductReviewsSection.tsx`) with loading/empty/toast states
- [x] T031 [US1] Implement Product Detail Page (`src/app/(storefront)/products/[slug]/page.tsx`) with `generateMetadata()`, JSON-LD (`Product`, `Offer`, `BreadcrumbList`), live stock indicator, `% saved`, `Add to Cart`, `Buy Now`, and mobile sticky bar
- [x] T032 [P] [US2] Implement Cart state context (`src/components/storefront/CartProvider.tsx`) with localStorage persistence, stock-capped quantity validation, and `Buy Now` direct checkout support
- [x] T033 [US2] Build Slide-Out Cart Drawer (`src/components/storefront/CartDrawer.tsx`), Promo Code validation route (`src/app/api/coupons/validate/route.ts`), and Full Cart Page (`src/app/(storefront)/cart/page.tsx`) displaying PKR subtotal, clear `PKR 500` Karachi delivery / `PKR 0` Store Pickup note (zero free delivery), and toast feedback

**Checkpoint**: Shoppers can browse 200+ items, filter/sort, inspect PDPs with zoom and sticky mobile controls, and manage cart/coupons across drawer and `/cart`.

---

## Phase 4: Karachi-Only Delivery / Shop Pickup Checkout, Receipt Upload, Tracking & FAQs

**Goal**: Deliver strict Karachi-only (`PKR 500`) delivery and `PKR 0` Store Pickup checkout with 5 local payment methods + receipt upload, public Order Tracking (`KSW-2026-XXXX`), Contact/Shop details, FAQs, and optional Customer Account.

**Independent Test**: Test out-of-city polite blocking, Karachi zone `PKR 500` checkout, `PKR 0` Store Pickup (`Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi`), COD + Bank Transfer/Raast/Easypaisa/JazzCash with Transaction ID & receipt upload, concurrent last-unit checkout conflict, Order Tracking lookup, and FAQs.

- [x] T034 [US2] Implement transactional `OrderService` (`src/services/order.service.ts`) enforcing `idempotencyKey`, Karachi-only zone validation (`422 OUT_OF_DELIVERY_ZONE`), flat `StoreSettings.karachiDeliveryFeePkr` (`500`) vs `0` Store Pickup, atomic `updateMany` stock decrement, `OrderSequence` (`KSW-2026-XXXX`), and `OrderService.trackOrder()`
- [x] T035 [US2] Implement Checkout API endpoint (`src/app/api/checkout/route.ts`) returning typed error codes (`400`, `409 INSUFFICIENT_STOCK`, `422 OUT_OF_DELIVERY_ZONE`) and `201` order confirmation payload
- [x] T036 [US2] Build Checkout Form & Page (`src/components/storefront/CheckoutForm.tsx`, `src/app/(storefront)/checkout/page.tsx`) supporting Guest/Customer details, Karachi zone selector (prioritizing Korangi Crossing / Bhittai Colony) with polite out-of-city block, Store Pickup (`PKR 0` at `Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi`), 5 payment methods (`COD`, `BANK_TRANSFER`, `RAAST`, `EASYPAISA`, `JAZZCASH`), Transaction ID + receipt upload, and loading/toast states
- [x] T037 [US2] Implement Order Confirmation Page (`src/app/(storefront)/order-confirmation/[orderNumber]/page.tsx`) displaying `KSW-2026-XXXX`, payment verification status, itemized PKR breakdown, and pickup/delivery instructions
- [x] T038 [P] [US3] Implement Order Tracking API (`src/app/api/orders/track/route.ts`) and public Track Your Order Page (`src/app/(storefront)/track-order/page.tsx`, `src/components/storefront/OrderTimeline.tsx`) displaying live timeline (`Pending` → `Confirmed` → `Packed` → `Dispatched` → `Delivered`), payment status, and shop address `Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi`
- [x] T039 [P] [US3] Implement Store FAQs Page (`src/app/(storefront)/faqs/page.tsx`) and Contact / Store Location Page (`src/app/(storefront)/contact/page.tsx`) prominently showcasing `Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi`
- [x] T040 [P] [US6] Implement Optional Customer Auth & Account Area (`src/app/(storefront)/account/login/page.tsx`, `src/app/(storefront)/account/register/page.tsx`, `src/app/(storefront)/account/page.tsx`, `src/app/api/account/addresses/route.ts`) for viewing customer order history and saved Karachi delivery addresses

**Checkpoint**: Complete end-to-end Storefront purchase, local payment receipt upload, Karachi zone enforcement, Store Pickup, tracking lookup, and optional customer account flows work cleanly.

---

## Phase 5: Role-Protected `/admin` CMS (Analytics, Catalog CRUD, Orders, Slips & Settings)

**Goal**: Deliver the full `/admin` CMS protected by server-side RBAC (`SUPER_ADMIN`, `CATALOG_MANAGER`, `ORDER_MANAGER`) with live KPIs, full CRUD over the 200+ seeded & new products/variants/images, Category/Brand/Banner CMS, Order fulfillment + receipt verification + printable COD slips, Store Settings, Coupons, FAQs, Reviews moderation, and Audit Logs.

**Independent Test**: Sign in at `/admin/login`, verify KPIs, edit/duplicate/delete a seeded product, upload/reorder images, verify a digital payment receipt, advance an order and print its COD slip, update `StoreSettings` delivery fee/zones, and verify `ORDER_MANAGER` is blocked from catalog/settings/governance routes.

- [x] T041 [US4] Implement Admin Login Page (`src/app/admin/login/page.tsx`), RBAC-protected Dashboard Layout (`src/app/admin/(dashboard)/layout.tsx`), and Admin Sidebar (`src/components/admin/AdminSidebar.tsx`) with role-aware navigation
- [x] T042 [US4] Implement `AdminAnalyticsService` (`src/services/admin-analytics.service.ts`), KPI API (`src/app/api/admin/dashboard/route.ts`), and Dashboard Overview (`src/app/admin/(dashboard)/page.tsx`, `src/components/admin/KpiCards.tsx`: Total Revenue PKR, Total Orders, Pending COD Orders, Low-Stock Alerts, Total Active Products, Recent Orders table)
- [x] T043 [US4] Implement Admin Product CRUD Route Handlers (`src/app/api/admin/products/route.ts`, `src/app/api/admin/products/[id]/route.ts`, `src/app/api/admin/products/[id]/duplicate/route.ts`, `src/app/api/admin/products/[id]/images/reorder/route.ts`) with `CATALOG_MANAGER`/`SUPER_ADMIN` RBAC and `AuditLog` tracking
- [x] T044 [US4] Build Admin Product Management UI (`src/components/admin/ProductForm.tsx`, `src/components/admin/ImageManager.tsx`, `src/components/admin/VariantEditor.tsx`, `src/app/admin/(dashboard)/products/page.tsx`, `new/page.tsx`, `[id]/page.tsx`) enabling full edit, duplicate, archive/delete, Featured/Flash Deal toggles, and variant/image management across all 200+ seeded and new items
- [x] T045 [P] [US4] Implement Category, Brand & Hero Banner CMS APIs (`src/app/api/admin/categories/route.ts`, `[id]/route.ts`, `src/app/api/admin/brands/route.ts`, `[id]/route.ts`, `src/app/api/admin/banners/route.ts`, `[id]/route.ts`) and UI pages (`src/app/admin/(dashboard)/categories/page.tsx`, `brands/page.tsx`, `banners/page.tsx`)
- [x] T046 [US5] Implement Admin Order Fulfillment & Digital Payment Verification APIs (`src/app/api/admin/orders/route.ts`, `src/app/api/admin/orders/[id]/status/route.ts`, `src/app/api/admin/orders/[id]/payment/route.ts`) enforcing validated status transitions, atomic stock restoration on `CANCELLED`, and `AuditLog` records
- [x] T047 [US5] Build Admin Orders Queue, Receipt Verification Dialog & Printable COD/Pickup Invoice Slip (`src/app/admin/(dashboard)/orders/page.tsx`, `src/components/admin/OrderTable.tsx`, `src/components/admin/PaymentVerifyDialog.tsx`, `src/components/admin/CodSlipView.tsx`, `src/app/admin/(dashboard)/orders/[id]/slip/page.tsx`)
- [x] T048 [P] [US5] Implement Admin Store Settings, Coupons & FAQs APIs (`src/app/api/admin/settings/route.ts`, `src/app/api/admin/coupons/route.ts`, `[id]/route.ts`, `src/app/api/admin/faqs/route.ts`, `[id]/route.ts`) and UI pages (`src/app/admin/(dashboard)/settings/page.tsx`, `coupons/page.tsx`, `faqs/page.tsx`)
- [x] T049 [P] [US6] Implement Customer Reviews Moderation, Staff RBAC Role Management & Audit Log Viewer (`src/app/api/admin/reviews/[id]/route.ts`, `src/app/api/admin/users/[id]/role/route.ts`, `src/app/api/admin/audit-logs/route.ts`, `src/app/admin/(dashboard)/reviews/page.tsx`, `src/app/admin/(dashboard)/governance/page.tsx`)

**Checkpoint**: Authorized admins manage all 200+ products, categories/brands/banners, payment receipt verifications, order lifecycles, COD slips, Karachi settings, coupons, FAQs, reviews, and staff RBAC safely.

---

## Phase 6: Build, Typecheck, Automated Tests & End-to-End Smoke Verification

**Purpose**: Verify zero TypeScript/lint/build errors, automated unit/integration/E2E coverage, Core Web Vitals & mobile responsiveness, and `quickstart.md` validation.

- [ ] T050 [P] Write Vitest unit tests covering PKR formatting, discount %, Karachi-only delivery zone blocking, `PKR 500` vs `PKR 0` Store Pickup rules, and Zod checkout validation (`tests/unit/currency-and-zones.test.ts`, `tests/unit/checkout-schema.test.ts`)
- [ ] T051 [P] Write Vitest integration tests verifying atomic `$transaction` concurrent stock locking, idempotent order creation, order cancellation stock restoration, and `/admin` RBAC + `AuditLog` guards (`tests/integration/order-service.test.ts`, `tests/integration/rbac-and-audit.test.ts`)
- [ ] T052 [P] Write Playwright E2E smoke tests covering mobile `375px` Storefront discovery + sticky PDP bar + COD/Raast checkout (`tests/e2e/storefront-checkout.spec.ts`) and `/admin` product CRUD + receipt verify + COD slip (`tests/e2e/admin-cms.spec.ts`)
- [ ] T053 Run full static & build verification (`npx tsc --noEmit`, `npm run lint`, `npm run build`, grep scan confirming zero `any` types, zero `TODO`s, and zero mock data in `src/`)
- [ ] T054 Execute full `specs/001-storefront-admin-cms/quickstart.md` verification pass (clean migrate + 200+ seed + Vitest + Playwright E2E + mobile responsiveness & Footer/Contact/Track shop address verification)

---

## Dependencies & Execution Order

### Phase Dependencies

1. **Phase 1 (Setup)** → Immediate start (`T001`–`T008`)
2. **Phase 2 (Foundational)** → Depends on Phase 1 (`T009`–`T020`); **BLOCKS** Phases 3, 4, and 5
3. **Phase 3 (Storefront Discovery & Cart)** → Depends on Phase 2 (`T021`–`T033`)
4. **Phase 4 (Karachi Checkout, Tracking & FAQs)** → Depends on Phase 2 + Cart/PDP integration from Phase 3 (`T034`–`T040`)
5. **Phase 5 (Integrated `/admin` CMS)** → Depends on Phase 2 (`T041`–`T049`); can execute in parallel with Phases 3–4 once Phase 2 is complete
6. **Phase 6 (Build, Typecheck & E2E Verification)** → Depends on Phases 3, 4, and 5 (`T050`–`T054`)

### Parallel Opportunities

- **Phase 1**: `T003`, `T004`, `T005`, `T006` run in parallel after `T001`–`T002`.
- **Phase 2**: `T011`, `T014`, `T016`, `T017`, `T019` run in parallel once `T009`–`T010` are complete.
- **Phase 3 & Phase 5**: Storefront UI (`T021`–`T033`) and Admin CMS routes/pages (`T041`–`T049`) can be developed in parallel by separate streams after Phase 2.
- **Phase 6**: Unit, integration, and E2E test suites (`T050`, `T051`, `T052`) run in parallel prior to final `T053`–`T054` verification.

## Implementation Strategy

- **MVP Slice First**: Complete Phases 1 + 2 → Phase 3 (`US1` + Cart) → Phase 4 (`US2` Karachi COD/Raast/Pickup Checkout + `US3` Tracking) to reach a live revenue-ready storefront with 200+ seeded items.
- **CMS & Operational Autonomy**: Complete Phase 5 (`US4`–`US6`) so store operators manage all 200+ products, verify Easypaisa/JazzCash/Raast/Bank receipts, print COD slips, and tune Karachi settings without touching code.
- **Release Gate**: Phase 6 (`T050`–`T054`) MUST pass with zero TypeScript errors, zero `any`, passing tests, and verified responsive behavior before deployment.
