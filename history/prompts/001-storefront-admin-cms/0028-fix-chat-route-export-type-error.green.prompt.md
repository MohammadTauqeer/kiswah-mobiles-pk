---
id: 0028
title: Fix Chat Route Export Type Error
stage: green
date: 2026-12-13
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: main
user: MohammadTauqeer
command: none
labels: ["nextjs-15", "route-exports", "ai-concierge", "build-fix", "typecheck"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/services/ai-concierge.service.ts
  - src/app/api/chat/route.ts
  - tests/integration/ai-chat-route.test.ts
tests:
  - npm run typecheck
  - npm run lint
  - npm test
  - npm run build
---

## Prompt

Fix the Next.js 15 route export type error in `src/app/api/chat/route.ts` (`Type error: Route "src/app/api/chat/route.ts" does not match the required types of a Next.js Route`): inspect `src/app/api/chat/route.ts` and move any non-HTTP-method named exports (such as helper functions, rate limiters, or schemas) into `src/lib/ai-concierge.ts` or `src/services/ai-concierge.service.ts` (updating any test imports in `tests/` accordingly) so `src/app/api/chat/route.ts` exports ONLY valid Next.js App Router route handlers/configs (`POST`, `runtime`, `dynamic`, etc.), then verify with `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.

## Response snapshot

Resolved the Next.js 15 App Router route export validation error in `src/app/api/chat/route.ts`:
- Moved `CHAT_RATE_LIMIT_WINDOW_MS`, `CHAT_RATE_LIMIT_MAX_REQUESTS`, and the exported `chatIpRateLimiter` instance from `src/app/api/chat/route.ts` into `src/services/ai-concierge.service.ts`.
- Updated `src/app/api/chat/route.ts` to import `chatIpRateLimiter` from `@/services/ai-concierge.service` so `POST` is the sole export from the route file.
- Updated `tests/integration/ai-chat-route.test.ts` to import `chatIpRateLimiter` from `@/services/ai-concierge.service`.
- Audited all `src/app/**/route.ts` files to confirm no other route modules export non-Next.js symbols.
- Verified with `npm run typecheck`, `npm run lint`, `npm test` (9 test files, 49 passed), and `npm run build` (Next.js 15.5.29 production build succeeded).

## Outcome

- ✅ Impact: `src/app/api/chat/route.ts` now complies with Next.js 15 App Router route export constraints and `npm run build` succeeds cleanly.
- 🧪 Tests: `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (9 files, 49 tests), `npm run build` PASS.
- 📁 Files: `src/services/ai-concierge.service.ts`, `src/app/api/chat/route.ts`, `tests/integration/ai-chat-route.test.ts`.
- 🔁 Next prompts: Ready for deployment or E2E verification.
- 🧠 Reflection: Placing server-only rate-limiter state in `ai-concierge.service.ts` rather than `lib/ai-concierge.ts` keeps client-imported schemas/constants isolated from server state.

## Evaluation notes (flywheel)

- Failure modes observed: Next.js 15 `next build` rejects non-HTTP-method named exports (`chatIpRateLimiter`) in `route.ts` files even when `tsc --noEmit` passes.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (9 files, 49 tests), `npm run build` PASS.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Keep `npm run build` in CI checks alongside `typecheck` to catch App Router export violations early.
