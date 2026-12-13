---
id: 0019
title: Add Centered RTL Marquee Top Announcement Bar
stage: green
date: 2026-12-12
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: none
labels: ["navbar", "marquee", "announcement-bar", "css-animation", "accessibility"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/app/globals.css
  - src/components/storefront/Navbar.tsx
tests:
  - npm run typecheck
  - npm run lint
---

## Prompt

Update the top announcement bar in `src/components/storefront/Navbar.tsx` (and add the seamless CSS `@keyframes marquee-rtl` animation in `src/app/globals.css` with pause-on-hover and `prefers-reduced-motion` support) so that the announcement message `"Karachi Delivery (Flat Rs. 500)  Rs. 0 Pickup: Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi"` sits in a centered, overflow-hidden marquee track that continuously loops smoothly from right to left (duplicated seamlessly with subtle left/right edge fade masks and pauses on hover), while keeping the right-side quick links (`Track Order`, `FAQs`, `Shop Location`) completely intact, fixed on the right, and untouched in both Dark Mode and Light Mode, then verify with `npm run typecheck` and `npm run lint`.

## Response snapshot

Updated the top Karachi trust/announcement strip in `src/components/storefront/Navbar.tsx` and added seamless CSS marquee animation rules in `src/app/globals.css`:
- Added `@keyframes marquee-rtl`, `.marquee-track` (`24s linear infinite` with `translate3d(-50%, 0, 0)`), `.marquee-container:hover .marquee-track` / `:focus-within` pause-on-hover, and `@media (prefers-reduced-motion: reduce)` static fallback in `src/app/globals.css`.
- Centered the overflow-hidden marquee track in `src/components/storefront/Navbar.tsx` with `[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]` edge fades, two seamless announcement copies (with `aria-hidden` and `motion-reduce:hidden` on the duplicate), and balanced spacing keeping `Track Order`, `FAQs`, and `Shop Location` fixed on the right across both Light Mode and Dark Mode.
- Verified with `npm run typecheck` and `npm run lint` (0 errors, 0 warnings).

## Outcome

- ✅ Impact: Smooth centered RTL announcement marquee in both Light Mode and Dark Mode with accessible reduced-motion and hover-pause behavior while preserving right-aligned quick links.
- 🧪 Tests: `npm run typecheck` PASS, `npm run lint` PASS.
- 📁 Files: `src/app/globals.css`, `src/components/storefront/Navbar.tsx`.
- 🔁 Next prompts: None required.
- 🧠 Reflection: Using CSS `mask-image` for the left/right fade masks avoids theme-specific gradient color overlays and adapts cleanly to both Light Mode and Dark Mode.

## Evaluation notes (flywheel)

- Failure modes observed: None.
- Graders run and results (PASS/FAIL): `npm run typecheck` PASS, `npm run lint` PASS.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Add visual E2E snapshot check of the announcement bar in both themes.
