---
id: 0025
title: Activate Live AI Concierge
stage: green
date: 2026-12-13
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: main
user: MohammadTauqeer
command: none
labels: ["storefront", "ai-concierge", "gemini", "function-calling", "rate-limit", "api-chat"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - package.json
  - package-lock.json
  - .env.example
  - src/lib/rate-limit.ts
  - src/lib/ai-concierge.ts
  - src/services/ai-concierge.service.ts
  - src/app/api/chat/route.ts
  - src/components/storefront/AiChatWidget.tsx
  - tests/unit/ai-chat-widget.test.ts
  - tests/integration/ai-chat-route.test.ts
tests:
  - npm run typecheck
  - npm run lint
  - npm test
---

## Prompt

Activate the floating `Kiswah-Mobiles.PK AI Concierge` widget (`src/components/storefront/AiChatWidget.tsx`, `src/lib/ai-concierge.ts`, and a new `src/app/api/chat/route.ts` endpoint) into a live, tool-powered AI shopping and support assistant using `@google/genai` (with `GEMINI_API_KEY` from `process.env`, gracefully falling back to helpful offline store guidance if `GEMINI_API_KEY` is missing): 1) Create `POST /api/chat` accepting `{ messages }` (validated with Zod and rate-limited in-memory per IP) that configures Gemini (`gemini-2.5-flash`) with Kiswah-Mobiles.PK's system persona (helpful Pakistani tech concierge fluent in English and Roman Urdu, knowing Karachi flat Rs. 500 delivery, Rs. 0 pickup at Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi, and COD/Easypaisa/JazzCash/Bank Transfer rules) and function-calling tools to search live products/variants/PKR prices/stock from Prisma (`ProductService`) and look up order status by order number (`OrderService`); 2) Upgrade `src/components/storefront/AiChatWidget.tsx` from the coming-soon preview into a full interactive chat experience with multi-turn message history, clickable quick-prompt chips (`Best smartphones in stock`, `Fast GaN chargers under Rs. 6,000`, `Karachi delivery & pickup info`, `Track order KSW-...`), rich inline product cards linking to `/products/[slug]`, typing indicator, clear chat button, and live composer input; and 3) Add `GEMINI_API_KEY=""` to `.env.example` and unit/integration tests for `/api/chat` and concierge tools, then verify with `npm run typecheck`, `npm run lint`, and `npm test`.

## Response snapshot

Activated the floating `Kiswah-Mobiles.PK AI Concierge` into a live, tool-powered shopping and support assistant backed by `@google/genai` (`gemini-2.5-flash`), Prisma catalog/order tools, per-IP rate limiting, and graceful offline store fallback:
- Installed `@google/genai` (`^3.9.0`) and added `GEMINI_API_KEY=""` to `.env.example`.
- Added `src/lib/rate-limit.ts` providing `createInMemoryRateLimiter` (sliding-window per-IP bucket pruning) and `extractClientIp`.
- Updated `src/lib/ai-concierge.ts` with `AI_CONCIERGE_QUICK_PROMPTS` (`Best smartphones in stock`, `Fast GaN chargers under Rs. 6,000`, `Karachi delivery & pickup info`, `Track order KSW-...`), `chatMessageSchema`, `chatRequestSchema`, `ConciergeProductCard`, `ConciergeChatMessage`, and `ConciergeChatResponse`.
- Created `src/services/ai-concierge.service.ts` configuring `gemini-2.5-flash` with Kiswah-Mobiles.PK's English & Roman Urdu persona, `search_products` (using `ProductService.searchProducts` & `ProductService.getProductBySlug`), `track_order` (using `OrderService.getOrderConfirmation` / `OrderService.trackOrder` with PII stripped when unverified by phone), multi-turn function calling, and `runOfflineFallback` when `GEMINI_API_KEY` is missing or unavailable.
- Created `src/app/api/chat/route.ts` (`POST /api/chat`) with per-IP rate limiting (20 requests / 60s -> `429` + `Retry-After`), JSON & Zod validation (`400`), and service orchestration (`200`).
- Upgraded `src/components/storefront/AiChatWidget.tsx` into a full interactive chat drawer with multi-turn message history, clickable quick-prompt chips, rich inline product cards linking to `/products/[slug]`, animated typing indicator, clear chat button, inline error banner, and live composer input.
- Updated `tests/unit/ai-chat-widget.test.ts` and added `tests/integration/ai-chat-route.test.ts`, verifying everything with `npm run typecheck`, `npm run lint`, and `npm test` (9 test files, 49 tests passing).

## Outcome

- ✅ Impact: Shoppers can now chat in English or Roman Urdu with live Prisma product/PKR/stock search, inline `/products/[slug]` cards, and privacy-safe `KSW-` order tracking, even when `GEMINI_API_KEY` is omitted.
- 🧪 Tests: `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (9 test files, 49 passed).
- 📁 Files: `package.json`, `package-lock.json`, `.env.example`, `src/lib/rate-limit.ts`, `src/lib/ai-concierge.ts`, `src/services/ai-concierge.service.ts`, `src/app/api/chat/route.ts`, `src/components/storefront/AiChatWidget.tsx`, `tests/unit/ai-chat-widget.test.ts`, `tests/integration/ai-chat-route.test.ts`.
- 🔁 Next prompts: Add `GEMINI_API_KEY` in production `.env` / Vercel environment variables when ready to enable live Gemini 2.5 Flash reasoning alongside the built-in offline fallback.
- 🧠 Reflection: Stripping customer PII (`customerName`, `customerPhone`, `deliveryAddress`) when `track_order` is invoked by order number alone protects shopper privacy while still giving live order status, payment verification status, and item summaries.

## Evaluation notes (flywheel)

- Failure modes observed: Initial rate-limit integration test iteration expected `19` succeeding requests after `badRes` (`400`) and `okRes` (`200`), forgetting that `badRes` also consumed 1 of the 20 IP slots; adjusted loop to `18` remaining requests.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (9 files, 49 passed).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Run a manual/Playwright smoke check of the floating chat drawer on desktop and mobile PDP viewports.
