---
id: "0008"
title: "Execute Phase 2 Schema Auth Seed"
stage: green
date: 2026-12-11
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: /sp.implement
labels: ["phase-2", "prisma", "postgresql", "rbac", "zod", "storage", "services", "seed-200-plus"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - prisma/schema.prisma
  - prisma/migrations/20261211124559_init/migration.sql
  - prisma/seed.ts
  - prisma/seed-data/categories.ts
  - prisma/seed-data/brands.ts
  - prisma/seed-data/banners.ts
  - prisma/seed-data/faqs.ts
  - prisma/seed-data/products.ts
  - package.json
  - src/lib/prisma.ts
  - src/lib/jwt.ts
  - src/lib/auth.ts
  - src/middleware.ts
  - src/schemas/auth.schema.ts
  - src/schemas/catalog.schema.ts
  - src/schemas/checkout.schema.ts
  - src/schemas/order.schema.ts
  - src/schemas/settings.schema.ts
  - src/services/storage/storage.interface.ts
  - src/services/storage/local-storage.service.ts
  - src/services/audit.service.ts
  - src/services/settings.service.ts
  - src/services/category.service.ts
  - src/services/brand.service.ts
  - src/services/banner.service.ts
  - src/services/faq.service.ts
  - src/services/coupon.service.ts
  - src/services/product.service.ts
  - src/services/order.service.ts
  - src/app/api/auth/login/route.ts
  - src/app/api/auth/register/route.ts
  - src/app/api/auth/logout/route.ts
  - src/app/api/auth/me/route.ts
  - src/app/api/uploads/product/route.ts
  - src/app/api/uploads/receipt/route.ts
  - public/seed-images/*
  - specs/001-storefront-admin-cms/tasks.md
tests:
  - "npx prisma validate (PASS)"
  - "npx prisma migrate dev --name init (PASS - 20261211124559_init applied)"
  - "npx prisma db seed x2 idempotency check (PASS - 216 products, 332 variants, 6 categories, 8 brands, 6 FAQs)"
  - "npx next typegen (PASS)"
  - "npx tsc --noEmit (PASS)"
  - "npm run lint (PASS - 0 warnings/errors)"
  - "Live service & schema verification via tsx (PASS)"
---

## Prompt

/sp.implement Execute ONLY Phase 2 (Tasks T009 through T020) from `specs/001-storefront-admin-cms/tasks.md`. Create the complete Prisma PostgreSQL schema (`prisma/schema.prisma`) aligned with `specs/001-storefront-admin-cms/data-model.md`, run Prisma migration (`npx prisma migrate dev --name init`) and generate the Prisma client, implement Zod validation schemas, jose HTTP-only JWT + bcryptjs RBAC authentication (`SUPER_ADMIN`, `CATALOG_MANAGER`, `ORDER_MANAGER`) and `src/middleware.ts` protecting `/admin`, implement `IStorageService` for local product image and checkout payment receipt uploads (`public/uploads/products` & `public/uploads/receipts`), build clean AI-ready domain services for products, categories, orders, and FAQs, generate crisp local product placeholder/category SVG/PNG assets in `public/seed-images/`, and run the idempotent `prisma/seed.ts` script to populate 200+ realistic electronics & mobile accessories items, default StoreSettings (PKR 500 Karachi delivery, PKR 0 Store Pickup at Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi), default Admin user, and FAQs. Do NOT start Phase 3 yetstop after Phase 2 verification and report status.

## Response snapshot

Completed Phase 2 (Tasks `T009`–`T020`) for Kiswah-Stores.PK: created the PostgreSQL Prisma schema (`prisma/schema.prisma`) and applied initial migration `20261211124559_init` to Neon PostgreSQL; implemented strict Zod schemas (`src/schemas/*.ts`); built Edge-safe `jose` JWT + `bcryptjs` DB-verified RBAC (`src/lib/jwt.ts`, `src/lib/auth.ts`, `src/middleware.ts`) and `/api/auth/*` endpoints; implemented `IStorageService` / `LocalDiskStorageService` with magic-byte + MIME + 5 MB validation and upload routes; created pure AI-ready domain services (`ProductService`, `CategoryService`, `BrandService`, `BannerService`, `FaqService`, `CouponService`, `OrderService.trackOrder`, `StoreSettingsService`, `AuditService`); generated 19 crisp local SVG assets in `public/seed-images/`; and executed idempotent `prisma/seed.ts` populating 216 products (332 variants), 6 categories, 8 brands, 3 hero banners, 6 FAQs, 2 coupons, `StoreSettings` (PKR 500 Karachi delivery & Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi), and default `SUPER_ADMIN`. Stopped prior to Phase 3.

## Outcome

- ✅ Impact: Database schema, RBAC security layer, local upload adapter, AI-ready domain services, and 216-product catalog are live and verified in PostgreSQL.
- 🧪 Tests: `prisma migrate dev`, idempotent `prisma db seed` (x2), `next typegen`, `tsc --noEmit`, `npm run lint`, and live `tsx` service verification all passed with 0 errors.
- 📁 Files: `prisma/schema.prisma`, `prisma/migrations/20261211124559_init/*`, `prisma/seed.ts`, `prisma/seed-data/*`, `src/lib/{prisma,jwt,auth}.ts`, `src/middleware.ts`, `src/schemas/*.ts`, `src/services/**/*.ts`, `src/app/api/{auth,uploads}/**/route.ts`, `public/seed-images/*`, `specs/001-storefront-admin-cms/tasks.md`.
- 🔁 Next prompts: `/sp.implement Execute Phase 3 (Tasks T021 through T033) from specs/001-storefront-admin-cms/tasks.md`.
- 🧠 Reflection: Splitting Edge-compatible JWT verification (`src/lib/jwt.ts`) from Node/Prisma session helpers (`src/lib/auth.ts`) keeps Next.js 15 Edge middleware clean while preserving DB-backed RBAC on all server routes.

## Evaluation notes (flywheel)

- Failure modes observed: Initial sequential product seeding took 2m41s over remote Neon; optimized `seedProducts` with a single `findMany({ select: { slug: true } })` lookup so subsequent runs finish cleanly in ~39s with full pipeline checks.
- Graders run and results (PASS/FAIL): PASS (`prisma validate`, `prisma migrate dev`, `prisma db seed`, `tsc --noEmit`, `next lint`, zero `any`/`TODO` scan, live `tsx` service verification).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Proceed to Phase 3 (`T021`–`T033`).
