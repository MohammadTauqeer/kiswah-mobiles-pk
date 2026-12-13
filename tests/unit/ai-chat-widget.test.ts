import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  AI_CONCIERGE_QUICK_ACTIONS,
  isProductDetailPath,
} from "@/lib/ai-concierge";

describe("AiChatWidget helpers & build safety", () => {
  it("detects product detail paths so the launcher clears StickyMobilePdpBar on mobile", () => {
    expect(isProductDetailPath("/products/samsung-galaxy-s24-ultra")).toBe(true);
    expect(isProductDetailPath("/products/anker-65w-gan-charger")).toBe(true);

    expect(isProductDetailPath("/products")).toBe(false);
    expect(isProductDetailPath("/products/")).toBe(false);
    expect(isProductDetailPath("/")).toBe(false);
    expect(isProductDetailPath("/track-order")).toBe(false);
    expect(isProductDetailPath("/faqs")).toBe(false);
    expect(isProductDetailPath("/contact")).toBe(false);
    expect(isProductDetailPath(null)).toBe(false);
  });

  it("defines the 3 quick-action info chips linking to /contact, /faqs, and /track-order", () => {
    expect(AI_CONCIERGE_QUICK_ACTIONS).toHaveLength(3);
    expect(
      AI_CONCIERGE_QUICK_ACTIONS.map((action) => ({
        label: action.label,
        href: action.href,
      })),
    ).toEqual([
      { label: "Karachi Delivery & Pickup", href: "/contact" },
      { label: "Payment Methods", href: "/faqs" },
      { label: "Track My Order", href: "/track-order" },
    ]);
  });

  it("has zero external API key or network fetch dependencies for clean Vercel builds", () => {
    const widgetPath = path.resolve(
      process.cwd(),
      "src/components/storefront/AiChatWidget.tsx",
    );
    const layoutPath = path.resolve(
      process.cwd(),
      "src/app/(storefront)/layout.tsx",
    );
    const widgetSource = fs.readFileSync(widgetPath, "utf8");
    const layoutSource = fs.readFileSync(layoutPath, "utf8");

    expect(widgetSource).not.toMatch(/process\.env/);
    expect(widgetSource).not.toMatch(/\bfetch\s*\(/);
    expect(widgetSource).toContain("Kiswah-Mobiles.PK AI Concierge");
    expect(widgetSource).toContain("Live Search Coming Soon");
    expect(widgetSource).toContain("Kiswah AI Assistant");
    expect(widgetSource).toContain('"Escape"');
    expect(widgetSource).toContain("z-40");
    expect(layoutSource).toContain("<AiChatWidget />");
  });
});
