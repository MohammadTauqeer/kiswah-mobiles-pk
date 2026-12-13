---
id: 0023
title: Require Customer Auth For Checkout And Orders
stage: green
date: 2026-12-12
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MohammadTauqeer
command: none
labels: ["auth", "checkout", "orders", "redirect", "security", "cart"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/auth-redirect.ts
  - src/app/(storefront)/checkout/page.tsx
  - src/lib/checkout-handler.ts
  - src/services/order.service.ts
  - src/components/storefront/CheckoutForm.tsx
  - src/components/storefront/CustomerAuthForm.tsx
  - src/app/(storefront)/account/page.tsx
  - src/app/(storefront)/login/page.tsx
  - src/app/(storefront)/register/page.tsx
  - src/app/(storefront)/account/login/page.tsx
  - src/app/(storefront)/account/register/page.tsx
  - tests/unit/auth-redirect.test.ts
  - tests/integration/order-service.test.ts
tests:
  - npm run typecheck
  - npm run lint
  - npm test
---

## Prompt

Require customer authentication before accessing `/checkout` or placing orders (`src/app/(storefront)/checkout/page.tsx`, `src/app/api/orders/route.ts`, `src/components/storefront/CustomerAuthForm.tsx`, and `src/app/(storefront)/account/page.tsx`) while keeping browsing and Add-to-Cart open for visitors: 1) In `src/app/(storefront)/checkout/page.tsx`, check `getCurrentUser()` on the server and if there is no authenticated session user, immediately redirect to `/account?redirect=/checkout`; 2) In `src/app/api/orders/route.ts`, reject unauthenticated `POST /api/orders` requests with HTTP `401` (`"Please sign in or create an account to place an order"`) and automatically attach the authenticated session `user.id` (and prefill/verify customer email) to every created order in `OrderService.createOrder`; and 3) In `CustomerAuthForm.tsx` and `/account/page.tsx`, read the `redirect` query parameter so after signing in or registering a new customer account, the user is automatically redirected back to `/checkout` with their cart intact and a clear banner explaining that login is required to complete checkout, then verify with `npm run typecheck`, `npm run lint`, and `npm test`.

## Response snapshot

Enforced customer authentication across `/checkout`, `POST /api/orders` (and `/api/checkout`), and `OrderService.createOrder` while keeping product browsing and `localStorage` cart actions open for visitors:
- Added `src/lib/auth-redirect.ts` with `sanitizeRedirectPath()` and `isCheckoutRedirectPath()` to prevent open redirects while supporting internal `?redirect=/checkout` flows.
- Updated `src/app/(storefront)/checkout/page.tsx` to check `getCurrentUser()` first on the server and immediately `redirect("/account?redirect=/checkout")` when unauthenticated.
- Updated `src/lib/checkout-handler.ts` (shared by `src/app/api/orders/route.ts` and `src/app/api/checkout/route.ts`) to reject unauthenticated requests with HTTP `401` (`"Please sign in or create an account to place an order."`) and pass `user.id` to `OrderService.createOrder`.
- Updated `OrderService.createOrder` in `src/services/order.service.ts` to require an active authenticated `userId` (`401 UNAUTHORIZED` if missing/inactive), automatically attach `userId`, prefill `customerEmail` from the authenticated user when omitted, and reject mismatched `customerEmail` submissions with `400 VALIDATION_ERROR`.
- Updated `src/components/storefront/CheckoutForm.tsx` to display the verified signed-in account email and redirect to `/account?redirect=/checkout` if the API returns `401`.
- Updated `src/components/storefront/CustomerAuthForm.tsx` and `src/app/(storefront)/account/page.tsx` (and added `React.Suspense` wrappers in `/login`, `/register`, `/account/login`, `/account/register`) to read `redirect`, display a clear banner explaining that login is required to complete checkout with cart items preserved, allow toggling Sign In / Create Account directly on `/account`, and redirect back to `/checkout` upon login/registration.
- Added unit and integration tests in `tests/unit/auth-redirect.test.ts` and `tests/integration/order-service.test.ts` verifying redirect sanitization, unauthenticated `401` rejection on `POST /api/orders`, and authenticated order attribution/email prefilling.
- Verified with `npm run typecheck`, `npm run lint`, and `npm test` (7 test files, 39 tests passing).

## Outcome

- ✅ Impact: Browsing and Add-to-Cart remain public for visitors, while `/checkout` and `POST /api/orders` strictly require an authenticated customer session and seamlessly round-trip users through `/account?redirect=/checkout` with their cart intact.
- 🧪 Tests: `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (7 files, 39 tests).
- 📁 Files: `src/lib/auth-redirect.ts`, `src/app/(storefront)/checkout/page.tsx`, `src/lib/checkout-handler.ts`, `src/services/order.service.ts`, `src/components/storefront/CheckoutForm.tsx`, `src/components/storefront/CustomerAuthForm.tsx`, `src/app/(storefront)/account/page.tsx`, `src/app/(storefront)/login/page.tsx`, `src/app/(storefront)/register/page.tsx`, `src/app/(storefront)/account/login/page.tsx`, `src/app/(storefront)/account/register/page.tsx`, `tests/unit/auth-redirect.test.ts`, `tests/integration/order-service.test.ts`.
- 🔁 Next prompts: Update Playwright E2E storefront checkout tests to sign in or register before accessing `/checkout` when running `npm run test:e2e`.
- 🧠 Reflection: Enforcing authentication in both `handleCheckoutPost` and `OrderService.createOrder` protects every order-creation entry point (`/api/orders`, `/api/checkout`, and direct service calls) while keeping cart persistence untouched in `localStorage`.

## Evaluation notes (flywheel)

- Failure modes observed: Unused type import caught by ESLint on initial check and fixed cleanly.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (7 test files, 39 passed).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Run `npm run test:e2e` after updating E2E checkout fixtures to authenticate first.
