---
id: 0013
title: Add Prisma Neon Cold-Start Retry Wrapper
stage: green
date: 2026-12-12
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: none
labels: ["prisma", "neon", "retry", "cold-start", "env"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/prisma.ts
  - .env.example
tests:
  - npm run typecheck (PASS)
  - npm run lint (PASS)
---

## Prompt

Update `src/lib/prisma.ts` with a lightweight Prisma `$extends` query retry wrapper (retrying transient `P1001` / `PrismaClientInitializationError` connection errors up to 3 times with a short backoff) so Neon PostgreSQL cold-start wake-ups never cause a 500 error on the first request, and ensure `.env.example` documents `connect_timeout=30` on `DATABASE_URL`. Verify with `npm run typecheck` and `npm run lint`.

## Response snapshot

- Updated `src/lib/prisma.ts` to wrap the `PrismaClient` instance with `client.$extends({ name: "neon-cold-start-retry", query: { $allOperations } })`, retrying `Prisma.PrismaClientInitializationError` and `Prisma.PrismaClientKnownRequestError` (`code === "P1001"`) up to 3 times with exponential backoff (`250ms`, `500ms`, `1000ms`), while preserving `PrismaClient` / `Prisma.TransactionClient` type compatibility across services.
- Updated `.env.example` to include and document `connect_timeout=30` on `DATABASE_URL`.
- Verified with `npm run typecheck` (exit 0) and `npm run lint` (exit 0, no ESLint warnings or errors).

## Outcome

- ✅ Impact: Transient Neon PostgreSQL cold-start connection errors (`P1001` and `PrismaClientInitializationError`) are transparently retried across Prisma query operations before surfacing as 500 errors, and `.env.example` documents `connect_timeout=30`.
- 🧪 Tests: `npm run typecheck` (PASS), `npm run lint` (PASS).
- 📁 Files: `src/lib/prisma.ts`, `.env.example`.
- 🔁 Next prompts: Optional unit test or Neon cold-start smoke test against a paused branch.
- 🧠 Reflection: Casting the `$extends` query-only client back to `PrismaClient` preserved `Prisma.TransactionClient` compatibility across all existing `prisma.$transaction(async (tx) => ...)` call sites without touching unrelated service files.

## Evaluation notes (flywheel)

- Failure modes observed: Without casting the extended client back to `PrismaClient`, `Omit<DynamicClientExtensionThis<...>>` from `$transaction` failed `TS2345` against `Prisma.TransactionClient` parameters in 28 service/route call sites.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Add unit tests mocking `$allOperations` failures (`P1001`, `PrismaClientInitializationError`, non-transient `P2002`) if desired.
