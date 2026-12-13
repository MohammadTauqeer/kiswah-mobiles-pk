# Developer Quickstart & Verification Guide: Kiswah-Stores.PK

**Feature**: `001-storefront-admin-cms`

---

## 1. Environment Configuration (`.env`)

Create `.env` from `.env.example` (never commit secrets):

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/kiswah_stores_pk?schema=public"
SESSION_SECRET="replace-with-64-char-cryptographic-random-secret"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
ADMIN_SEED_EMAIL="admin@kiswah-stores.pk"
ADMIN_SEED_PASSWORD="ChangeMeStrongPass123!"
```

---

## 2. Database Migration & 200+ Product Seed

```bash
npm install
npx prisma migrate dev --name init
npx prisma db seed
```

Verify seed output confirms:
- `StoreSettings` initialized (`karachiDeliveryFeePkr: 500`, shop address `"Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi"`)
- `6+` categories, `7+` brands, hero banners, FAQs, sample coupons, default `SUPER_ADMIN` user
- `200+` realistic electronics & mobile accessories seeded idempotently (editable/deletable in `/admin`)

---

## 3. Run & Verify Quality Gates

```bash
# TypeScript strict check (must report 0 errors, 0 `any`)
npx tsc --noEmit

# Lint
npm run lint

# Unit & integration tests (checkout math, Karachi zone validation, RBAC, state machine)
npm run test

# Start dev server
npm run dev
```

---

## 4. Critical Smoke Walkthroughs

1. **Storefront & Theme (`http://localhost:3000`)**:
   - Confirm Deep Black (`#09090B`), Royal Purple (`#6D28D9`), and Emerald Green (`#10B981`) hover states.
   - Verify 200+ catalog items filter cleanly by Brand, Category, PKR range, Authenticity/PTA badge, and Stock.
   - Open a PDP on mobile width (`375px`): verify zoom gallery, variant switch, and sticky bottom mobile bar.
2. **Checkout Policy Verification (`/checkout`)**:
   - Enter non-Karachi city (e.g., `"Lahore"`) → verify polite out-of-city block.
   - Select `"Karachi"` + `"Bhittai Colony / Korangi Crossing"` → verify `PKR 500` flat delivery fee (never `0` regardless of subtotal).
   - Select `"Store Pickup"` → verify `PKR 0` fee and `"Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi"`.
   - Test `COD` and `Raast`/`Easypaisa`/`JazzCash` with Transaction ID + receipt upload → verify `KSW-2026-XXXX` confirmation.
3. **Admin CMS (`/admin`)**:
   - Verify unauthenticated `/admin` redirects to `/admin/login`.
   - Sign in as `SUPER_ADMIN`, edit/delete a seeded product, verify a digital payment receipt, advance an order status, and open printable COD slip (`/admin/orders/[id]/slip`).
