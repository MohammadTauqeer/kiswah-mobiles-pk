---
id: 0021
title: Harden Non-COD Payment Receipt Verification
stage: green
date: 2026-12-12
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MohammadTauqeer
command: none
labels: ["checkout", "payments", "ocr", "tesseract", "receipt-verification", "security"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - package.json
  - package-lock.json
  - next.config.ts
  - src/schemas/checkout.schema.ts
  - src/services/storage/local-storage.service.ts
  - src/services/receipt-verification.service.ts
  - src/lib/receipt-upload-handler.ts
  - src/app/api/uploads/receipt/route.ts
  - src/app/api/upload/receipt/route.ts
  - src/services/order.service.ts
  - src/components/storefront/CheckoutForm.tsx
  - src/app/(storefront)/order-confirmation/[orderNumber]/page.tsx
  - tests/unit/checkout-schema.test.ts
  - tests/unit/receipt-verification.test.ts
  - tests/integration/order-service.test.ts
tests:
  - npm run typecheck
  - npm run lint
  - npm test
---

## Prompt

Harden non-COD payment validation in `src/schemas/checkout.schema.ts`, `src/components/storefront/CheckoutForm.tsx`, `src/app/api/upload/receipt/route.ts`, and `src/services/order.service.ts` so random non-receipt photos are strictly rejected: 1) Require BOTH a valid numeric/alphanumeric Transaction ID / TID (10 to 20 digits/chars matching Easypaisa, JazzCash, Raast, or bank reference formats, rejecting dummy strings like `1234` or `test`) AND a payment receipt screenshot for all non-COD orders (`EASYPAISA`, `JAZZCASH`, `BANK_TRANSFER`); 2) Add server-side receipt image verification in `src/app/api/upload/receipt/route.ts` (using `tesseract.js` OCR if available or installing `tesseract.js` alongside image dimension/aspect-ratio checks) that extracts text from the uploaded screenshot and rejects any image that is not a genuine payment receipt (must match at least two payment indicators such as `easypaisa`, `jazzcash`, `raast`, `transaction`, `tid`, `trx`, `rs`, `pkr`, `successful`, `transfer`, `amount`, or the store account number/title, and must match the entered Transaction ID digits if detected), returning a clear 400 error telling the user to upload a valid Easypaisa/JazzCash/Bank transaction screenshot; and 3) Ensure all newly placed non-COD orders start with `paymentStatus: "PENDING_VERIFICATION"` and `status: "PENDING"` with a clear notice on the checkout and order-confirmation pages that dispatch begins only after admin payment verification, then verify with `npm run typecheck`, `npm run lint`, and `npm test`.

## Response snapshot

Hardened non-COD payment validation and server-side OCR receipt verification across checkout schema, upload endpoints, order service, and storefront UI:
- Installed `tesseract.js` and added `serverExternalPackages: ["tesseract.js"]` in `next.config.ts`.
- Added `validateTransactionId()` and hardened `checkoutSchema` in `src/schemas/checkout.schema.ts` to require BOTH a 10–20 character non-dummy Transaction ID / TID (at least 6 digits, rejecting `1234`, `test`, sequential, and repeated inputs) AND a valid `/uploads/receipts/...` receipt path for all non-COD orders.
- Created `src/services/receipt-verification.service.ts` with PNG/JPEG/WebP header dimension and aspect-ratio validation (`>= 200x200px`, `<= 6000x6000px`, aspect ratio `0.30..2.40`), `tesseract.js` OCR extraction cached by SHA-256 hash in `os.tmpdir()`, payment indicator matching (`easypaisa`, `jazzcash`, `raast`, `transaction`, `tid`, `trx`, `rs`, `pkr`, `successful`, `transfer`, `amount`, store account numbers, store account title — requiring at least 2 indicators), and Transaction ID digit comparison when detected on the receipt.
- Split `validateAndReadImage` and `saveImageBytes` in `src/services/storage/local-storage.service.ts` so rejected non-receipt images are never written to disk, and wired `src/lib/receipt-upload-handler.ts` to both `src/app/api/uploads/receipt/route.ts` and `src/app/api/upload/receipt/route.ts`.
- Updated `src/services/order.service.ts` to re-verify the stored receipt file against the final submitted `transactionId` before order creation, initialize non-COD orders with `paymentStatus: "PENDING_VERIFICATION"` and `status: "PENDING"`, and block order confirmation/packing/dispatch until `paymentStatus === "VERIFIED"`.
- Updated `src/components/storefront/CheckoutForm.tsx` and `src/app/(storefront)/order-confirmation/[orderNumber]/page.tsx` to require both TID and receipt upload, show inline receipt verification errors, and display a clear notice that dispatch begins only after admin payment verification.
- Verified with `npm run typecheck`, `npm run lint`, and `npm test` (6 test files, 36 tests passing).

## Outcome

- ✅ Impact: Non-COD checkout strictly enforces valid 10–20 char TIDs and OCR-verified payment receipt screenshots on both upload and order creation, rejecting random non-receipt photos with 400 errors and blocking dispatch until admin verification.
- 🧪 Tests: `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (6 files, 36 tests).
- 📁 Files: `next.config.ts`, `package.json`, `src/schemas/checkout.schema.ts`, `src/services/storage/local-storage.service.ts`, `src/services/receipt-verification.service.ts`, `src/lib/receipt-upload-handler.ts`, `src/app/api/uploads/receipt/route.ts`, `src/app/api/upload/receipt/route.ts`, `src/services/order.service.ts`, `src/components/storefront/CheckoutForm.tsx`, `src/app/(storefront)/order-confirmation/[orderNumber]/page.tsx`, `tests/unit/checkout-schema.test.ts`, `tests/unit/receipt-verification.test.ts`, `tests/integration/order-service.test.ts`.
- 🔁 Next prompts: Update Playwright E2E non-COD checkout fixtures if running `npm run test:e2e`.
- 🧠 Reflection: Wiring the shared upload handler to both `/api/uploads/receipt` (existing storefront path) and `/api/upload/receipt` ensured consistency without breaking existing client callers, and SHA-256 caching avoided running Tesseract twice between upload and `OrderService.createOrder`.

## Evaluation notes (flywheel)

- Failure modes observed: Initial synthetic 5x7 blocky test PNG caused Tesseract LSTM misreads until anti-aliased 5x9 glyphs were used in tests.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (6 test files, 36 passed).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Run `npm run test:e2e` after updating E2E non-COD test fixtures to upload a sample receipt PNG.
