---
id: 0014
title: Hide Public Admin Links on Storefront
stage: green
date: 2026-12-12
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: none
labels: ["storefront", "navbar", "footer", "rbac", "admin-link"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/app/(storefront)/layout.tsx
  - src/components/storefront/Navbar.tsx
  - src/components/storefront/Footer.tsx
tests:
  - npm run typecheck (PASS)
  - npm run lint (PASS)
---

## Prompt

Remove the public "Admin" link/button from the storefront `Navbar.tsx` (desktop and mobile menus) and `Footer.tsx` so regular visitors and customers never see an Admin link on the storefront. Instead, only render a subtle "Admin CMS" link in the user account menu when the currently authenticated session user has an admin role (`SUPER_ADMIN`, `CATALOG_MANAGER`, or `ORDER_MANAGER`), while keeping `/admin/login` accessible via direct URL. Verify with `npm run typecheck` and `npm run lint`.

## Response snapshot

- Updated `src/app/(storefront)/layout.tsx` to resolve `getCurrentUser()` alongside `CategoryService.listActiveCategories()` and pass a minimal `user` summary (`name`, `email`, `role`) to `<Navbar />` (or `null` when unauthenticated).
- Updated `src/components/storefront/Navbar.tsx` to remove the public desktop "Admin" button and mobile "Admin CMS Portal" link, and added a user account dropdown menu for authenticated users that conditionally renders a subtle "Admin CMS" link (`/admin`)—and corresponding mobile menu link—only when `isAdminRole(user.role)` is true (`SUPER_ADMIN`, `CATALOG_MANAGER`, `ORDER_MANAGER`).
- Updated `src/components/storefront/Footer.tsx` to remove the public "Admin CMS Portal" link under Customer Care.
- Verified `/admin/login` remains directly accessible via `src/middleware.ts` and `src/app/admin/login/page.tsx`, and verified `npm run typecheck` and `npm run lint` both pass cleanly.

## Outcome

- ✅ Impact: Guests and `CUSTOMER` accounts never see any Admin link on the storefront desktop/mobile navigation or footer, while authenticated admin staff see a subtle "Admin CMS" link in their account menu and `/admin/login` stays reachable via direct URL.
- 🧪 Tests: `npm run typecheck` (PASS), `npm run lint` (PASS).
- 📁 Files: `src/app/(storefront)/layout.tsx`, `src/components/storefront/Navbar.tsx`, `src/components/storefront/Footer.tsx`.
- 🔁 Next prompts: Optional E2E check for guest vs customer vs admin navbar visibility.
- 🧠 Reflection: Resolving `getCurrentUser()` server-side in `StorefrontLayout` avoids extra client fetches and ensures admin links are never emitted in SSR HTML for guests or customers.

## Evaluation notes (flywheel)

- Failure modes observed: None.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Add a Playwright assertion verifying `/admin` links are absent for unauthenticated visitors and customers.
