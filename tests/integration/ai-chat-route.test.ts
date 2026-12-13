import crypto from "node:crypto";
import type { GenerateContentResponse } from "@google/genai";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { POST as chatPost } from "@/app/api/chat/route";
import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  AiConciergeService,
  chatIpRateLimiter,
  CONCIERGE_GEMINI_MODEL,
  executeSearchProductsTool,
  executeTrackOrderTool,
  type GeminiClientLike,
} from "@/services/ai-concierge.service";
import { OrderService } from "@/services/order.service";

describe("POST /api/chat & AI Concierge tools integration", () => {
  let testCustomerId = "";
  let testOrderId = "";
  let testOrderNumber = "";
  const originalGeminiKey = process.env.GEMINI_API_KEY;

  beforeAll(async () => {
    const variant = await prisma.productVariant.findFirst({
      where: {
        isActive: true,
        stock: { gte: 2 },
        product: { status: "PUBLISHED" },
      },
      select: { id: true },
    });

    if (!variant) {
      throw new Error(
        "Database must be seeded with an in-stock published product before running AI chat integration tests.",
      );
    }

    const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const customer = await prisma.user.create({
      data: {
        name: `AI Concierge Test Customer ${suffix}`,
        email: `ai-chat-test-${suffix}@kiswah-mobiles.pk`,
        phone: "03005556677",
        passwordHash: await hashPassword("ConciergeTest123!"),
        role: "CUSTOMER",
        isActive: true,
      },
      select: { id: true, email: true },
    });
    testCustomerId = customer.id;

    const created = await OrderService.createOrder(
      {
        idempotencyKey: crypto.randomUUID(),
        fulfillmentType: "KARACHI_DELIVERY",
        customerName: "Private Test Buyer",
        customerPhone: "03005556677",
        customerEmail: customer.email,
        city: "Karachi",
        karachiZone: "Bhittai Colony",
        streetAddress: "Secret House 99, Bhittai Colony, Karachi",
        paymentMethod: "COD",
        items: [{ variantId: variant.id, quantity: 1 }],
      },
      testCustomerId,
    );

    testOrderNumber = created.order.orderNumber;
    const dbOrder = await prisma.order.findUniqueOrThrow({
      where: { orderNumber: testOrderNumber },
      select: { id: true },
    });
    testOrderId = dbOrder.id;
  });

  beforeEach(() => {
    chatIpRateLimiter.reset();
    delete process.env.GEMINI_API_KEY;
  });

  afterAll(async () => {
    if (originalGeminiKey !== undefined) {
      process.env.GEMINI_API_KEY = originalGeminiKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
    chatIpRateLimiter.reset();

    if (testOrderId) {
      await prisma.orderItem.deleteMany({ where: { orderId: testOrderId } });
      await prisma.order.deleteMany({ where: { id: testOrderId } });
    }
    if (testCustomerId) {
      await prisma.user.deleteMany({ where: { id: testCustomerId } });
    }
  });

  it("search_products tool queries live Prisma catalog with price & category filters", async () => {
    const phones = await executeSearchProductsTool({
      categorySlug: "smartphones",
      inStockOnly: true,
      limit: 4,
    });
    expect(phones.products.length).toBeGreaterThan(0);
    for (const product of phones.products) {
      expect(product.slug.length).toBeGreaterThan(0);
      expect(product.pricePkr).toBeGreaterThan(0);
      expect(product.totalStock).toBeGreaterThan(0);
    }

    const budgetChargers = await executeSearchProductsTool({
      query: "GaN",
      categorySlug: "fast-chargers-cables",
      maxPricePkr: 6000,
      inStockOnly: true,
      limit: 4,
    });
    expect(budgetChargers.products.length).toBeGreaterThan(0);
    for (const product of budgetChargers.products) {
      expect(product.pricePkr).toBeLessThanOrEqual(6000);
    }
  });

  it("track_order tool returns live order status by orderNumber without exposing customer PII", async () => {
    const found = await executeTrackOrderTool({
      orderNumber: testOrderNumber,
    });

    expect(found.found).toBe(true);
    expect(found.order?.orderNumber).toBe(testOrderNumber);
    expect(found.order?.status).toBe("PENDING");
    expect(found.order?.paymentMethod).toBe("COD");
    expect(found.order?.karachiZone).toBe("Bhittai Colony");

    const serialized = JSON.stringify(found);
    expect(serialized).not.toContain("Private Test Buyer");
    expect(serialized).not.toContain("03005556677");
    expect(serialized).not.toContain("Secret House 99");

    const invalid = await executeTrackOrderTool({ orderNumber: "KSW-..." });
    expect(invalid.found).toBe(false);
    expect(invalid.reason).toBe("INVALID_FORMAT");

    const missing = await executeTrackOrderTool({
      orderNumber: "KSW-2099-9999",
    });
    expect(missing.found).toBe(false);
    expect(missing.reason).toBe("NOT_FOUND");
  });

  it("gracefully falls back to offline store guidance + live Prisma tools when GEMINI_API_KEY is missing", async () => {
    const deliveryRes = await AiConciergeService.chat([
      { role: "user", content: "Karachi delivery & pickup info" },
    ]);
    expect(deliveryRes.mode).toBe("fallback");
    expect(deliveryRes.reply).toContain("Rs. 500");
    expect(deliveryRes.reply).toContain("Shop No. W125");

    const chargerRes = await AiConciergeService.chat([
      { role: "user", content: "Fast GaN chargers under Rs. 6,000" },
    ]);
    expect(chargerRes.mode).toBe("fallback");
    expect(chargerRes.toolsUsed).toContain("search_products");
    expect(chargerRes.products.length).toBeGreaterThan(0);
    expect(chargerRes.products[0]?.pricePkr).toBeLessThanOrEqual(6000);

    const orderRes = await AiConciergeService.chat([
      { role: "user", content: `Check status for ${testOrderNumber}` },
    ]);
    expect(orderRes.mode).toBe("fallback");
    expect(orderRes.toolsUsed).toContain("track_order");
    expect(orderRes.reply).toContain(testOrderNumber);
    expect(orderRes.reply).toContain("PENDING");
  });

  it("executes Gemini gemini-2.5-flash multi-turn function calling with mocked @google/genai client", async () => {
    let callCount = 0;
    let capturedModel = "";
    let capturedSystemInstruction = "";

    const mockClient: GeminiClientLike = {
      models: {
        generateContent: async (params) => {
          callCount += 1;
          capturedModel = params.model;
          capturedSystemInstruction = String(
            params.config?.systemInstruction ?? "",
          );

          if (callCount === 1) {
            return {
              functionCalls: [
                {
                  id: "fc-1",
                  name: "search_products",
                  args: {
                    categorySlug: "smartphones",
                    inStockOnly: true,
                    limit: 2,
                  },
                },
                {
                  id: "fc-2",
                  name: "track_order",
                  args: { orderNumber: testOrderNumber },
                },
              ],
              candidates: [
                {
                  content: {
                    role: "model",
                    parts: [
                      {
                        functionCall: {
                          id: "fc-1",
                          name: "search_products",
                          args: {
                            categorySlug: "smartphones",
                            inStockOnly: true,
                            limit: 2,
                          },
                        },
                      },
                      {
                        functionCall: {
                          id: "fc-2",
                          name: "track_order",
                          args: { orderNumber: testOrderNumber },
                        },
                      },
                    ],
                  },
                },
              ],
            } as unknown as GenerateContentResponse;
          }

          return {
            text: `Assalam-o-Alaikum! Your order ${testOrderNumber} is PENDING, and here are our top in-stock PTA smartphones.`,
          } as unknown as GenerateContentResponse;
        },
      },
    };

    const result = await AiConciergeService.chat(
      [
        {
          role: "user",
          content: `Show best smartphones in stock and check ${testOrderNumber}`,
        },
      ],
      { client: mockClient },
    );

    expect(callCount).toBe(2);
    expect(capturedModel).toBe(CONCIERGE_GEMINI_MODEL);
    expect(capturedSystemInstruction).toContain("Kiswah-Mobiles.PK");
    expect(capturedSystemInstruction).toContain("Roman Urdu");
    expect(result.mode).toBe("gemini");
    expect(result.toolsUsed).toEqual(
      expect.arrayContaining(["search_products", "track_order"]),
    );
    expect(result.products.length).toBeGreaterThan(0);
    expect(result.reply).toContain(testOrderNumber);
  });

  it("POST /api/chat validates payloads, serves responses, and enforces per-IP 429 rate limiting", async () => {
    const badRes = await chatPost(
      new Request("http://localhost:3000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "198.51.100.25",
        },
        body: JSON.stringify({ messages: [] }),
      }),
    );
    expect(badRes.status).toBe(400);

    const okRes = await chatPost(
      new Request("http://localhost:3000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "198.51.100.25",
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Best smartphones in stock" }],
        }),
      }),
    );
    expect(okRes.status).toBe(200);
    const okJson = (await okRes.json()) as {
      reply: string;
      products: unknown[];
      mode: string;
    };
    expect(okJson.mode).toBe("fallback");
    expect(okJson.products.length).toBeGreaterThan(0);

    // Exhaust remaining 18 requests for IP 198.51.100.25 (2 already used above by badRes + okRes)
    for (let i = 0; i < 18; i += 1) {
      const res = await chatPost(
        new Request("http://localhost:3000/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "198.51.100.25",
          },
          body: JSON.stringify({
            messages: [{ role: "user", content: "Hello" }],
          }),
        }),
      );
      expect(res.status).toBe(200);
    }

    const limitedRes = await chatPost(
      new Request("http://localhost:3000/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "198.51.100.25",
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: "One more message" }],
        }),
      }),
    );
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get("Retry-After")).toBeTruthy();
  });
});
