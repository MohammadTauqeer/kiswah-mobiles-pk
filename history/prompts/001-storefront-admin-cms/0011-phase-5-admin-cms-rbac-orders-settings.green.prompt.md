---
id: "0011"
title: "Execute Phase 5 Admin CMS Implementation"
stage: green
date: 2026-12-11
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: /sp.implement
labels: ["phase-5", "admin-cms", "rbac", "catalog-crud", "order-fulfillment", "cod-slip", "audit-log"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - next.config.ts
  - src/lib/api-error.ts
  - src/services/admin-analytics.service.ts
  - src/services/order.service.ts
  - src/components/admin/AdminLoginForm.tsx
  - src/components/admin/AdminSidebar.tsx
  - src/components/admin/AdminForbiddenView.tsx
  - src/components/admin/KpiCards.tsx
  - src/components/admin/VariantEditor.tsx
  - src/components/admin/ImageManager.tsx
  - src/components/admin/ProductForm.tsx
  - src/components/admin/AdminProductsClient.tsx
  - src/components/admin/CategoriesManager.tsx
  - src/components/admin/BrandsManager.tsx
  - src/components/admin/BannersManager.tsx
  - src/components/admin/PaymentVerifyDialog.tsx
  - src/components/admin/OrderTable.tsx
  - src/components/admin/CodSlipView.tsx
  - src/components/admin/SettingsManager.tsx
  - src/components/admin/CouponsManager.tsx
  - src/components/admin/FaqsManager.tsx
  - src/components/admin/ReviewsManager.tsx
  - src/components/admin/GovernanceManager.tsx
  - src/app/admin/login/page.tsx
  - src/app/admin/(dashboard)/layout.tsx
  - src/app/admin/(dashboard)/loading.tsx
  - src/app/admin/(dashboard)/error.tsx
  - src/app/admin/(dashboard)/page.tsx
  - src/app/admin/(dashboard)/products/page.tsx
  - src/app/admin/(dashboard)/products/new/page.tsx
  - src/app/admin/(dashboard)/products/[id]/page.tsx
  - src/app/admin/(dashboard)/categories/page.tsx
  - src/app/admin/(dashboard)/brands/page.tsx
  - src/app/admin/(dashboard)/banners/page.tsx
  - src/app/admin/(dashboard)/orders/page.tsx
  - src/app/admin/(dashboard)/orders/[id]/slip/page.tsx
  - src/app/admin/(dashboard)/settings/page.tsx
  - src/app/admin/(dashboard)/coupons/page.tsx
  - src/app/admin/(dashboard)/faqs/page.tsx
  - src/app/admin/(dashboard)/reviews/page.tsx
  - src/app/admin/(dashboard)/governance/page.tsx
  - src/app/admin/(dashboard)/staff/page.tsx
  - src/app/api/admin/dashboard/route.ts
  - src/app/api/admin/products/route.ts
  - src/app/api/admin/products/[id]/route.ts
  - src/app/api/admin/products/[id]/duplicate/route.ts
  - src/app/api/admin/products/[id]/images/reorder/route.ts
  - src/app/api/admin/categories/route.ts
  - src/app/api/admin/categories/[id]/route.ts
  - src/app/api/admin/brands/route.ts
  - src/app/api/admin/brands/[id]/route.ts
  - src/app/api/admin/banners/route.ts
  - src/app/api/admin/banners/[id]/route.ts
  - src/app/api/admin/orders/route.ts
  - src/app/api/admin/orders/[id]/route.ts
  - src/app/api/admin/orders/[id]/status/route.ts
  - src/app/api/admin/orders/[id]/payment/route.ts
  - src/app/api/admin/orders/[id]/slip/route.ts
  - src/app/api/admin/settings/route.ts
  - src/app/api/admin/coupons/route.ts
  - src/app/api/admin/coupons/[id]/route.ts
  - src/app/api/admin/faqs/route.ts
  - src/app/api/admin/faqs/[id]/route.ts
  - src/app/api/admin/reviews/route.ts
  - src/app/api/admin/reviews/[id]/route.ts
  - src/app/api/admin/users/route.ts
  - src/app/api/admin/users/[id]/role/route.ts
  - src/app/api/admin/audit-logs/route.ts
  - specs/001-storefront-admin-cms/tasks.md
tests:
  - "npx tsc --noEmit (PASS)"
  - "npx next lint (PASS - 0 warnings/errors)"
  - "Select-String zero any/TODO/FIXME scan on src/ (PASS)"
---

## Prompt

/sp.implement Execute ONLY Phase 5 (Tasks T041 through T049) from `specs/001-storefront-admin-cms/tasks.md`, and also configure `images: { unoptimized: true }` in `next.config.ts` so all local seeded SVG/image assets render crisply in the browser. Build the complete Role-Protected `/admin` CMS Dashboard: 1. Admin Login Page (`src/app/admin/login/page.tsx`) and protected Admin Shell (`src/app/admin/(dashboard)/layout.tsx`) with sidebar navigation, role badge (`SUPER_ADMIN`, `CATALOG_MANAGER`, `ORDER_MANAGER`), and logout action. 2. Dashboard Analytics Overview (`src/app/admin/(dashboard)/page.tsx`): Real-time KPI cards (Total Revenue in PKR, Total Orders, Pending COD & Payment Verification Orders, Low-Stock Alerts, Active Products) and recent orders table. 3. Full Product Management CRUD (`src/app/admin/(dashboard)/products/...` & `/api/admin/products/...`): List/search/filter all 216+ seeded and new products, create, edit, duplicate, archive/delete, toggle Featured/Flash Deal, upload/reorder/delete multiple product images via `/api/uploads/product`, and manage variants, PKR prices, SKU, stock, warranty & PTA/authenticity tags. 4. Category, Brand & Hero Banner CMS (`src/app/admin/(dashboard)/categories`, `/brands`, `/banners` & matching `/api/admin/...` endpoints). 5. Order & Fulfillment Management (`src/app/admin/(dashboard)/orders/...` & `/api/admin/orders/...`): Filter orders, inspect customer details & uploaded payment receipts (Bank Transfer, Raast, Easypaisa, JazzCash) with Verify/Reject actions, update order status (`PENDING` -> `CONFIRMED` -> `PACKED` -> `DISPATCHED` -> `DELIVERED` -> `CANCELLED` with atomic stock restoration), and printable COD / Store Pickup shipping slip (`src/app/admin/(dashboard)/orders/[id]/slip/page.tsx`). 6. Store Settings, Coupons, FAQs, Reviews Moderation & Staff Governance (`src/app/admin/(dashboard)/settings`, `/coupons`, `/faqs`, `/reviews`, `/staff` & `/api/admin/...` endpoints) with immutable `AuditLog` tracking. Do NOT start Phase 6 yetstop after Phase 5 verification (`tsc --noEmit` & `next lint`) and report status.

## Response snapshot

Completed Phase 5 (Tasks `T041`–`T049`) and configured `images: { unoptimized: true }` in `next.config.ts`: implemented `/admin/login`, RBAC-protected `/admin/(dashboard)/layout.tsx` + `AdminSidebar` + `AdminForbiddenView` + loading/error boundaries; implemented `AdminAnalyticsService`, `/api/admin/dashboard`, `KpiCards`, and the `/admin` overview page; built full Product CRUD APIs (`/api/admin/products/**`) and UI (`/admin/products`, `/admin/products/new`, `/admin/products/[id]`, `ProductForm`, `VariantEditor`, `ImageManager` wired to `/api/uploads/product`); built Category, Brand, and Hero Banner CMS APIs and UI (`/admin/categories`, `/admin/brands`, `/admin/banners`); extended `OrderService` with validated order status state transitions and atomic `CANCELLED` stock restoration, built `/api/admin/orders/**` (including payment verification and slip JSON), `OrderTable`, `PaymentVerifyDialog`, and printable `CodSlipView` at `/admin/orders/[id]/slip`; built Store Settings, Coupons, FAQs, Reviews moderation, Staff RBAC role management, and Audit Log APIs and UI (`/admin/settings`, `/admin/coupons`, `/admin/faqs`, `/admin/reviews`, `/admin/governance`, and `/admin/staff`). Verified `npx tsc --noEmit`, `npx next lint`, and zero-`any`/zero-`TODO` scan cleanly, and stopped before Phase 6.

## Outcome

- ✅ Impact: Complete role-protected `/admin` CMS with real-time PKR KPIs, full 216+ product/variant/image CRUD, category/brand/banner CMS, Karachi order & digital payment verification workflows, printable COD/Store Pickup slips, store settings, coupons, FAQs, review moderation, and staff RBAC + audit logs.
- 🧪 Tests: `npx tsc --noEmit` (PASS), `npx next lint` (PASS, 0 warnings/errors), `Select-String` zero `any`/`TODO`/`FIXME` scan on `src/` (PASS).
- 📁 Files: `next.config.ts`, `src/lib/api-error.ts`, `src/services/admin-analytics.service.ts`, `src/services/order.service.ts`, `src/components/admin/*`, `src/app/admin/**`, `src/app/api/admin/**`, `specs/001-storefront-admin-cms/tasks.md`.
- 🔁 Next prompts: `/sp.implement Execute Phase 6 (Tasks T050 through T054) from specs/001-storefront-admin-cms/tasks.md`.
- 🧠 Reflection: Centralizing Prisma/Zod/Auth error translation in `handleAdminApiError` and enforcing DB-verified `requireAdminRole` on every admin page and route handler keeps RBAC strict and uniform without duplicated boilerplate.

## Evaluation notes (flywheel)

- Failure modes observed: Initial `tsc --noEmit` flagged non-existent `MessageSquareCheck` icon import from `lucide-react` in `AdminSidebar.tsx`; replaced with `MessageSquare` and re-verified.
- Graders run and results (PASS/FAIL): PASS (`npx tsc --noEmit`, `npx next lint`, `Select-String` hygiene check).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Proceed to Phase 6 (`T050`–`T054`) automated unit, integration, and Playwright E2E verification.
