---
id: 0020
title: Upgrade Checkout Payments Settings And Customers
stage: green
date: 2026-12-12
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MohammadTauqeer
command: none
labels: ["checkout", "payments", "easypaisa", "jazzcash", "raast", "admin-settings", "admin-customers"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/payment-accounts.ts
  - src/schemas/settings.schema.ts
  - src/services/settings.service.ts
  - src/components/admin/SettingsForm.tsx
  - src/components/admin/SettingsManager.tsx
  - src/app/admin/(dashboard)/settings/page.tsx
  - src/schemas/checkout.schema.ts
  - src/services/order.service.ts
  - src/components/storefront/CheckoutForm.tsx
  - src/app/(storefront)/order-confirmation/[orderNumber]/page.tsx
  - src/services/customer.service.ts
  - src/app/api/admin/customers/route.ts
  - src/components/admin/CustomersManager.tsx
  - src/app/admin/(dashboard)/customers/page.tsx
  - src/components/admin/AdminSidebar.tsx
  - tests/unit/checkout-schema.test.ts
  - tests/unit/payment-accounts.test.ts
  - tests/integration/order-service.test.ts
  - tests/integration/rbac-and-audit.test.ts
  - tests/e2e/storefront-checkout.spec.ts
tests:
  - npm run typecheck
  - npm run lint
  - npm test
---

## Prompt

Upgrade the Checkout payment experience (`src/components/storefront/CheckoutForm.tsx`, `src/services/order.service.ts`, and `src/services/settings.service.ts` plus `src/components/admin/SettingsForm.tsx` and `/admin/customers` customer list view if missing) so customers see 4 clear, dedicated Pakistani payment method cards with radio selection: 1) Cash on Delivery (COD  pay cash upon Karachi delivery or at Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi), 2) Easypaisa Direct Transfer, 3) JazzCash Direct Transfer, and 4) Bank Transfer / Raast; when Easypaisa, JazzCash, or Bank Transfer / Raast is selected, dynamically display the store's corresponding Account Title, Mobile/Account Number or IBAN/Raast ID (managed from `/admin/settings` with sensible Kiswah-Stores.PK defaults), a one-click Copy Account Number button with toast confirmation, a Transaction ID / Reference input field, and an optional payment screenshot upload (so customers can submit either a Transaction ID or receipt screenshot rather than forcing a raw upload box upfront), while also ensuring `/admin/customers` lets admins view registered `CUSTOMER` accounts and order counts, then verify with `npm run typecheck`, `npm run lint`, and `npm test`.

## Response snapshot

Upgraded the Pakistani checkout payment flow, admin payment account settings, and `/admin/customers` directory:
- Added `src/lib/payment-accounts.ts` with Kiswah-Stores.PK default payment accounts and bidirectional parsing/formatting between structured account fields (`accountTitle`, `accountNumber`, `bankName`, `raastId`, `instructions`) and existing `StoreSettings` string columns.
- Updated `src/schemas/settings.schema.ts` and `src/services/settings.service.ts` to expose `paymentAccounts` on `PublicStoreSettingsDTO` and accept structured `paymentAccounts` updates while staying backward-compatible with legacy strings.
- Created `src/components/admin/SettingsForm.tsx` (and updated `src/app/admin/(dashboard)/settings/page.tsx` and `src/components/admin/SettingsManager.tsx`) with dedicated inputs for Easypaisa, JazzCash, and Bank Transfer / Raast account titles, numbers, IBAN, and Raast ID.
- Updated `src/schemas/checkout.schema.ts`, `src/services/order.service.ts`, `src/components/storefront/CheckoutForm.tsx`, and `src/app/(storefront)/order-confirmation/[orderNumber]/page.tsx` so checkout renders 4 radio-selected Pakistani payment cards, dynamically displays the store's account details with one-click Copy Account Number / Raast ID buttons + Sonner toasts, allows either Transaction ID or optional payment receipt screenshot (toggleable rather than forced upfront), and normalizes optional `transactionId` to `null` when omitted.
- Implemented `/admin/customers` via `src/services/customer.service.ts`, `src/app/api/admin/customers/route.ts`, `src/components/admin/CustomersManager.tsx`, `src/app/admin/(dashboard)/customers/page.tsx`, and `src/components/admin/AdminSidebar.tsx` (RBAC-guarded for `SUPER_ADMIN` and `ORDER_MANAGER`) showing registered `CUSTOMER` accounts, order counts, total PKR spend, and order queue links.
- Verified with `npm run typecheck`, `npm run lint`, and `npm test` (5 test files, 31 tests passing).

## Outcome

- ✅ Impact: Streamlined 4-card Pakistani checkout payment UX with one-click account copy, flexible Transaction ID or receipt proof, structured `/admin/settings` management, and a full `/admin/customers` directory with order counts.
- 🧪 Tests: `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (5 files, 31 tests).
- 📁 Files: `src/lib/payment-accounts.ts`, `src/schemas/settings.schema.ts`, `src/services/settings.service.ts`, `src/components/admin/SettingsForm.tsx`, `src/components/admin/SettingsManager.tsx`, `src/app/admin/(dashboard)/settings/page.tsx`, `src/schemas/checkout.schema.ts`, `src/services/order.service.ts`, `src/components/storefront/CheckoutForm.tsx`, `src/app/(storefront)/order-confirmation/[orderNumber]/page.tsx`, `src/services/customer.service.ts`, `src/app/api/admin/customers/route.ts`, `src/components/admin/CustomersManager.tsx`, `src/app/admin/(dashboard)/customers/page.tsx`, `src/components/admin/AdminSidebar.tsx`, and 5 test files.
- 🔁 Next prompts: Run `npm run test:e2e` against a running server when verifying Playwright browser flows.
- 🧠 Reflection: Parsing and serializing structured payment account details over the existing `StoreSettings` string columns avoided a risky database migration while giving both admin and checkout clean, strongly typed fields.

## Evaluation notes (flywheel)

- Failure modes observed: None.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (5 test files, 31 tests).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Run Playwright E2E suite (`npm run test:e2e`) to verify end-to-end checkout and admin UI rendering in Chromium.
