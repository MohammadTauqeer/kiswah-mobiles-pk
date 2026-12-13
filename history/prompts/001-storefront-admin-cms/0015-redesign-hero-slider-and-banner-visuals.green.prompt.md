---
id: 0015
title: Redesign Hero Slider and Banner Visuals
stage: green
date: 2026-12-12
surface: agent
model: Gemini 4 Hydrogen (High)
feature: 001-storefront-admin-cms
branch: 001-storefront-admin-cms
user: MOHAMMAD TAUQEER
command: none
labels: ["storefront", "hero", "svg", "dark-mode", "ui"]
links:
  spec: specs/001-storefront-admin-cms/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - public/seed-images/banner-flagship-tech.svg
  - public/seed-images/banner-power-accessories.svg
  - public/seed-images/banner-korangi-pickup.svg
  - src/components/storefront/HeroSlider.tsx
  - src/app/globals.css
tests:
  - python xml.etree.ElementTree validation on public/seed-images/banner-*.svg (3/3 PASS)
  - npm run typecheck (PASS)
  - npm run lint (PASS)
  - Playwright Chrome check on / at 1280x800 and 375x812 (tabCount=3, desktopOverflow=false, mobileOverflow=false, all hero banner SVGs loaded)
---

## Prompt

Redesign `src/components/storefront/HeroSlider.tsx` and upgrade the 3 hero banner visuals so the homepage Hero Section looks like a modern 2026 flagship electronics store (inspired by Apple / Anker / Nothing dark-mode product launches) instead of a flat card:

1. Upgrade the 3 hero banner graphics in `public/seed-images/` (`banner-flagship-tech.svg`, `banner-power-accessories.svg`, `banner-korangi-pickup.svg`) into detailed, high-contrast studio hardware illustrations (depicting sleek flagship smartphones, glowing GaN fast-charging adapters with braided USB-C cables, metallic 20,000mAh LED power banks, and ANC wireless earbuds with metallic gradients, specular highlights, and zero generic text boxes).
2. Redesign `src/components/storefront/HeroSlider.tsx` with:
   - An edge-to-edge full-bleed dark `#09090B` hero stage featuring subtle ambient Royal Purple (`#6D28D9`) and Emerald Green (`#10B981`) radial spotlights, a faint cyber-grid backdrop, and smooth slide transitions with auto-play pause on hover.
- Left column: sleek live status pill, bold multi-line display typography with subtle gradient highlight, concise value proposition, primary Royal Purple CTA with Emerald Green (`#10B981`) hover glow + secondary glass CTA, and quick-trust micro-metrics (`216+ Genuine SKUs`, `Flat Rs. 500 Karachi`, `Free Korangi Pickup`).
   - Right column: large floating borderless hardware visual with subtle hover tilt/float animation and 2 floating glassmorphism spec badges (e.g., `PTA Approved  Official Warranty` and `Same-Day Karachi Dispatch`).
- Bottom navigatioVerify with `npm run typecheck` and `npm run lint`.

## Response snapshot

- Upgraded `public/seed-images/banner-flagship-tech.svg`, `public/seed-images/banner-power-accessories.svg`, and `public/seed-images/banner-korangi-pickup.svg` (`1200x750`) into borderless, transparent-edge studio hardware illustrations featuring brushed-titanium flagship smartphones with sapphire triple-camera lenses, open-case ANC wireless earbuds with metallic stems, a CNC-ribbed 140W GaN fast charger connected via braided USB-C cable to a metallic 20,000mAh OLED power bank, and a sealed flagship retail box with tamper-evident security ribbon—with metallic gradients, specular highlights, and zero generic text boxes.
- Redesigned `src/components/storefront/HeroSlider.tsx` into an edge-to-edge full-bleed `#09090B` hero stage with ambient `#6D28D9` Royal Purple and `#10B981` Emerald Green radial spotlights, a radially masked cyber-grid backdrop, smooth crossfade transitions, hover/focus auto-play pause, and keyboard ArrowLeft/ArrowRight navigation.
- Built the left column with a live pulsing status pill and slide counter, gradient multi-line display typography, concise subtitle, Royal Purple primary CTA with Emerald hover glow, secondary glass CTA (`Explore Catalog`), and quick-trust micro-metrics (`216+ Genuine SKUs`, `Flat Rs. 500 Karachi`, `Free Korangi Pickup`).
- Built the right column with a borderless floating hardware visual featuring hover float/tilt transitions and two corner-anchored glassmorphism spec badges, paired with a bottom navigation dock containing slide tabs, animated progress bars (`.hero-progress-fill` in `src/app/globals.css`), pause/resume, and previous/next controls.
- Verified strict XML parsing (`3/3` banner SVGs), `npm run typecheck`, `npm run lint`, and Playwright Chrome visual/DOM checks at `1280x800` and `375x812`.

## Outcome

- ✅ Impact: Homepage Hero Section upgraded to a full-bleed 2026 dark-mode flagship launch stage with borderless studio hardware artwork and interactive dock navigation.
- 🧪 Tests: SVG XML validation (3/3 PASS), `npm run typecheck` (PASS), `npm run lint` (PASS), Playwright Chrome `/` check (`tabCount: 3`, `desktopOverflow: false`, `mobileOverflow: false`, all hero banner visuals loaded).
- 📁 Files: `public/seed-images/banner-flagship-tech.svg`, `public/seed-images/banner-power-accessories.svg`, `public/seed-images/banner-korangi-pickup.svg`, `src/components/storefront/HeroSlider.tsx`, `src/app/globals.css`.
- 🔁 Next prompts: Optional full `npm run build` or `npx playwright test` regression run.
- 🧠 Reflection: Visual screenshot inspection caught minor badge overlap with the GaN charger's top prongs on Slide 2, resolved by anchoring the floating glassmorphism badges closer to the stage corners.

## Evaluation notes (flywheel)

- Failure modes observed: Initial `noUncheckedIndexedAccess` TS18048 error on `SLIDE_THEMES[...]` resolved via typed `DEFAULT_THEME` fallback; minor glass badge overlap on Slide 2 caught via Playwright screenshot inspection.
- Graders run and results (PASS/FAIL): XML validation PASS, `npm run typecheck` PASS, `npm run lint` PASS, Playwright Chrome check PASS.
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): Add explicit Playwright E2E assertion covering hero slide tab transitions and zero overflow on `/`.
