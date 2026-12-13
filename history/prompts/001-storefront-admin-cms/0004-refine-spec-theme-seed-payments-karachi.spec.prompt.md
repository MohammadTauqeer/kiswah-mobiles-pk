---
id: "0004"
title: "Refine Spec Theme, 200+ Seed, Payments, Karachi Delivery"
stage: spec
date: 2026-12-11
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: /sp.specify
labels: ["spec", "theme", "seed-catalog", "easypaisa", "jazzcash", "raast", "karachi-delivery", "store-pickup"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/001-storefront-admin-cms/spec.md
tests:
  - none
---

## Prompt

1. **Visual Identity & Color Theme:**
   - Modern sleek tech storefront combining **Deep Black**, **Royal Purple**, and **Emerald Green** accents, with interactive **Emerald Green hover states** across buttons, product cards, navigation links, and CTAs.
2. **Initial Catalog Scope (200+ Seeded Products):**
   - The store must launch pre-populated with **200+ realistic electronics and mobile accessories items** across Smartphones, Earbuds & Audio, Fast Chargers & Cables, Power Banks, Smartwatches, Cases & Protectors, and popular tech brands (Apple, Samsung, Anker, Baseus, Xiaomi, Joyroom, Audionic, etc.).
   - Every pre-populated item must be fully editable, replaceable, or deletable from the Admin CMS so the store owner can replace them with real inventory over time.

3. **Payment Methods (All Local Options):**
   - Support **Cash on Delivery (COD)** as well as **Bank Transfer, Raast, Easypaisa, and JazzCash** with a Transaction ID input and payment receipt/screenshot upload option during checkout (verified by Admin in the CMS).
4. **Strict Karachi-Only Local Delivery & Shop Pickup:**
   - **No free delivery** and **no nationwide shipping**.
   - Delivery is **strictly available only within Karachi (specifically nearest areas around Korangi Crossing / Bhittai Colony and supported Karachi zones)** with a fixed flat delivery fee of **PKR 500** (configurable in Admin Store Settings).
- Checkout must validate that the customer's city/area is within Karachi's supported delivery zones; out-of-city addresses must be clearly blocked with a polite notice.
- Include a **Store Pickup** option (PKR 0 fee) displaying the physical shop address: **"Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi"**, and also show this shop address prominently in the website Footer and Contact/Track Order sections.

## Response snapshot

Refined `specs/001-storefront-admin-cms/spec.md` to enforce all four stakeholder mandates: Deep Black / Royal Purple / Emerald Green visual identity with interactive Emerald Green hover states; 200+ seeded editable/replaceable/deletable catalog items; all five payment methods (COD, Bank Transfer, Raast, Easypaisa, JazzCash) with Transaction ID + payment receipt upload verified in `/admin`; and strict Karachi-only delivery (PKR 500 flat fee, Korangi Crossing / Bhittai Colony & supported Karachi zones, polite blocking for out-of-city addresses, zero free delivery, zero nationwide shipping) plus PKR 0 Store Pickup at Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi displayed across Checkout, Footer, and Contact/Track Order pages.

## Outcome

- ✅ Impact: Removed conflicting nationwide/free-shipping assumptions and locked exact visual, 200+ catalog seed, local payment, and Karachi-only delivery/pickup invariants into `spec.md`.
- 🧪 Tests: none (re-verified against `checklists/requirements.md` — all 16 items pass with zero unresolved markers or framework leakage).
- 📁 Files: specs/001-storefront-admin-cms/spec.md
- 🔁 Next prompts: Run `/sp.plan` to design the full-stack technical architecture, database schema, receipt upload storage, 200+ product seed strategy, and Karachi zone validation contracts.
- 🧠 Reflection: Removing earlier "nationwide" and "free shipping threshold" assumptions from every User Story, FR, Entity, Assumption, and Success Criterion ensures zero contradiction when `/sp.plan` and `/sp.tasks` derive implementation specs.

## Evaluation notes (flywheel)

- Failure modes observed: none.
- Graders run and results (PASS/FAIL): PASS (zero stale nationwide/free-shipping references remain in `spec.md`, all 4 stakeholder requirement groups incorporated verbatim in scope, `checklists/requirements.md` remains 16/16 valid).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Run `/sp.plan` to architect the implementation for `001-storefront-admin-cms`.
