# Phase 0 Architecture Research: Kiswah-Stores.PK

**Feature**: `001-storefront-admin-cms`  
**Date**: 2026-12-11  
**Constitution Version**: `2.0.0`

---

## 1. Authentication & Role-Based Access Control (RBAC)

- **Decision**: Custom stateless-cookie / database-verified session using **`jose`** (HS256 signed HTTP-only, `SameSite=Lax`, `Secure` in production cookies) + **`bcryptjs`** password hashing, paired with server-side RBAC helpers (`requireAuth`, `requireAdminRole`) and Next.js Edge `middleware.ts` route gating for `/admin`.
- **Rationale**:
  - Next.js 15 + React 19 compatibility with zero peer-dependency friction compared to beta NextAuth builds.
  - Supports both optional Customer accounts (`CUSTOMER`) and Admin CMS roles (`SUPER_ADMIN`, `CATALOG_MANAGER`, `ORDER_MANAGER`) in one unified `User` model.
  - Allows instant server-side role verification against PostgreSQL on sensitive Admin mutations (preventing stale-JWT privilege retention if a staff role is revoked).
- **Alternatives Considered**:
  - *Auth.js (NextAuth v5)*: Rich provider ecosystem, but adds beta-version churn and extra adapter boilerplate when only email/password Credentials + strict custom RBAC are required.

---

## 2. Visual System & Tailwind CSS v4 Theme Architecture

- **Decision**: Tailwind CSS v4 (`@import "tailwindcss";` + `@theme` design tokens in `src/app/globals.css`) paired with **Shadcn UI** primitives and **Lucide React** icons.
- **Palette Tokens**:
  - Deep Black background surface: `#09090B` (`--color-surface-deep`, elevated card `#111116`, border `#27272A`)
  - Royal Purple primary brand accent: `#6D28D9` (hover `#7C3AED`, soft tint `rgba(109, 40, 217, 0.14)`)
  - Emerald Green trust & interactive hover accent: `#10B981` (interactive hover `#059669` / border-glow `hover:border-[#10B981]` / text-hover `hover:text-[#10B981]`)
- **Rationale**: CSS-first `@theme` tokens in Tailwind v4 guarantee zero runtime CSS-in-JS overhead, crisp Core Web Vitals (`CLS ≤ 0.1`), and consistent interactive Emerald Green hover feedback across buttons, product cards, nav links, and CTAs.
- **Alternatives Considered**:
  - *Tailwind v3 JS config*: Works, but Tailwind v4 aligns directly with Next.js 15 App Router defaults and eliminates config duplication.

---

## 3. Transactional Order Integrity & Concurrent Stock Locking

- **Decision**: Execute checkout inside a single `prisma.$transaction` using:
  1. Unique `idempotencyKey` constraint check on `Order` (returning the existing order if retried).
  2. Conditional atomic stock decrement per item via `tx.productVariant.updateMany({ where: { id, active: true, stock: { gte: quantity } }, data: { stock: { decrement: quantity } } })` — throwing `StockConflictError (409)` if `affectedRows !== 1` so the entire transaction rolls back cleanly.
  3. Server-side `StoreSettings` lookup (`karachiDeliveryFeePkr = 500`, `supportedKarachiZones`), `Coupon` atomic usage increment (`updateMany` checking `usedCount < usageLimit` when limit set), and `OrderSequence` atomic increment generating `KSW-2026-XXXX`.
- **Rationale**: Conditional SQL `UPDATE ... WHERE stock >= qty` prevents overselling under concurrent requests without heavy table-level locks or deadlocks.
- **Alternatives Considered**:
  - *Read-then-write in application code*: Vulnerable to race conditions on last-unit flash deals.
  - *Redis distributed locks*: Adds external infrastructure violating YAGNI simplicity when PostgreSQL row-level conditional updates solve it natively.

---

## 4. Local Media & Payment Receipt Storage Adapter

- **Decision**: Define a clean `IStorageService` interface (`uploadImage(file, folder)`, `deleteImage(url)`) in `src/services/storage/storage.interface.ts` implemented by `LocalDiskStorageService` writing validated files to `public/uploads/products/` and `public/uploads/receipts/`.
- **Security Controls**:
  - Strict MIME-type allowlist (`image/jpeg`, `image/png`, `image/webp`) + magic-byte / extension check.
  - Maximum file size enforcement (`5 MB` per product image or payment receipt).
  - UUID-generated filenames (`crypto.randomUUID()`) with strict path normalization preventing directory traversal.
- **Rationale**: Zero third-party storage keys needed for local/self-hosted launch while keeping S3/Cloudinary/UploadThing a single adapter swap later.
- **Alternatives Considered**:
  - *Storing binary images in PostgreSQL `bytea`*: Bloats DB backups and degrades Next.js Image optimization.

---

## 5. Karachi-Only Delivery Validation & Store Pickup Engine

- **Decision**:
  - `StoreSettings` singleton stores `karachiDeliveryFeePkr` (default `500`), `supportedKarachiZones` (JSON string array prioritized with `Korangi Crossing`, `Bhittai Colony`, `Korangi Industrial Area`, `Landhi`, `Shah Faisal Colony`, `Malir`, `DHA`, `Clifton`, `Gulshan-e-Iqbal`, `Gulistan-e-Johar`, `PECHS`, `Bahadurabad`, `Saddar`, `Nazimabad`, `North Nazimabad`, `Federal B Area`, `Scheme 33`, `Buffer Zone`), and `shopAddress` (`"Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi"`).
  - Zod checkout schema requires `fulfillmentType: "KARACHI_DELIVERY" | "STORE_PICKUP"`.
  - When `KARACHI_DELIVERY`, `city` MUST equal `"Karachi"` (case-insensitive) and `karachiZone` MUST match an active zone in `StoreSettings.supportedKarachiZones`; any out-of-city entry is politely blocked on both client and server with `422` guidance to select Karachi or `STORE_PICKUP` (`PKR 0`).
  - No free-shipping threshold logic exists anywhere in the calculation pipeline (`deliveryFee = fulfillmentType === 'STORE_PICKUP' ? 0 : settings.karachiDeliveryFeePkr`).
- **Rationale**: Guarantees 100% policy compliance with zero accidental free delivery or out-of-city orders.

---

## 6. Idempotent 200+ Product Seeder & Asset Strategy

- **Decision**: Modular `prisma/seed.ts` orchestrating deterministic seed data modules (`prisma/seed-data/categories.ts`, `brands.ts`, `banners.ts`, `faqs.ts`, `settings.ts`, `users.ts`, `products.ts`).
  - Generates **210+ realistic products** across all 6 core categories (`Smartphones`, `Earbuds & Audio`, `Fast Chargers & Cables`, `Power Banks`, `Smartwatches`, `Cases & Protectors`) and 7+ brands (`Apple`, `Samsung`, `Anker`, `Baseus`, `Xiaomi`, `Joyroom`, `Audionic`, plus `Ugreen` / `Spigen`).
  - Uses `upsert` keyed by unique `slug` and `sku` so running `npx prisma db seed` multiple times is idempotent and safe.
  - Seeded products live in standard `Product` / `ProductVariant` / `ProductImage` tables with local crisp SVG/WebP category/brand-matched product visuals in `public/seed-images/` (never broken remote stock links), making every item 100% editable, replaceable, or deletable in `/admin`.

---

## 7. AI Customer Support & Shopping Assistant Readiness

- **Decision**: Implement pure, UI-agnostic server-side domain services (`src/services/product.service.ts`, `src/services/category.service.ts`, `src/services/order.service.ts`, `src/services/faq.service.ts`) that:
  - Accept Zod-validated plain input objects.
  - Return clean, JSON-serializable, strictly typed DTOs (using `number` for PKR integers, ISO strings for timestamps, explicit stock/warranty/PTA fields).
  - Never import `react`, `next/navigation`, or `cookies()` directly (auth context is passed explicitly as a parameter when needed).
- **Rationale**: A future AI Chatbot route/agent can invoke `ProductService.searchProducts(...)`, `OrderService.trackOrder(...)`, and `FaqService.searchFaqs(...)` directly as deterministic tool functions with zero refactoring.
