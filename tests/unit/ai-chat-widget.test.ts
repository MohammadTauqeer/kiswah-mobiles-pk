import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  AI_CONCIERGE_QUICK_ACTIONS,
  AI_CONCIERGE_QUICK_PROMPTS,
  chatRequestSchema,
  isProductDetailPath,
} from "@/lib/ai-concierge";
import { createInMemoryRateLimiter } from "@/lib/rate-limit";

describe("AiChatWidget helpers, schemas, rate limiter & client safety", () => {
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

  it("defines the 4 interactive quick-prompt chips and 3 store quick actions", () => {
    expect(AI_CONCIERGE_QUICK_PROMPTS.map((chip) => chip.label)).toEqual([
      "Best smartphones in stock",
      "Fast GaN chargers under Rs. 6,000",
      "Karachi delivery & pickup info",
      "Track order KSW-...",
    ]);

    expect(AI_CONCIERGE_QUICK_ACTIONS).toHaveLength(3);
  });

  it("validates POST /api/chat { messages } payloads strictly with Zod", () => {
    const valid = chatRequestSchema.safeParse({
      messages: [
        { role: "user", content: "Best smartphones in stock" },
        { role: "assistant", content: "Here are our top models." },
        { role: "user", content: "What about GaN chargers under Rs. 6,000?" },
      ],
    });
    expect(valid.success).toBe(true);

    expect(chatRequestSchema.safeParse({ messages: [] }).success).toBe(false);
    expect(
      chatRequestSchema.safeParse({
        messages: [{ role: "assistant", content: "Hello" }],
      }).success,
    ).toBe(false);
    expect(
      chatRequestSchema.safeParse({
        messages: [{ role: "user", content: "   " }],
      }).success,
    ).toBe(false);
    expect(
      chatRequestSchema.safeParse({
        messages: [{ role: "user", content: "x".repeat(1001) }],
      }).success,
    ).toBe(false);
  });

  it("enforces sliding-window per-IP rate limits in memory", () => {
    const limiter = createInMemoryRateLimiter({
      windowMs: 60_000,
      maxRequests: 3,
    });

    expect(limiter.check("203.0.113.10", 1000)).toMatchObject({
      allowed: true,
      remaining: 2,
    });
    expect(limiter.check("203.0.113.10", 2000)).toMatchObject({
      allowed: true,
      remaining: 1,
    });
    expect(limiter.check("203.0.113.10", 3000)).toMatchObject({
      allowed: true,
      remaining: 0,
    });

    const blocked = limiter.check("203.0.113.10", 4000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Different IP remains unaffected
    expect(limiter.check("203.0.113.11", 4000).allowed).toBe(true);

    // Window expiry resets allowance
    expect(limiter.check("203.0.113.10", 62_000).allowed).toBe(true);
  });

  it("keeps AiChatWidget free of server secrets while wiring live chat UI & /api/chat", () => {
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
    expect(widgetSource).not.toMatch(/GEMINI_API_KEY/);
    expect(widgetSource).toContain('fetch("/api/chat"');
    expect(widgetSource).toContain("Kiswah-Mobiles.PK AI Concierge");
    expect(widgetSource).toContain("Clear chat history");
    expect(widgetSource).toContain("Kiswah AI is typing");
    expect(widgetSource).toContain("/products/${product.slug}");
    expect(widgetSource).toContain('"Escape"');
    expect(widgetSource).toContain("z-40");
    expect(layoutSource).toContain("<AiChatWidget />");
  });
});
