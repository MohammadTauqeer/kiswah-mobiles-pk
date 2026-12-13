<!--
Sync Impact Report
- Version change: 1.0.0 -> 2.0.0 (MAJOR: redefined Core Principles structure to the 6 user-ratified canonical principles and added explicit technology/UX invariants)
- Modified principles:
  - Consolidated & redefined Principles I-VII -> I-VI per stakeholder ratification:
    - I. Architecture & Code Quality (TypeScript strict mode, zero `any`, modular layers, Shadcn UI + Tailwind CSS, zero placeholders/TODOs/mocks in production)
    - II. State Resilience & Error Handling (accessible loading skeletons/spinners, empty states, error boundaries & toast notifications on all async flows)
    - III. Pakistani E-Commerce & Market Authenticity (PKR/Rs. pricing, local shipping & COD, genuine warranty/authenticity badges, PTA-approved/original indicators, mobile-first performance)
    - IV. Security & Data Integrity (RBAC on CMS admin routes/mutations, Zod server-side validation, parameterized DB queries, secure session handling, transactional integrity)
    - V. Performance & SEO (fast initial loads, optimized images, semantic HTML, dynamic product/category metadata, Core Web Vitals compliance)
    - VI. AI & Extensibility Readiness (clean, structured server-side data services for products, categories, orders, and FAQs enabling seamless AI Assistant integration)
- Added sections: None (retained Architectural, Technical & UX Standards; Development Workflow & Quality Gates; Governance)
- Removed sections: None (old Principle VII merged into Core Principles I, IV & Development Workflow)
- Templates checked for consistency:
  - .specify/templates/plan-template.md: ✅ Compatible (Constitution Check gates dynamically reference Principles I-VI)
  - .specify/templates/spec-template.md: ✅ Compatible
  - .specify/templates/tasks-template.md: ✅ Compatible
  - .specify/templates/phr-template.prompt.md: ✅ Compatible
- Follow-up TODOs: None
-->

# Kiswah-Stores.PK Constitution

## Core Principles

### I. Architecture & Code Quality

The platform MUST follow a strictly modular, component-driven architecture written in TypeScript with `strict` mode enabled and zero `any` types. Code MUST maintain clean separation of concerns across UI components, business logic/services, and database/API layers, adhering to Shadcn UI design patterns and Tailwind CSS utility-first styling. Production paths MUST contain zero placeholder code, zero `TODO` comments, and zero mock or dummy data/logic.

**Rationale**: Strict static typing, clean layering, and zero-mock discipline prevent runtime defects, eliminate UI-to-DB coupling, and keep both the storefront and integrated Admin CMS maintainable as catalog complexity grows.

### II. State Resilience & Error Handling

Every asynchronous operation—including catalog data fetching, cart mutations, checkout submission, Admin CMS CRUD operations, and image uploads—MUST explicitly handle and render accessible loading states (skeletons or spinners with proper ARIA attributes), meaningful empty states, and user-friendly error boundaries or toast notifications. Silent failures, unhandled promise rejections, or frozen UI controls during in-flight requests MUST NOT occur.

**Rationale**: Shoppers on variable mobile networks and admins managing live inventory require clear, immediate feedback for every interaction to maintain confidence and prevent duplicate submissions.

### III. Pakistani E-Commerce & Market Authenticity

All product pricing and totals MUST be displayed in Pakistani Rupees (`PKR` / `Rs.`), supporting local shipping workflows and Cash on Delivery (COD) alongside extensible payment methods. Product listings MUST expose authentic trust signals managed in the Admin CMS—including genuine warranty badges, authenticity guarantees, and PTA-approved or original accessory indicators—while delivering mobile-first responsive performance tuned for Pakistani 3G/4G network speeds.

**Rationale**: Transparent PKR checkout, COD support, and explicit PTA/authenticity verification directly address the primary trust and usability barriers for Pakistani electronics and mobile accessory buyers.

### IV. Security & Data Integrity

Strict Role-Based Access Control (RBAC) MUST protect all Admin CMS routes, pages, and mutation endpoints on the server. Every API/server-action boundary MUST validate inputs server-side using Zod schemas, execute strictly parameterized database queries to prevent SQL injection, enforce secure session handling, and compute all pricing, discounts, shipping, and inventory deductions inside atomic server-side transactions (never trusting client-supplied totals).

**Rationale**: An integrated Admin CMS and live order pipeline hold sensitive PII, inventory state, and pricing authority; defense-in-depth at every boundary is non-negotiable.

### V. Performance & SEO

Public storefront pages MUST deliver fast initial page loads (targeting Core Web Vitals: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1), serve properly sized and optimized product images, use semantic HTML landmarks, and generate dynamic metadata (titles, descriptions, canonical URLs, OpenGraph, and structured product data) for every product and category route.

**Rationale**: Organic search discovery and fast mobile rendering are critical acquisition and conversion drivers in competitive consumer electronics retail.

### VI. AI & Extensibility Readiness

Core domain operations for products, categories, orders, and FAQs MUST be exposed through clean, structured, reusable server-side data services decoupled from UI rendering. These service interfaces MUST return deterministic, well-typed payloads so an AI Customer Support & Shopping Assistant Chatbot can be integrated in future iterations without refactoring core business logic.

**Rationale**: Isolating structured domain services early makes future AI-assisted product discovery, order lookup, and FAQ support a clean adapter layer rather than a costly rewrite.

## Architectural, Technical & UX Standards

### Storefront & Admin CMS UX Parity

- **Component System**: Both Storefront and Admin CMS interfaces MUST share consistent Shadcn UI + Tailwind CSS tokens, accessible keyboard navigation, and WCAG 2.1 AA color contrast.
- **Admin CMS Capabilities**: The integrated Admin CMS MUST manage Products & Variants (SKU, warranty, PTA/authenticity indicators, ordered images), Categories/Brands, Stock Levels, Orders & COD Fulfillment Status, Promotions, and FAQs—recording audit metadata for sensitive price, stock, and order-status mutations.
- **Checkout & Order Lifecycle**: Order placement MUST be idempotent to prevent duplicate COD/online orders on network retries, and order statuses (`Pending` → `Confirmed` → `Packed` → `Shipped` → `Delivered` / `Cancelled` / `Returned`) MUST follow a validated state machine.

### Engineering & Database Invariants

- **Validation & Error Taxonomy**: Shared Zod schemas SHOULD drive both client form feedback and authoritative server validation. APIs MUST return structured, safe error responses (`400`/`422` validation, `401`/`403` auth/RBAC, `404` missing, `409` stock/state conflict) without leaking internal stack traces.
- **Schema & Secrets Hygiene**: Database schema changes MUST use versioned migrations; secrets, database URLs, and API keys MUST live exclusively in environment configuration (`.env`) and never in client bundles or source control.

## Development Workflow & Quality Gates

- **Spec-Driven Delivery**: All features MUST progress through `/sp.specify` → `/sp.plan` → `/sp.tasks` → `/sp.implement`, with `plan.md` passing a Constitution Check against Core Principles I–VI before Phase 0 research and after Phase 1 design.
- **Verification Discipline**: Critical commerce invariants (checkout totals, stock locking, order state transitions, Zod validation, and Admin CMS RBAC enforcement) MUST be verified with automated tests alongside TypeScript strict (`tsc --noEmit`) and lint checks prior to completion.
- **Traceability**: Every prompt exchange MUST be logged as a Prompt History Record (PHR) in `history/prompts/`, and significant cross-cutting technical choices MUST be surfaced for an Architecture Decision Record (`/sp.adr`) upon user consent.

## Governance

- **Supremacy**: This Constitution supersedes all conflicting patterns or ad-hoc conventions across Kiswah-Stores.PK. Any justified exception MUST be documented in the feature `plan.md` Complexity Tracking table.
- **Amendment Procedure**: Amendments require updating `.specify/memory/constitution.md`, verifying template alignment across `.specify/templates/`, prepending a Sync Impact Report, and applying semantic versioning:
  - **MAJOR**: Removal, relaxation, or backward-incompatible redefinition of Core Principles or Governance rules.
  - **MINOR**: New principles, sections, or materially expanded requirements.
  - **PATCH**: Clarifications, wording improvements, or non-semantic edits.
- **Compliance Audits**: Every spec, plan, task list, and implementation diff MUST verify compliance with Core Principles I–VI before acceptance.

**Version**: 2.0.0 | **Ratified**: 2026-12-11 | **Last Amended**: 2026-12-11
