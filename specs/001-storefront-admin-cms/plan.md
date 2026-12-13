# Implementation Plan: Kiswah-Stores.PK E-Commerce Storefront & Integrated Admin CMS

**Branch**: `001-storefront-admin-cms` | **Date**: 2026-12-11 | **Spec**: [spec.md](file:///C:/Users/MOHAMMAD%20TAUQEER/Desktop/Kiswah-Stores.PK/specs/001-storefront-admin-cms/spec.md)  
**Input**: Feature specification from `/specs/001-storefront-admin-cms/spec.md`

## Summary

Build **Kiswah-Stores.PK**, a sleek, 100% genuine Electronics & Mobile Accessories e-commerce storefront and integrated role-protected `/admin` CMS using **Next.js 15 (App Router)**, **React 19**, **TypeScript (`strict: true`, zero `any`)**, **Tailwind CSS v4** (`#09090B` Deep Black, `#6D28D9` Royal Purple, `#10B981` Emerald Green + interactive Emerald hover states), **Shadcn UI + Lucide Icons**, and **PostgreSQL + Prisma ORM**. The system enforces server-side **Zod** validation, **HTTP-only JWT (`jose`) + `bcryptjs` RBAC** (`SUPER_ADMIN`, `CATALOG_MANAGER`, `ORDER_MANAGER`), atomic Prisma `$transaction` checkout/stock locking, local image/receipt upload storage (`IStorageService`), **five local payment methods** (`COD`, `BANK_TRANSFER`, `RAAST`, `EASYPAISA`, `JAZZCASH`) with Transaction ID & receipt screenshot verification, **strict Karachi-only delivery (`PKR 500` flat fee, no free delivery, no nationwide shipping)** + **`PKR 0` Store Pickup** at **Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi**, an idempotent **200+ product seeder**, and decoupled AI-ready server-side services.

## Technical Context

**Language/Version**: TypeScript 5.x (`strict: true`, `noImplicitAny: true`, `noUncheckedIndexedAccess: true`, zero `any`) on Node.js 22 LTS  
**Primary Dependencies**: Next.js 15 (App Router, Server Components, Server Actions, Route Handlers), React 19, Tailwind CSS v4, Shadcn UI (`radix-ui` primitives), Lucide React, Zod, Prisma ORM, `jose`, `bcryptjs`, `sonner`  
**Storage**: PostgreSQL (via Prisma ORM parameterized queries & interactive `$transaction`) + Local Disk Storage Adapter (`public/uploads/products`, `public/uploads/receipts`) behind `IStorageService`  
**Testing**: Vitest (unit, Zod schema, checkout math, Karachi delivery rules, RBAC, order state machine) + Playwright (E2E mobile & desktop storefront/CMS flows)  
**Target Platform**: Responsive Web Application (Mobile-first Storefront + `/admin` CMS) on Node.js Linux/Windows runtime  
**Project Type**: Full-stack Next.js monolithic web application (`src/`, `prisma/`, `public/`, `tests/`)  
**Performance Goals**: Core Web Vitals compliance on mobile 4G (`LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1`), `< 200ms` p95 filtered catalog queries, instant image optimization via `next/image`  
**Constraints**: Deep Black `#09090B` / Royal Purple `#6D28D9` / Emerald Green `#10B981` theme with Emerald hover states; zero `any`, zero `TODO`, zero production mocks; Karachi-only delivery (`PKR 500` flat, zero free delivery, zero nationwide shipping) + `PKR 0` Store Pickup (`Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi`); 200+ seeded editable products  
**Scale/Scope**: Launch with 200+ products (~400–600 variants), 6 core categories, 7+ featured brands, 5 payment methods, 3 admin RBAC roles, guest + customer accounts, and AI-ready domain service layer

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Pre-Research Gate | Post-Design Verification |
|---|---|---|
| **I. Architecture & Code Quality** | Strict TS (`strict: true`, zero `any`), modular UI/Service/DB layers, Shadcn UI + Tailwind v4, zero placeholders/TODOs/mocks. | ✅ Verified in `src/components/`, `src/services/`, `src/schemas/`, `src/lib/prisma.ts`, and real local seed assets in `public/seed-images/`. |
| **II. State Resilience & Error Handling** | Every async flow implements accessible skeletons/spinners, empty states, `error.tsx` boundaries, and `sonner` toasts. | ✅ Route-level `loading.tsx`/`error.tsx` + client mutation pending states and toast wrappers defined across storefront & `/admin`. |
| **III. Pakistani E-Commerce & Market Authenticity** | `PKR` (`Rs.`) pricing, Karachi-only `PKR 500` flat delivery + `PKR 0` pickup, COD/Bank/Raast/Easypaisa/JazzCash, warranty/PTA badges, sticky mobile PDP bar. | ✅ Enforced in `StoreSettings`, `CheckoutSchema`, `OrderService`, Footer/Contact/Track/Checkout UI, and `Product.authenticityTags`. |
| **IV. Security & Data Integrity** | Server-side RBAC on `/admin` & mutations, Zod validation, parameterized Prisma queries, HTTP-only sessions, atomic `$transaction` totals/stock, `AuditLog`. | ✅ Enforced via `middleware.ts`, `requireAdminRole()`, Zod contracts, conditional `updateMany` stock lock, and immutable `AuditLog`. |
| **V. Performance & SEO** | Fast SSR/ISR initial loads, `next/image` optimization, semantic HTML, dynamic metadata + JSON-LD on products/categories, CWV budgets. | ✅ Dynamic `generateMetadata()` + `Product`/`Offer`/`BreadcrumbList` JSON-LD on category/PDP routes; zero heavy client bundles. |
| **VI. AI & Extensibility Readiness** | Clean decoupled server-side services for products, categories, orders, and FAQs returning typed serializable DTOs. | ✅ Pure TypeScript services (`ProductService`, `CategoryService`, `OrderService`, `FaqService`) in `src/services/` with zero UI coupling. |

## Project Structure

### Documentation (this feature)

```text
specs/001-storefront-admin-cms/
├── plan.md              # This implementation plan
├── research.md          # Phase 0 architecture & tradeoff decisions
├── data-model.md        # Prisma schema, enums, indexes & order state machine
├── quickstart.md        # Environment, migration, 200+ seed & test guide
├── contracts/
│   ├── storefront-api.md
│   └── admin-cms-api.md
└── tasks.md             # Phase 2 dependency-ordered tasks (/sp.tasks)
```

### Source Code (repository root)

```text
prisma/
├── schema.prisma                  # PostgreSQL data model & enums
├── seed.ts                        # Idempotent orchestrator (settings, admin, 200+ products, FAQs)
└── seed-data/
    ├── categories.ts              # 6+ electronics & accessory categories
    ├── brands.ts                  # Apple, Samsung, Anker, Baseus, Xiaomi, Joyroom, Audionic, etc.
    ├── banners.ts                 # Homepage hero slider banners
    ├── faqs.ts                    # Structured Karachi delivery, pickup, warranty & payment FAQs
    └── products.ts                # Deterministic generator for 200+ realistic products & variants

public/
├── seed-images/                   # Crisp local category/product SVG/WebP visuals for seeded items
└── uploads/
    ├── products/                  # Admin CMS uploaded product gallery images (.gitkeep)
    └── receipts/                  # Customer checkout digital payment screenshots (.gitkeep)

src/
├── middleware.ts                  # Edge JWT check protecting /admin/* (except /admin/login)
├── app/
│   ├── globals.css                # Tailwind v4 @theme (Deep Black #09090B, Royal Purple #6D28D9, Emerald #10B981)
│   ├── layout.tsx                 # Root metadata, fonts, CartProvider, Sonner Toaster
│   ├── (storefront)/
│   │   ├── layout.tsx             # Storefront Header (mobile drawer, search, cart trigger) & Footer (Shop W125 address)
│   │   ├── page.tsx               # Homepage: Hero Slider, 4-pillar Trust Bar, Categories, Flash Deals, Brands
│   │   ├── loading.tsx / error.tsx
│   │   ├── products/
│   │   │   ├── page.tsx           # Global catalog search & multi-facet filter/sort page
│   │   │   └── [slug]/page.tsx    # PDP: Zoom gallery, PKR/% saved, specs, variants, sticky mobile bar, reviews
│   │   ├── category/[slug]/page.tsx
│   │   ├── cart/page.tsx
│   │   ├── checkout/page.tsx      # Guest/Auth checkout: Karachi zones (PKR 500) vs Store Pickup (PKR 0), 5 payments + receipt upload
│   │   ├── order-confirmation/[orderNumber]/page.tsx
│   │   ├── track-order/page.tsx   # Public Order ID + Phone timeline + Shop W125 contact card
│   │   ├── faqs/page.tsx
│   │   ├── contact/page.tsx       # Prominent Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi details
│   │   └── account/               # Optional customer login, register, saved Karachi addresses, order history
│   ├── admin/
│   │   ├── login/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx         # Server-side RBAC gate + Admin sidebar shell
│   │   │   ├── page.tsx           # KPIs (Revenue PKR, Orders, Pending COD, Low Stock, Active Products) + Recent Orders
│   │   │   ├── products/          # List, New, Edit, Duplicate, Variant/Image Manager (full CRUD on 200+ items)
│   │   │   ├── categories/page.tsx
│   │   │   ├── brands/page.tsx
│   │   │   ├── banners/page.tsx
│   │   │   ├── orders/
│   │   │   │   ├── page.tsx       # Orders filter, payment receipt verification, status updates
│   │   │   │   └── [id]/slip/page.tsx # Printable/exportable COD & Store Pickup shipping invoice slip
│   │   │   ├── coupons/page.tsx
│   │   │   ├── faqs/page.tsx
│   │   │   ├── reviews/page.tsx
│   │   │   ├── settings/page.tsx  # Karachi flat fee (PKR 500), supported Karachi zones, Shop address, Raast/Bank/Wallet info
│   │   │   └── governance/page.tsx # Staff RBAC roles & AuditLog viewer (SUPER_ADMIN only)
│   └── api/
│       ├── auth/                  # login, register, logout, me
│       ├── products/route.ts
│       ├── coupons/validate/route.ts
│       ├── checkout/route.ts
│       ├── orders/track/route.ts
│       ├── reviews/route.ts
│       ├── uploads/
│       │   ├── product/route.ts   # Admin RBAC-protected image upload
│       │   └── receipt/route.ts   # Checkout payment receipt screenshot upload
│       └── admin/                 # Protected RBAC API routes mirroring CMS operations
├── components/
│   ├── ui/                        # Shadcn UI primitives styled with Deep Black / Royal Purple / Emerald tokens
│   ├── storefront/                # Navbar, Footer, HeroSlider, TrustBar, ProductCard, FilterSidebar, PdpGallery, StickyPdpBar, CartDrawer, CheckoutForm
│   └── admin/                     # AdminSidebar, KpiCards, ProductForm, ImageManager, VariantEditor, OrderTable, PaymentVerifyDialog, CodSlipView
├── schemas/                       # Shared Zod schemas (auth, catalog, checkout, karachi-zones, cms-settings, coupons, faqs)
├── services/                      # Decoupled, AI-ready pure TypeScript business/DB services
│   ├── storage/
│   │   ├── storage.interface.ts   # IStorageService abstraction
│   │   └── local-storage.service.ts
│   ├── product.service.ts
│   ├── category.service.ts
│   ├── brand.service.ts
│   ├── banner.service.ts
│   ├── order.service.ts           # Transactional checkout, Karachi fee/zone enforcement, state machine & stock restore
│   ├── coupon.service.ts
│   ├── faq.service.ts
│   ├── review.service.ts
│   ├── settings.service.ts
│   ├── audit.service.ts
│   └── admin-analytics.service.ts
└── lib/
    ├── prisma.ts                  # Singleton PrismaClient
    ├── auth.ts                    # jose JWT sign/verify, bcrypt helpers, getSession(), requireAdminRole()
    ├── currency.ts                # PKR formatting (`Rs. 12,500`) & discount % calculation
    └── karachi-zones.ts           # Default Korangi Crossing / Bhittai Colony & Karachi zone helpers

tests/
├── unit/                          # Currency, Karachi delivery validation, Zod schemas, order state machine
├── integration/                   # Transactional stock locking, payment verification, RBAC guards
└── e2e/                           # Playwright mobile/desktop checkout, tracking & /admin CMS flows
```

**Structure Decision**: Unified Next.js 15 App Router monolith separating presentation (`src/app`, `src/components`), shared validation contracts (`src/schemas`), decoupled pure domain services (`src/services` — ready for AI assistant tool integration), and infrastructure (`src/lib`, `prisma/`).

## Key Architectural Designs

1. **Theme & Interactive Polish (`src/app/globals.css`)**:
   - Base surface `#09090B` (Deep Black), elevated cards `#111116` with `#27272A` borders, primary CTA/brand highlights `#6D28D9` (Royal Purple), and interactive `#10B981` (Emerald Green) accents + hover transitions (`hover:border-[#10B981] hover:text-[#10B981] hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]`) on product cards, buttons, navigation links, and trust badges.
2. **Strict Karachi-Only Delivery & Pickup Enforcement (`OrderService` + `CheckoutSchema`)**:
   - `StoreSettings` defaults to `karachiDeliveryFeePkr = 500`, `shopAddress = "Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi"`, and curated `supportedKarachiZones` led by `Bhittai Colony`, `Korangi Crossing`, `Korangi Industrial Area`, `Landhi`, and key Karachi neighborhoods.
   - Server-side `OrderService.createOrder()` computes `deliveryFeePkr = fulfillmentType === "STORE_PICKUP" ? 0 : settings.karachiDeliveryFeePkr` — zero free-shipping logic exists. Out-of-city delivery inputs fail Zod/domain validation with HTTP `422` and polite Store Pickup guidance.
3. **Five Local Payment Flows & Receipt Verification**:
   - `COD` creates `Order` with `paymentStatus = NOT_REQUIRED`.
   - `BANK_TRANSFER`, `RAAST`, `EASYPAISA`, and `JAZZCASH` require a non-empty `transactionId` and accept an uploaded receipt screenshot (`/api/uploads/receipt` → `/uploads/receipts/<uuid>.<ext>`), creating `Order` with `paymentStatus = PENDING_VERIFICATION` until verified/rejected by an `ORDER_MANAGER` or `SUPER_ADMIN` in `/admin`.
4. **Concurrency, Idempotency & Auditability**:
   - Unique `idempotencyKey` prevents duplicate orders on mobile double-taps; conditional atomic `updateMany` (`stock >= qty`) guarantees zero overselling; every admin price/stock/status/payment/settings/role change writes an immutable `AuditLog` entry.

## Complexity Tracking

> **No Constitution violations detected.** All architectural choices (monolithic Next.js App Router, Prisma conditional row updates instead of external Redis locks, and local filesystem adapter behind `IStorageService`) uphold Principle I–VI simplicity and YAGNI.
