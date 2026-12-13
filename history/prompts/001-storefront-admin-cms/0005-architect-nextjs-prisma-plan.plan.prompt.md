---
id: "0005"
title: "Architect Next.js Prisma Plan for Kiswah-Stores"
stage: plan
date: 2026-12-11
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: /sp.plan
labels: ["plan", "nextjs15", "prisma", "postgresql", "tailwind-v4", "shadcn-ui", "rbac", "karachi-delivery"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-storefront-admin-cms/plan.md
  - specs/001-storefront-admin-cms/research.md
  - specs/001-storefront-admin-cms/data-model.md
  - specs/001-storefront-admin-cms/contracts/storefront-api.md
  - specs/001-storefront-admin-cms/contracts/admin-cms-api.md
  - specs/001-storefront-admin-cms/quickstart.md
tests:
  - none
---

## Prompt

/sp.plan Architect the complete technical implementation plan for "Kiswah-Stores.PK" based on `specs/001-storefront-admin-cms/spec.md` and `.specify/memory/constitution.md`. Tech Stack & Architecture: 1. **Framework & Frontend:** Next.js 15 (App Router) with React 19, TypeScript (strict mode, zero `any`), Tailwind CSS v4 (custom theme tokens for Deep Black `#09090B`, Royal Purple `#6D28D9`, and Emerald Green `#10B981` with Emerald hover states), and Shadcn UI + Lucide Icons. 2. **Backend, Database & ORM:** Next.js Server Actions + Route Handlers with Zod validation, PostgreSQL database with Prisma ORM (parameterized queries, atomic `$transaction` for order placement and stock deduction/restoration). 3. **Authentication & RBAC:** Auth.js (NextAuth v5) or JWT HTTP-only cookie session auth with bcrypt password hashing and server-side RBAC middleware protecting `/admin` routes and CMS mutations (roles: `SUPER_ADMIN`, `CATALOG_MANAGER`, `ORDER_MANAGER`) plus immutable `AuditLog` entries. 4. **Media & Payment Receipt Uploads:** Local storage adapter (`public/uploads/products` and `public/uploads/receipts`) behind a clean storage service interface (validating MIME type & file size, easily swappable to S3/Cloudinary later) for Admin product images and Checkout payment screenshots (Bank Transfer/Raast/Easypaisa/JazzCash). 5. **Karachi Delivery & Shop Pickup Engine:** Configurable `StoreSettings` model defaulting to PKR 500 flat Karachi delivery fee, curated Karachi delivery zones prioritized around Korangi Crossing & Bhittai Colony, and PKR 0 Store Pickup at "Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi". 6. **Idempotent 200+ Product Seeder:** Modular `prisma/seed.ts` script generating 200+ realistic electronics & mobile accessories across all categories and brands, plus default admin credentials and store FAQs.

## Response snapshot

Completed Phase 0 and Phase 1 architectural planning for `001-storefront-admin-cms`, generating `plan.md`, `research.md`, `data-model.md`, `contracts/storefront-api.md`, `contracts/admin-cms-api.md`, and `quickstart.md`. Established Next.js 15 App Router + React 19 + strict TypeScript + Tailwind CSS v4 (`#09090B` / `#6D28D9` / `#10B981`) + Shadcn UI architecture, PostgreSQL/Prisma schema with 15+ models and conditional atomic stock-locking `$transaction`, `jose` HTTP-only JWT + `bcryptjs` RBAC (`SUPER_ADMIN`, `CATALOG_MANAGER`, `ORDER_MANAGER`) with immutable `AuditLog`, `IStorageService` local disk upload adapter, Karachi-only delivery (`PKR 500`) + Store Pickup (`PKR 0` at Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi), 5 local payment methods with receipt verification, decoupled AI-ready services, and a modular 200+ product idempotent seeder.

## Outcome

- ✅ Impact: Full technical blueprint, relational schema, API/service contracts, and Constitution Check verification ready for `/sp.tasks`.
- 🧪 Tests: none (planning/design phase; Vitest & Playwright test layers defined in `plan.md` and `quickstart.md`).
- 📁 Files: specs/001-storefront-admin-cms/plan.md, specs/001-storefront-admin-cms/research.md, specs/001-storefront-admin-cms/data-model.md, specs/001-storefront-admin-cms/contracts/storefront-api.md, specs/001-storefront-admin-cms/contracts/admin-cms-api.md, specs/001-storefront-admin-cms/quickstart.md
- 🔁 Next prompts: Run `/sp.tasks` to break the implementation plan into dependency-ordered, user-story-aligned tasks, or `/sp.adr` to document key architectural decisions.
- 🧠 Reflection: Choosing `jose` HTTP-only JWT + DB role verification and PostgreSQL conditional row-level stock updates (`updateMany` with `stock >= qty`) avoids beta auth churn and external Redis complexity while satisfying all Constitution I–VI gates.

## Evaluation notes (flywheel)

- Failure modes observed: none (`setup-plan.ps1` and `update-agent-context.ps1 -AgentType gemini` both exited 0).
- Graders run and results (PASS/FAIL): PASS (all Constitution Check I–VI gates verified pre-research and post-design, zero `NEEDS CLARIFICATION` items, complete schema & contracts).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Run `/sp.tasks` to generate `specs/001-storefront-admin-cms/tasks.md` organized by phase and User Stories US1–US6.
