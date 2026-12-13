---
id: 0024
title: Add Floating AI Chat Widget
stage: green
date: 2026-12-12
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MohammadTauqeer
command: none
labels: ["storefront", "ai-widget", "accessibility", "ui", "theme", "glassmorphism"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/ai-concierge.ts
  - src/components/storefront/AiChatWidget.tsx
  - src/app/(storefront)/layout.tsx
  - tests/unit/ai-chat-widget.test.ts
tests:
  - npm run typecheck
  - npm run lint
  - npm test
---

## Prompt

Add a sleek, accessible floating AI Shopping & Support Assistant widget (`src/components/storefront/AiChatWidget.tsx`) mounted globally in `src/app/(storefront)/layout.tsx` (positioned cleanly at bottom-right `bottom-5 right-5 z-40` above the mobile sticky PDP bar so nothing overlaps): 1) Render a polished Royal Purple (`#6D28D9`) to Emerald Green (`#10B981`) gradient floating launcher button with a custom AI sparkle/headset icon, subtle pulse ring, and tooltip (`Kiswah AI Assistant`); 2) Clicking the launcher opens a compact, theme-aware (Dark `#09090B` & Light `#FFFFFF`) glassmorphic chat drawer displaying the `Kiswah-Mobiles.PK AI Concierge` header, an `AI Assistant  Live Search Coming Soon` badge, a welcoming greeting message, 3 instant quick-action info chips (`Karachi Delivery & Pickup`, `Payment Methods`, `Track My Order` linking directly to `/track-order`, `/faqs`, and `/contact`), and a clean disabled/preview message composer bar noting that live AI product & order chat is launching next; and 3) Ensure full keyboard accessibility (`Escape` to close), zero layout shift, and zero external API key dependencies so production Vercel builds succeed cleanly, then verify with `npm run typecheck`, `npm run lint`, and `npm test`.

## Response snapshot

Added the global floating AI Shopping & Support Assistant widget to the storefront with dual-theme glassmorphism, keyboard accessibility, and zero external API dependencies:
- Created `src/lib/ai-concierge.ts` defining `AI_CONCIERGE_QUICK_ACTIONS` (`Karachi Delivery & Pickup` -> `/contact`, `Payment Methods` -> `/faqs`, `Track My Order` -> `/track-order`) and `isProductDetailPath()`.
- Created `src/components/storefront/AiChatWidget.tsx` with:
  - Fixed bottom-right `z-40` positioning (`bottom-5 right-5` globally, lifting to `bottom-20 md:bottom-5` on `/products/[slug]` PDPs so it clears `StickyMobilePdpBar` at `z-30` on mobile with zero overlap and zero layout shift).
  - Royal Purple (`#6D28D9`) to Emerald Green (`#10B981`) gradient floating launcher button featuring a custom `AiSparkleHeadsetIcon` SVG, a `motion-safe:animate-ping` pulse ring, and a hover/focus-within `Kiswah AI Assistant` tooltip.
  - Theme-aware glassmorphic drawer (`bg-[#FFFFFF]/90` light and `dark:bg-[#09090B]/90` with `backdrop-blur-xl`) displaying the `Kiswah-Mobiles.PK AI Concierge` header, `AI Assistant • Live Search Coming Soon` badge, welcoming Karachi greeting message, 3 quick-action info chips linking directly to `/contact`, `/faqs`, and `/track-order`, and a disabled preview composer bar noting that live AI product & order chat is launching next.
  - Full keyboard accessibility (`Escape` closes and restores focus to the launcher button, initial open focuses the close button, outside click closes cleanly).
- Mounted `<AiChatWidget />` globally in `src/app/(storefront)/layout.tsx`.
- Added unit tests in `tests/unit/ai-chat-widget.test.ts` and verified with `npm run typecheck`, `npm run lint`, and `npm test` (8 test files, 42 tests passing).

## Outcome

- ✅ Impact: Storefront shoppers now have an accessible, zero-CLS, dual-theme AI concierge widget with instant links to delivery/pickup, payment FAQs, and order tracking, ready for future live AI integration without any build-time API keys.
- 🧪 Tests: `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (8 files, 42 tests).
- 📁 Files: `src/lib/ai-concierge.ts`, `src/components/storefront/AiChatWidget.tsx`, `src/app/(storefront)/layout.tsx`, `tests/unit/ai-chat-widget.test.ts`.
- 🔁 Next prompts: Connect the composer to a streaming AI search/order endpoint when ready to enable live concierge chat.
- 🧠 Reflection: Extracting `AI_CONCIERGE_QUICK_ACTIONS` and `isProductDetailPath` into `src/lib/ai-concierge.ts` kept the component cleanly unit-testable under the project's Node-environment Vitest config (`jsx: preserve`).

## Evaluation notes (flywheel)

- Failure modes observed: Vitest failed to parse `.tsx` JSX syntax directly when `tsconfig.json` uses `"jsx": "preserve"`; resolved by isolating pure TS helpers/config in `src/lib/ai-concierge.ts`.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS, `npm test` PASS (8 test files, 42 passed).
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Run a mobile viewport Playwright check on `/products/[slug]` to visually inspect clearance above `StickyMobilePdpBar`.
