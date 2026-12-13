---
id: "0006"
title: "Generate Dependency-Ordered Implementation Tasks"
stage: tasks
date: 2026-12-11
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: /sp.tasks
labels: ["tasks", "nextjs15", "prisma", "tailwind-v4", "shadcn-ui", "karachi-delivery", "admin-cms"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-storefront-admin-cms/tasks.md
tests:
  - none
---

## Prompt

/sp.tasks Generate a comprehensive, dependency-ordered task breakdown in `specs/001-storefront-admin-cms/tasks.md` based on `specs/001-storefront-admin-cms/plan.md`, `data-model.md`, and `contracts/`. Organize tasks cleanly into incremental phases: Phase 1 (Next.js 15 + Tailwind v4 Deep Black/Royal Purple/Emerald theme + Shadcn UI setup), Phase 2 (Prisma PostgreSQL schema, migrations, RBAC auth, local storage service, and 200+ product + admin/FAQ idempotent seeder), Phase 3 (Customer Storefront: Home Page, Catalog Filters, Product Detail Page, Cart Drawer), Phase 4 (Karachi-only PKR 500 Delivery / Korangi Shop Pickup Checkout, Payment Receipt Upload, Order Tracking & FAQs), Phase 5 (Role-Protected `/admin` CMS: Dashboard Analytics, Full Product/Variant/Image CRUD, Category/Brand/Banner CMS, Order Fulfillment & Printable Slips, Store Settings & Coupons), and Phase 6 (Build, Typecheck, and End-to-End Smoke Verification). Ensure every task specifies exact file paths and zero placeholder code.

## Response snapshot

Generated `specs/001-storefront-admin-cms/tasks.md` containing 54 dependency-ordered tasks (`T001`–`T054`) organized across Phases 1–6 matching the requested architecture rollout and mapped to User Stories `US1`–`US6` with exact file paths, parallel `[P]` markers, independent test checkpoints, and zero-placeholder / strict-TypeScript enforcement.

## Outcome

- ✅ Impact: Complete, immediately executable implementation task list covering Next.js 15 + Tailwind v4 setup, Prisma schema + 200+ product seeder, Storefront discovery/PDP/cart, Karachi PKR 500 / Shop Pickup checkout + 5 local payments, `/admin` CMS CRUD/orders/slips/settings, and Vitest/Playwright/build verification.
- 🧪 Tests: none (task breakdown generated; Vitest & Playwright tasks `T050`–`T054` scheduled in Phase 6).
- 📁 Files: specs/001-storefront-admin-cms/tasks.md
- 🔁 Next prompts: Run `/sp.analyze` to verify cross-artifact consistency across spec, plan, and tasks, or `/sp.implement` to begin Phase 1 execution.
- 🧠 Reflection: Structuring Phases 1–6 cleanly with `[US#]` labels in Phases 3–5 and strict file-path granularity ensures `/sp.implement` executes deterministically without overlapping edits.

## Evaluation notes (flywheel)

- Failure modes observed: none (`check-prerequisites.ps1 -Json` succeeded cleanly).
- Graders run and results (PASS/FAIL): PASS (all 54 tasks follow `- [ ] T### [P?] [Story?] Description with file path` format, cover 100% of `plan.md`, `data-model.md`, and `contracts/`).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Run `/sp.implement` starting from Phase 1 (`T001`–`T008`).
