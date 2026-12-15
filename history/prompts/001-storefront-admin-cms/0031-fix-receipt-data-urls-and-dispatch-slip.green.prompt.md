---
id: 0031
title: Fix Receipt Data URLs and Dispatch Slip
stage: green
date: 2026-12-15
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: main
user: MohammadTauqeer
command: none
labels: ["vercel", "receipts", "data-url", "dispatch-slip", "admin-orders", "cod"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/schemas/checkout.schema.ts
  - src/lib/receipt-upload-handler.ts
  - src/services/receipt-verification.service.ts
  - src/services/order.service.ts
  - src/lib/checkout-handler.ts
  - src/components/storefront/CheckoutForm.tsx
  - src/components/admin/PaymentVerifyDialog.tsx
  - src/lib/order-slip.ts
  - src/components/admin/CodSlipView.tsx
  - src/app/api/admin/orders/[id]/slip/route.ts
  - tests/unit/checkout-schema.test.ts
  - tests/unit/receipt-verification.test.ts
  - tests/unit/order-slip.test.ts
tests:
  - npm run typecheck
  - npm run lint
  - npm test
  - npm run build
---

## Prompt

Fix two admin order inspection and dispatch slip bugs discovered during live Vercel testing: 1) In `src/app/api/checkout/route.ts` and `src/components/storefront/CheckoutForm.tsx` (plus `src/components/admin/OrdersManager.tsx`), ensure uploaded payment receipt screenshots are stored as persistent data URLs (or safe compressed base64 images validated under size limits) in `receiptImageUrl` rather than ephemeral local `/public/uploads/` paths that break on Vercel's read-only serverless filesystem, and add a graceful fallback preview in `OrdersManager.tsx` if an older order's receipt URL is missing/broken; 2) In `src/app/admin/orders/[id]/slip/page.tsx` (and any print slip helper), differentiate `COD` vs digital transfers (`EASYPAISA`, `JAZZCASH`, `BANK_TRANSFER`): only show `AMOUNT TO COLLECT (COD DUE)` with the full total on `COD` orders, whereas digital transfer slips should display `PAYMENT STATUS: VERIFIED (PREPAID  RS. 0 DUE)` when verified or `PENDING VERIFICATION  DO NOT DISPATCH UNTIL VERIFIED` when pending; then verify with `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.

## Response snapshot

Fixed both Vercel serverless receipt persistence and dispatch slip COD differentiation across the actual project modules:
- **Persistent Receipt Data URLs & Compression (`src/lib/receipt-upload-handler.ts`, `src/schemas/checkout.schema.ts`, `src/services/receipt-verification.service.ts`, `src/services/order.service.ts`, `src/lib/checkout-handler.ts`, `src/components/storefront/CheckoutForm.tsx`)**:
  - Updated `handleReceiptUploadPost` to validate image bytes (JPEG/PNG/WebP, magic bytes, OCR verification, max 2 MB decoded cap) and return a persistent `data:image/<type>;base64,...` data URL instead of writing to `public/uploads/receipts/`.
  - Added client-side canvas compression in `CheckoutForm.tsx` (`compressReceiptImageIfNeeded`) for screenshots over 350 KB so uploaded receipts stay crisp and well under the 2 MB / Vercel payload limit.
  - Updated `checkoutSchema` and `ReceiptVerificationService.verifyStoredReceiptFile` to validate safe image data URLs (plus optional `receiptImageUrl` alias mapped to `Order.paymentReceiptUrl` in `OrderService.createOrder`) while retaining legacy `/uploads/receipts/...` check compatibility.
- **Admin Receipt Inspection Fallback (`src/components/admin/PaymentVerifyDialog.tsx`)**:
  - Note: admin order inspection lives in `OrderTable.tsx` and `PaymentVerifyDialog.tsx` rather than `OrdersManager.tsx`.
  - Added missing-receipt and `onError` broken-image fallback panels displaying the Transaction ID and legacy path warning, plus Blob-backed new-tab preview and download actions so `data:` URLs open reliably in modern browsers.
- **COD vs Digital Transfer Dispatch Slips (`src/lib/order-slip.ts`, `src/components/admin/CodSlipView.tsx`, `src/app/api/admin/orders/[id]/slip/route.ts`)**:
  - Created `buildOrderSlipPaymentSummary` shared by `CodSlipView.tsx` and `/api/admin/orders/[id]/slip`.
  - Only `COD` orders display `AMOUNT TO COLLECT (COD DUE)` with the full total; digital transfers (`EASYPAISA`, `JAZZCASH`, `BANK_TRANSFER`, `RAAST`) set `codAmountDuePkr` to `0` and display `PAYMENT STATUS: VERIFIED (PREPAID — RS. 0 DUE)` when verified, `PENDING VERIFICATION — DO NOT DISPATCH UNTIL VERIFIED` when pending, or `PAYMENT REJECTED — DO NOT DISPATCH` when rejected.
- **Verification**: `npm run typecheck`, `npm run lint`, `npm test` (10 files, 53 tests), and `npm run build` all passed.

## Outcome

- ✅ Impact: Uploaded receipts persist across Vercel serverless deployments without `EROFS` errors, older/missing receipt previews degrade gracefully in admin order inspection, and dispatch slips prevent accidental COD collection or unverified digital order dispatch.
- 🧪 Tests: `npm run typecheck` (PASS), `npm run lint` (PASS), `npm test` (PASS: 10 files / 53 tests), `npm run build` (PASS).
- 📁 Files: `src/schemas/checkout.schema.ts`, `src/lib/receipt-upload-handler.ts`, `src/services/receipt-verification.service.ts`, `src/services/order.service.ts`, `src/lib/checkout-handler.ts`, `src/components/storefront/CheckoutForm.tsx`, `src/components/admin/PaymentVerifyDialog.tsx`, `src/lib/order-slip.ts`, `src/components/admin/CodSlipView.tsx`, `src/app/api/admin/orders/[id]/slip/route.ts`, `tests/unit/checkout-schema.test.ts`, `tests/unit/receipt-verification.test.ts`, `tests/unit/order-slip.test.ts`.
- 🔁 Next prompts: none
- 🧠 Reflection: Storing receipts as size-bounded, magic-byte-verified base64 data URLs and opening them via Blob URLs in admin inspection solves both Vercel read-only filesystem failures and browser restrictions on top-level `data:` navigation.

## Evaluation notes (flywheel)

- Failure modes observed: Local `/public/uploads/receipts/` writes fail on Vercel serverless, `checkoutSchema` capped `paymentReceiptUrl` at 400 chars, `<a href="data:...">` is blocked in top-level tabs, and `CodSlipView` rendered `Amount to Collect (COD Due)` with full `totalPkr` on unverified digital transfers.
- Graders run and results (PASS/FAIL): `npm run typecheck` (PASS), `npm run lint` (PASS), `npm test` (PASS), `npm run build` (PASS).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
