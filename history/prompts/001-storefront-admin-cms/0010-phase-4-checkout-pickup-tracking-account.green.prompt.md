---
id: "0010"
title: "Execute Phase 4 Checkout Tracking Account"
stage: green
date: 2026-12-11
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: /sp.implement
labels: ["phase-4", "checkout", "karachi-delivery", "store-pickup", "payments", "track-order", "account"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/services/order.service.ts
  - src/lib/checkout-handler.ts
  - src/app/api/checkout/route.ts
  - src/app/api/orders/route.ts
  - src/app/api/orders/track/route.ts
  - src/app/api/account/addresses/route.ts
  - src/components/storefront/CheckoutForm.tsx
  - src/components/storefront/OrderTimeline.tsx
  - src/components/storefront/CustomerAuthForm.tsx
  - src/components/storefront/AccountDashboardClient.tsx
  - src/app/(storefront)/checkout/page.tsx
  - src/app/(storefront)/order-confirmation/[orderNumber]/page.tsx
  - src/app/(storefront)/track-order/page.tsx
  - src/app/(storefront)/faqs/page.tsx
  - src/app/(storefront)/contact/page.tsx
  - src/app/(storefront)/login/page.tsx
  - src/app/(storefront)/register/page.tsx
  - src/app/(storefront)/account/login/page.tsx
  - src/app/(storefront)/account/register/page.tsx
  - src/app/(storefront)/account/page.tsx
  - specs/001-storefront-admin-cms/tasks.md
tests:
  - "npx next typegen (PASS)"
  - "npx tsc --noEmit (PASS)"
  - "npm run lint (PASS - 0 warnings/errors)"
  - "Select-String zero any/TODO/FIXME scan on src/ (PASS)"
---

## Prompt

/sp.implement Execute ONLY Phase 4 (Tasks T034 through T040) from `specs/001-storefront-admin-cms/tasks.md`. Implement the complete Checkout, Karachi Delivery / Shop Pickup Engine, Payment Verification Upload, Order Tracking, FAQs, Contact, and Customer Account flows: 1. Transactional `OrderService.createOrder()` in `src/services/order.service.ts` with atomic Prisma `$transaction` conditional stock locking (`stock >= quantity`), server-side PKR price/coupon calculation, `KSW-2026-XXXX` sequence generation, strict Karachi-only delivery validation (`PKR 500` flat fee, blocking out-of-city addresses politely) and `PKR 0` Store Pickup at "Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi". 2. Checkout Route Handler (`src/app/api/orders/route.ts`) and Checkout Page (`src/app/(storefront)/checkout/page.tsx`) supporting Guest & logged-in checkout, Karachi zone selector prioritized around Korangi Crossing / Bhittai Colony, Store Pickup toggle, and all 5 payment methods (`COD`, `BANK_TRANSFER`, `RAAST`, `EASYPAISA`, `JAZZCASH`) with Transaction ID input and live payment receipt/screenshot upload via `/api/uploads/receipt`. 3. Order Confirmation Page (`src/app/(storefront)/order-confirmation/[orderNumber]/page.tsx`) and Public Track Order Page (`src/app/(storefront)/track-order/page.tsx` + `src/app/api/orders/track/route.ts`) showing live status timeline (`PENDING` -> `CONFIRMED` -> `PACKED` -> `DISPATCHED` -> `DELIVERED`) and shop pickup address. 4. FAQs Page (`src/app/(storefront)/faqs/page.tsx`), Contact Page (`src/app/(storefront)/contact/page.tsx` featuring Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi), and Optional Customer Login/Register/Account History (`src/app/(storefront)/login/page.tsx`, `src/app/(storefront)/register/page.tsx`, `src/app/(storefront)/account/page.tsx`). Do NOT start Phase 5 yetstop after Phase 4 verification (`tsc --noEmit` & `next lint`) and report status.

## Response snapshot

Completed Phase 4 (Tasks `T034`–`T040`) for Kiswah-Stores.PK: implemented transactional `OrderService.createOrder()`, `getOrderConfirmation()`, `listCustomerOrders()`, and `trackOrder()` in `src/services/order.service.ts` with idempotency, strict Karachi-only zone validation (`PKR 500` flat fee vs. `PKR 0` Store Pickup), atomic `updateMany` stock locking, coupon verification, and `KSW-YYYY-XXXX` sequence generation; exposed `/api/orders` and `/api/checkout` via shared `handleCheckoutPost`; built `CheckoutForm` and `/checkout` supporting all 5 payment methods + `/api/uploads/receipt` screenshot upload; built `/order-confirmation/[orderNumber]`, `/track-order` + `/api/orders/track` + `OrderTimeline`, `/faqs`, `/contact`, `/api/account/addresses`, `/login`, `/register`, `/account/login`, `/account/register`, and `/account`. Verified `next typegen`, `tsc --noEmit`, `npm run lint`, and zero-`any`/zero-`TODO` scan, and stopped prior to Phase 5.

## Outcome

- ✅ Impact: End-to-end Karachi delivery / Store Pickup checkout, payment receipt upload, self-service order tracking, FAQs, shop location, and customer account workflows are complete and type-safe.
- 🧪 Tests: `npx next typegen`, `npx tsc --noEmit`, `npm run lint`, and `Select-String` hygiene check all passed with 0 errors/warnings.
- 📁 Files: `src/services/order.service.ts`, `src/lib/checkout-handler.ts`, `src/app/api/{checkout,orders,orders/track,account/addresses}/route.ts`, `src/components/storefront/{CheckoutForm,OrderTimeline,CustomerAuthForm,AccountDashboardClient}.tsx`, `src/app/(storefront)/{checkout,order-confirmation/[orderNumber],track-order,faqs,contact,login,register,account/**}/page.tsx`, `specs/001-storefront-admin-cms/tasks.md`.
- 🔁 Next prompts: `/sp.implement Execute Phase 5 (Tasks T041 through T049) from specs/001-storefront-admin-cms/tasks.md`.
- 🧠 Reflection: Delegating both `/api/orders` and `/api/checkout` to a shared `handleCheckoutPost` helper and sharing `CustomerAuthForm` across `/login` and `/account/login` preserves exact contract compatibility with zero duplicated logic.

## Evaluation notes (flywheel)

- Failure modes observed: none.
- Graders run and results (PASS/FAIL): PASS (`next typegen`, `tsc --noEmit`, `next lint`, zero `any`/`TODO` scan).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Proceed to Phase 5 (`T041`–`T049`).
