import crypto from "node:crypto";
import zlib from "node:zlib";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { POST as ordersPost } from "@/app/api/orders/route";
import { POST as uploadReceiptPost } from "@/app/api/uploads/receipt/route";
import { hashPassword } from "@/lib/auth";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/jwt";
import { SHOP_ADDRESS } from "@/lib/karachi-zones";
import { prisma } from "@/lib/prisma";
import { CustomerService } from "@/services/customer.service";
import { OrderDomainError, OrderService } from "@/services/order.service";
import { localStorageService } from "@/services/storage/local-storage.service";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
    set: (name: string, value: string) => {
      if (value === "") {
        cookieJar.delete(name);
      } else {
        cookieJar.set(name, value);
      }
    },
  }),
}));

function createTestReceiptPng(lines: string[]): Buffer {
  const font: Record<string, string[]> = {
    A: ["00100", "01010", "10001", "10001", "11111", "10001", "10001", "10001", "10001"],
    C: ["01110", "10001", "10000", "10000", "10000", "10000", "10000", "10001", "01110"],
    D: ["11110", "10001", "10001", "10001", "10001", "10001", "10001", "10001", "11110"],
    E: ["11111", "10000", "10000", "10000", "11110", "10000", "10000", "10000", "11111"],
    F: ["11111", "10000", "10000", "10000", "11110", "10000", "10000", "10000", "10000"],
    I: ["01110", "00100", "00100", "00100", "00100", "00100", "00100", "00100", "01110"],
    K: ["10001", "10010", "10100", "11000", "11000", "10100", "10010", "10001", "10001"],
    L: ["10000", "10000", "10000", "10000", "10000", "10000", "10000", "10000", "11111"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001", "10001", "10001"],
    N: ["10001", "11001", "11001", "10101", "10101", "10011", "10011", "10001", "10001"],
    O: ["01110", "10001", "10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    P: ["11110", "10001", "10001", "10001", "11110", "10000", "10000", "10000", "10000"],
    R: ["11110", "10001", "10001", "10001", "11110", "10100", "10010", "10001", "10001"],
    S: ["01111", "10000", "10000", "10000", "01110", "00001", "00001", "00001", "11110"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100", "00100", "00100"],
    U: ["10001", "10001", "10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    Y: ["10001", "10001", "01010", "01010", "00100", "00100", "00100", "00100", "00100"],
    "0": ["01110", "10001", "10001", "10001", "10001", "10001", "10001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00001", "00110", "01000", "10000", "10000", "11111"],
    "3": ["01110", "10001", "00001", "00001", "01110", "00001", "00001", "10001", "01110"],
    "4": ["00010", "00110", "01010", "10010", "10010", "11111", "00010", "00010", "00010"],
    "5": ["11111", "10000", "10000", "11110", "00001", "00001", "00001", "10001", "01110"],
    "6": ["01110", "10000", "10000", "11110", "10001", "10001", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00010", "00100", "00100", "01000", "01000", "01000"],
    " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  };
  const width = 680;
  const height = 520;
  const pixels = new Uint8Array(width * height).fill(255);
  const scale = 4;
  lines.forEach((line, lineIdx) => {
    const startY = 40 + lineIdx * 56;
    const upper = line.toUpperCase();
    for (let i = 0; i < upper.length; i += 1) {
      const glyph = font[upper[i] ?? " "] ?? font[" "];
      const startX = 32 + i * 30;
      for (let gy = 0; gy < 9; gy += 1) {
        const row = glyph?.[gy] ?? "00000";
        for (let gx = 0; gx < 5; gx += 1) {
          if (row[gx] === "1") {
            for (let sy = 0; sy < scale; sy += 1) {
              for (let sx = 0; sx < scale; sx += 1) {
                const px = startX + gx * scale + sx;
                const py = startY + gy * scale + sy;
                if (px < width && py < height) {
                  pixels[py * width + px] = 0;
                }
              }
            }
          }
        }
      }
    }
  });
  const smoothed = new Uint8Array(pixels);
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      let sum = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          sum += pixels[(y + dy) * width + x + dx] ?? 255;
        }
      }
      smoothed[y * width + x] = Math.round(sum / 9);
    }
  }
  const rawRows = Buffer.alloc(height * (1 + width));
  for (let y = 0; y < height; y += 1) {
    rawRows[y * (1 + width)] = 0;
    rawRows.set(smoothed.subarray(y * width, (y + 1) * width), y * (1 + width) + 1);
  }
  const chunk = (type: string, data: Uint8Array): Buffer => {
    const t = Buffer.from(type, "ascii");
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const body = Buffer.concat([t, Buffer.from(data)]);
    let c = 0xffffffff;
    for (let i = 0; i < body.length; i += 1) {
      c ^= body[i] ?? 0;
      for (let k = 0; k < 8; k += 1) {
        c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
      }
    }
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE((c ^ 0xffffffff) >>> 0, 0);
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(rawRows)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

describe("OrderService transactional integration", () => {
  const createdOrderIds: string[] = [];
  const uploadedReceiptUrls: string[] = [];
  let testProductId = "";
  let testVariantId = "";
  let adminActorId = "";
  let adminActorEmail = "";
  let testCustomerId = "";
  let testCustomerEmail = "";
  let verifiedReceiptUrl = "";

  beforeAll(async () => {
    const [category, brand, adminUser] = await Promise.all([
      prisma.category.findFirst({ where: { isActive: true } }),
      prisma.brand.findFirst({ where: { isActive: true } }),
      prisma.user.findFirst({
        where: { role: "SUPER_ADMIN", isActive: true },
        select: { id: true, email: true },
      }),
    ]);

    if (!category || !brand || !adminUser) {
      throw new Error(
        "Database must be seeded before running OrderService integration tests.",
      );
    }

    adminActorId = adminUser.id;
    adminActorEmail = adminUser.email;

    const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const customerPassHash = await hashPassword("ItestPass123!");
    const testCustomer = await prisma.user.create({
      data: {
        name: `Integration Customer ${uniqueSuffix}`,
        email: `itest-${uniqueSuffix}@kiswah-mobiles.pk`,
        phone: "03001112233",
        passwordHash: customerPassHash,
        role: "CUSTOMER",
        isActive: true,
      },
      select: { id: true, email: true },
    });
    testCustomerId = testCustomer.id;
    testCustomerEmail = testCustomer.email;
    const product = await prisma.product.create({
      data: {
        title: `Integration Test Power Bank ${uniqueSuffix}`,
        slug: `integration-test-power-bank-${uniqueSuffix}`,
        shortDescription: "Temporary integration test product for stock locking.",
        description: "Temporary integration test product for OrderService checks.",
        categoryId: category.id,
        brandId: brand.id,
        specs: [{ label: "Capacity", value: "10000mAh" }],
        authenticityTags: ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY"],
        warrantyInfo: "1 Year Official Warranty",
        isPtaApproved: false,
        isFeatured: false,
        isFlashDeal: false,
        status: "PUBLISHED",
        variants: {
          create: {
            sku: `ITEST-${uniqueSuffix}`,
            name: "Black 10000mAh",
            attributes: { Color: "Black" },
            pricePkr: 5000,
            compareAtPricePkr: 6500,
            stock: 3,
            lowStockThreshold: 1,
            isActive: true,
          },
        },
        images: {
          create: {
            url: "/seed-images/category-power-banks.webp",
            alt: "Integration test power bank",
            sortOrder: 0,
            isPrimary: true,
          },
        },
      },
      include: { variants: true },
    });

    testProductId = product.id;
    const createdVariant = product.variants[0];
    if (!createdVariant) {
      throw new Error("Failed to create test product variant.");
    }
    testVariantId = createdVariant.id;

    const receiptPng = createTestReceiptPng([
      "EASYPAISA",
      "TRANSACTION SUCCESSFUL",
      "AMOUNT PKR 5000",
      "TID 1426701420",
      "TO 03002450125",
    ]);
    const form = new FormData();
    form.append(
      "file",
      new File([new Uint8Array(receiptPng)], "itest-receipt.png", {
        type: "image/png",
      }),
    );
    form.append("transactionId", "TID-1426701420");
    const uploadRes = await uploadReceiptPost(
      new Request("http://localhost:3000/api/uploads/receipt", {
        method: "POST",
        body: form,
      }),
    );
    const uploadJson = (await uploadRes.json()) as { url?: string };
    if (!uploadRes.ok || !uploadJson.url) {
      throw new Error("Failed to prepare verified test receipt file.");
    }
    verifiedReceiptUrl = uploadJson.url;
    uploadedReceiptUrls.push(verifiedReceiptUrl);
  });

  afterAll(async () => {
    cookieJar.clear();
    for (const url of uploadedReceiptUrls) {
      await localStorageService.deleteImage(url);
    }
    if (createdOrderIds.length > 0) {
      await prisma.auditLog.deleteMany({
        where: { entityType: "Order", entityId: { in: createdOrderIds } },
      });
      await prisma.orderItem.deleteMany({
        where: { orderId: { in: createdOrderIds } },
      });
      await prisma.order.deleteMany({
        where: { id: { in: createdOrderIds } },
      });
    }

    if (testCustomerId) {
      await prisma.order.deleteMany({ where: { userId: testCustomerId } });
      await prisma.user.delete({ where: { id: testCustomerId } });
    }

    if (testProductId) {
      await prisma.productImage.deleteMany({
        where: { productId: testProductId },
      });
      await prisma.productVariant.deleteMany({
        where: { productId: testProductId },
      });
      await prisma.product.delete({
        where: { id: testProductId },
      });
    }
  });

  it("enforces idempotency, applies flat PKR 500 Karachi delivery, and decrements stock once", async () => {
    const idempotencyKey = crypto.randomUUID();
    const payload = {
      idempotencyKey,
      fulfillmentType: "KARACHI_DELIVERY" as const,
      customerName: "Integration Customer",
      customerPhone: "03001112233",
      customerEmail: testCustomerEmail,
      city: "Karachi",
      karachiZone: "Bhittai Colony",
      streetAddress: "Shop 12, Sector B, Bhittai Colony, Korangi Crossing",
      paymentMethod: "COD" as const,
      items: [{ variantId: testVariantId, quantity: 1 }],
    };

    const first = await OrderService.createOrder(payload, testCustomerId);
    expect(first.created).toBe(true);
    expect(first.order.orderNumber).toMatch(/^KSW-\d{4}-\d{4,}$/);
    expect(first.order.deliveryFeePkr).toBe(500);
    expect(first.order.subtotalPkr).toBe(5000);
    expect(first.order.totalPkr).toBe(5500);
    expect(first.order.paymentStatus).toBe("NOT_REQUIRED");

    const dbOrder = await prisma.order.findUnique({
      where: { orderNumber: first.order.orderNumber },
      select: { id: true, userId: true, customerEmail: true },
    });
    expect(dbOrder?.userId).toBe(testCustomerId);
    expect(dbOrder?.customerEmail).toBe(testCustomerEmail);
    if (dbOrder) {
      createdOrderIds.push(dbOrder.id);
    }

    const second = await OrderService.createOrder(payload, testCustomerId);
    expect(second.created).toBe(false);
    expect(second.order.orderNumber).toBe(first.order.orderNumber);

    const variantAfter = await prisma.productVariant.findUniqueOrThrow({
      where: { id: testVariantId },
      select: { stock: true },
    });
    expect(variantAfter.stock).toBe(2);
  });

  it("applies PKR 0 Store Pickup at Shop No. W125 and rejects non-Karachi delivery", async () => {
    await expect(
      OrderService.createOrder(
        {
          idempotencyKey: crypto.randomUUID(),
          fulfillmentType: "KARACHI_DELIVERY",
          customerName: "Out Of City Buyer",
          customerPhone: "03004445566",
          city: "Lahore",
          karachiZone: "Gulberg",
          streetAddress: "Main Boulevard Gulberg Lahore",
          paymentMethod: "COD",
          items: [{ variantId: testVariantId, quantity: 1 }],
        },
        testCustomerId,
      ),
    ).rejects.toMatchObject({
      status: 422,
      code: "OUT_OF_DELIVERY_ZONE",
    });

    const pickupRes = await OrderService.createOrder(
      {
        idempotencyKey: crypto.randomUUID(),
        fulfillmentType: "STORE_PICKUP",
        customerName: "Pickup Buyer",
        customerPhone: "03219998877",
        city: "Karachi",
        paymentMethod: "RAAST",
        transactionId: "TID-1426701420",
        paymentReceiptUrl: verifiedReceiptUrl,
        items: [{ variantId: testVariantId, quantity: 1 }],
      },
      testCustomerId,
    );

    expect(pickupRes.created).toBe(true);
    expect(pickupRes.order.deliveryFeePkr).toBe(0);
    expect(pickupRes.order.deliveryAddress).toBe(SHOP_ADDRESS);
    expect(pickupRes.order.totalPkr).toBe(5000);
    expect(pickupRes.order.status).toBe("PENDING");
    expect(pickupRes.order.paymentStatus).toBe("PENDING_VERIFICATION");

    const dbOrder = await prisma.order.findUnique({
      where: { orderNumber: pickupRes.order.orderNumber },
      select: { id: true },
    });
    if (dbOrder) {
      createdOrderIds.push(dbOrder.id);
    }
  });

  it("prevents overselling under concurrent $transaction checkout on the last unit", async () => {
    const before = await prisma.productVariant.findUniqueOrThrow({
      where: { id: testVariantId },
      select: { stock: true },
    });
    expect(before.stock).toBe(1);

    const [attemptA, attemptB] = await Promise.allSettled([
      OrderService.createOrder(
        {
          idempotencyKey: crypto.randomUUID(),
          fulfillmentType: "KARACHI_DELIVERY",
          customerName: "Concurrent Buyer A",
          customerPhone: "03011234567",
          city: "Karachi",
          karachiZone: "Korangi Crossing",
          streetAddress: "House 5, Korangi Crossing, Karachi",
          paymentMethod: "COD",
          items: [{ variantId: testVariantId, quantity: 1 }],
        },
        testCustomerId,
      ),
      OrderService.createOrder(
        {
          idempotencyKey: crypto.randomUUID(),
          fulfillmentType: "KARACHI_DELIVERY",
          customerName: "Concurrent Buyer B",
          customerPhone: "03021234567",
          city: "Karachi",
          karachiZone: "Korangi Crossing",
          streetAddress: "House 6, Korangi Crossing, Karachi",
          paymentMethod: "COD",
          items: [{ variantId: testVariantId, quantity: 1 }],
        },
        testCustomerId,
      ),
    ]);

    const fulfilled = [attemptA, attemptB].filter(
      (r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof OrderService.createOrder>>> =>
        r.status === "fulfilled",
    );
    const rejected = [attemptA, attemptB].filter(
      (r): r is PromiseRejectedResult => r.status === "rejected",
    );

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);

    const winnerOrder = fulfilled[0]?.value.order;
    if (winnerOrder) {
      const dbOrder = await prisma.order.findUnique({
        where: { orderNumber: winnerOrder.orderNumber },
        select: { id: true },
      });
      if (dbOrder) {
        createdOrderIds.push(dbOrder.id);
      }
    }

    const err = rejected[0]?.reason;
    expect(err).toBeInstanceOf(OrderDomainError);
    if (err instanceof OrderDomainError) {
      expect(err.status).toBe(409);
      expect(err.code).toBe("INSUFFICIENT_STOCK");
    }

    const after = await prisma.productVariant.findUniqueOrThrow({
      where: { id: testVariantId },
      select: { stock: true },
    });
    expect(after.stock).toBe(0);
  });

  it("restores stock atomically on order cancellation and writes an AuditLog", async () => {
    const targetOrderId = createdOrderIds[createdOrderIds.length - 1];
    expect(targetOrderId).toBeDefined();
    if (!targetOrderId) {
      return;
    }

    const stockBeforeCancel = await prisma.productVariant.findUniqueOrThrow({
      where: { id: testVariantId },
      select: { stock: true },
    });
    expect(stockBeforeCancel.stock).toBe(0);

    const cancelled = await OrderService.updateOrderStatus(
      targetOrderId,
      { nextStatus: "CANCELLED" },
      { id: adminActorId, email: adminActorEmail },
    );
    expect(cancelled.status).toBe("CANCELLED");

    const stockAfterCancel = await prisma.productVariant.findUniqueOrThrow({
      where: { id: testVariantId },
      select: { stock: true },
    });
    expect(stockAfterCancel.stock).toBe(1);

    const auditEntry = await prisma.auditLog.findFirst({
      where: {
        entityType: "Order",
        entityId: targetOrderId,
        action: "ORDER_CANCELLED",
      },
    });
    expect(auditEntry).not.toBeNull();
    expect(auditEntry?.actorEmail).toBe(adminActorEmail);

    await expect(
      OrderService.updateOrderStatus(
        targetOrderId,
        { nextStatus: "CONFIRMED" },
        { id: adminActorId, email: adminActorEmail },
      ),
    ).rejects.toMatchObject({
      status: 409,
      code: "INVALID_STATE_TRANSITION",
    });
  });

  it("rejects non-COD orders missing TID/receipt, blocks confirmation before admin verification, and tracks verified Easypaisa orders", async () => {
    await expect(
      OrderService.createOrder(
        {
          idempotencyKey: crypto.randomUUID(),
          fulfillmentType: "STORE_PICKUP",
          customerName: "Invalid NonCOD Buyer",
          customerPhone: "03121234567",
          city: "Karachi",
          paymentMethod: "EASYPAISA",
          transactionId: "test",
          paymentReceiptUrl: verifiedReceiptUrl,
          items: [{ variantId: testVariantId, quantity: 1 }],
        },
        testCustomerId,
      ),
    ).rejects.toMatchObject({
      status: 400,
      code: "VALIDATION_ERROR",
    });

    await expect(
      OrderService.createOrder(
        {
          idempotencyKey: crypto.randomUUID(),
          fulfillmentType: "STORE_PICKUP",
          customerName: "Missing File Buyer",
          customerPhone: "03121234567",
          city: "Karachi",
          paymentMethod: "EASYPAISA",
          transactionId: "TID-1426701420",
          paymentReceiptUrl: "/uploads/receipts/does-not-exist.png",
          items: [{ variantId: testVariantId, quantity: 1 }],
        },
        testCustomerId,
      ),
    ).rejects.toMatchObject({
      status: 400,
      code: "VALIDATION_ERROR",
    });

    const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const passwordHash = await hashPassword("CustomerPass123!");
    const customer = await prisma.user.create({
      data: {
        name: `Receipt Customer ${suffix}`,
        email: `receipt-customer-${suffix}@kiswah-test.pk`,
        phone: "03121234567",
        passwordHash,
        role: "CUSTOMER",
        isActive: true,
      },
      select: { id: true, email: true },
    });

    try {
      const res = await OrderService.createOrder(
        {
          idempotencyKey: crypto.randomUUID(),
          fulfillmentType: "STORE_PICKUP",
          customerName: `Receipt Customer ${suffix}`,
          customerPhone: "03121234567",
          customerEmail: customer.email,
          city: "Karachi",
          paymentMethod: "EASYPAISA",
          transactionId: "TID-1426701420",
          paymentReceiptUrl: verifiedReceiptUrl,
          items: [{ variantId: testVariantId, quantity: 1 }],
        },
        customer.id,
      );

      expect(res.created).toBe(true);
      expect(res.order.paymentMethod).toBe("EASYPAISA");
      expect(res.order.transactionId).toBe("TID-1426701420");
      expect(res.order.paymentReceiptUrl).toBe(verifiedReceiptUrl);
      expect(res.order.status).toBe("PENDING");
      expect(res.order.paymentStatus).toBe("PENDING_VERIFICATION");

      const dbOrder = await prisma.order.findUnique({
        where: { orderNumber: res.order.orderNumber },
        select: { id: true },
      });
      if (dbOrder) {
        createdOrderIds.push(dbOrder.id);
      }

      // Cannot confirm non-COD order while paymentStatus is PENDING_VERIFICATION
      await expect(
        OrderService.updateOrderStatus(
          dbOrder!.id,
          { nextStatus: "CONFIRMED" },
          { id: adminActorId, email: adminActorEmail },
        ),
      ).rejects.toMatchObject({
        status: 409,
        code: "INVALID_STATE_TRANSITION",
      });

      const verified = await OrderService.verifyOrderPayment(
        dbOrder!.id,
        { decision: "VERIFIED", note: "Matched Easypaisa TID" },
        { id: adminActorId, email: adminActorEmail },
      );
      expect(verified.paymentStatus).toBe("VERIFIED");

      const confirmed = await OrderService.updateOrderStatus(
        dbOrder!.id,
        { nextStatus: "CONFIRMED" },
        { id: adminActorId, email: adminActorEmail },
      );
      expect(confirmed.status).toBe("CONFIRMED");

      const customersPage = await CustomerService.listCustomers({
        q: customer.email,
        page: 1,
        limit: 10,
      });
      expect(customersPage.total).toBe(1);
      expect(customersPage.items[0]?.id).toBe(customer.id);
      expect(customersPage.items[0]?.orderCount).toBe(1);
      expect(customersPage.items[0]?.totalSpentPkr).toBe(5000);
    } finally {
      await prisma.auditLog.deleteMany({
        where: { entityType: "Order", entityId: { in: createdOrderIds } },
      });
      await prisma.order.deleteMany({ where: { userId: customer.id } });
      await prisma.user.delete({ where: { id: customer.id } });
    }
  });

  it("rejects unauthenticated POST /api/orders with 401 and attaches authenticated userId + email on signed-in orders", async () => {
    cookieJar.clear();
    const orderPayload = {
      idempotencyKey: crypto.randomUUID(),
      fulfillmentType: "STORE_PICKUP" as const,
      customerName: "Auth Guard Buyer",
      customerPhone: "03001112233",
      city: "Karachi",
      paymentMethod: "COD" as const,
      items: [{ variantId: testVariantId, quantity: 1 }],
    };

    const unauthRes = await ordersPost(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      }),
    );
    expect(unauthRes.status).toBe(401);
    const unauthJson = (await unauthRes.json()) as {
      code: string;
      message: string;
    };
    expect(unauthJson.code).toBe("UNAUTHORIZED");
    expect(unauthJson.message).toContain(
      "Please sign in or create an account to place an order",
    );

    await expect(OrderService.createOrder(orderPayload)).rejects.toMatchObject({
      status: 401,
      code: "UNAUTHORIZED",
    });

    await expect(
      OrderService.createOrder(
        {
          ...orderPayload,
          customerEmail: "spoofed@example.com",
        },
        testCustomerId,
      ),
    ).rejects.toMatchObject({
      status: 400,
      code: "VALIDATION_ERROR",
    });

    await prisma.productVariant.update({
      where: { id: testVariantId },
      data: { stock: 1 },
    });

    const token = await signSessionToken({
      userId: testCustomerId,
      email: testCustomerEmail,
      name: "Integration Customer",
      role: "CUSTOMER",
    });
    cookieJar.set(SESSION_COOKIE_NAME, token);

    const authRes = await ordersPost(
      new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      }),
    );
    expect(authRes.status).toBe(201);
    const authJson = (await authRes.json()) as { orderNumber: string };

    const persisted = await prisma.order.findUniqueOrThrow({
      where: { orderNumber: authJson.orderNumber },
      select: { id: true, userId: true, customerEmail: true },
    });
    createdOrderIds.push(persisted.id);
    expect(persisted.userId).toBe(testCustomerId);
    expect(persisted.customerEmail).toBe(testCustomerEmail);
    cookieJar.clear();
  });
});
