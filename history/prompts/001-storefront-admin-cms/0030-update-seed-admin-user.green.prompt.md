---
id: 0030
title: Update seedAdminUser in Prisma Seed
stage: green
date: 2026-12-15
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: main
user: MohammadTauqeer
command: none
labels: ["prisma-seed", "admin-auth", "rbac", "neon", "super-admin"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - prisma/seed.ts
tests:
  - npm run typecheck
  - npm run lint
  - npx prisma db seed
  - Neon DB admin verification query (verifyPassword + role + legacy cleanup)
---

## Prompt

Update `prisma/seed.ts` so `seedAdminUser` creates or updates the admin user from `.env` (`ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD`) with `passwordHash` (using `src/lib/auth.ts`) and `role: UserRole.SUPER_ADMIN`, remove any legacy `admin@kiswah-stores.pk` user if different from `ADMIN_SEED_EMAIL`, and run `npx prisma db seed` to sync Neon PostgreSQL.

## Response snapshot

Updated `prisma/seed.ts` and synced the admin user to Neon PostgreSQL:
- Replaced `seedDefaultAdmin` with `seedAdminUser`, importing `UserRole` from `@prisma/client` and `hashPassword` from `../src/lib/auth`.
- Upserts the admin user using `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` from `.env`, updating `passwordHash`, `role: UserRole.SUPER_ADMIN`, and `isActive: true` on both create and update.
- When the configured admin email differs from `admin@kiswah-stores.pk`, looks up any legacy `admin@kiswah-stores.pk` user, reassigns any `AuditLog` records to the active `SUPER_ADMIN` user, and deletes the legacy user in a transaction.
- Verified `npm run typecheck`, `npm run lint`, `npx prisma db seed` (seeded 6 categories, 8 brands, 6 FAQs, 216 products, 332 variants), and confirmed against Neon PostgreSQL that the configured admin record exists with `SUPER_ADMIN`, `isActive: true`, verified password hash, and no legacy `admin@kiswah-stores.pk` record.

## Outcome

- ✅ Impact: Admin user credentials and `SUPER_ADMIN` role stay in sync with `.env` across repeated `npx prisma db seed` runs, and any legacy `admin@kiswah-stores.pk` account is cleaned up safely.
- 🧪 Tests: `npm run typecheck` (PASS), `npm run lint` (PASS), `npx prisma db seed` (PASS), and live Neon DB admin verification (PASS).
- 📁 Files: `prisma/seed.ts`
- 🔁 Next prompts: none
- 🧠 Reflection: Updating `passwordHash` inside `upsert.update` and using `hashPassword` from `src/lib/auth.ts` keeps seed hashing aligned with runtime authentication while safely handling `AuditLog` foreign keys before deleting a legacy admin row.

## Evaluation notes (flywheel)

- Failure modes observed: Previously `seedDefaultAdmin` omitted `passwordHash` in `upsert.update`, duplicated `bcrypt.hash` inline, and left any legacy `admin@kiswah-stores.pk` user intact.
- Graders run and results (PASS/FAIL): `npm run typecheck` (PASS), `npm run lint` (PASS), `npx prisma db seed` (PASS), Neon DB verification query (PASS).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
