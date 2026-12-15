import { describe, expect, it } from "vitest";
import { SHOP_ADDRESS } from "@/lib/karachi-zones";
import {
  checkoutSchema,
  couponValidateSchema,
  validateTransactionId,
} from "@/schemas/checkout.schema";

const VALID_IDEMPOTENCY_KEY = "11111111-1111-4111-8111-111111111111";
const VALID_VARIANT_ID = "ckx1234567890abcdefghijkl";

function buildValidDeliveryPayload(): Record<string, unknown> {
  return {
    idempotencyKey: VALID_IDEMPOTENCY_KEY,
    fulfillmentType: "KARACHI_DELIVERY",
    customerName: "Muhammad Bilal",
    customerPhone: "03001234567",
    customerEmail: "bilal@example.com",
    city: "Karachi",
    karachiZone: "Bhittai Colony",
    streetAddress: "House 14, Street 3, Bhittai Colony, Korangi Crossing",
    customerNotes: "Call before arrival",
    paymentMethod: "COD",
    items: [{ variantId: VALID_VARIANT_ID, quantity: 2 }],
  };
}

describe("Checkout Zod schema validation", () => {
  it("accepts valid Karachi delivery COD payload", () => {
    const parsed = checkoutSchema.safeParse(buildValidDeliveryPayload());
    expect(parsed.success).toBe(true);
  });

  it("accepts Store Pickup with valid Raast Transaction ID and receipt path without street address", () => {
    const parsed = checkoutSchema.safeParse({
      idempotencyKey: VALID_IDEMPOTENCY_KEY,
      fulfillmentType: "STORE_PICKUP",
      customerName: "Ayesha Siddiqui",
      customerPhone: "+923212345678",
      customerEmail: "",
      city: "Karachi",
      paymentMethod: "RAAST",
      transactionId: "RAAST-99887766",
      paymentReceiptUrl: "/uploads/receipts/receipt-123.webp",
      items: [{ variantId: VALID_VARIANT_ID, quantity: 1 }],
    });

    expect(parsed.success).toBe(true);
  });

  it("rejects out-of-city Karachi delivery requests with guidance to Store Pickup", () => {
    const payload = buildValidDeliveryPayload();
    payload.city = "Lahore";

    const parsed = checkoutSchema.safeParse(payload);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const cityError = parsed.error.issues.find((issue) =>
        issue.path.includes("city"),
      );
      expect(cityError).toBeDefined();
      expect(cityError?.message).toContain("Karachi");
      expect(cityError?.message).toContain(SHOP_ADDRESS);
    }
  });

  it("requires karachiZone and streetAddress for KARACHI_DELIVERY", () => {
    const payload = buildValidDeliveryPayload();
    payload.karachiZone = "";
    payload.streetAddress = "12";

    const parsed = checkoutSchema.safeParse(payload);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const paths = parsed.error.issues.flatMap((i) => i.path);
      expect(paths).toContain("karachiZone");
      expect(paths).toContain("streetAddress");
    }
  });

  it("validates Pakistani mobile number format", () => {
    const payload = buildValidDeliveryPayload();
    payload.customerPhone = "1234567";

    const parsed = checkoutSchema.safeParse(payload);
    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.path).toContain("customerPhone");
    }
  });

  it("requires BOTH valid 10-20 char TID AND paymentReceiptUrl for all non-COD payment methods", () => {
    for (const method of [
      "BANK_TRANSFER",
      "RAAST",
      "EASYPAISA",
      "JAZZCASH",
    ] as const) {
      const missingBoth = checkoutSchema.safeParse({
        ...buildValidDeliveryPayload(),
        paymentMethod: method,
      });
      expect(missingBoth.success).toBe(false);

      const txOnlyNoReceipt = checkoutSchema.safeParse({
        ...buildValidDeliveryPayload(),
        paymentMethod: method,
        transactionId: "EP-9482019482",
      });
      expect(txOnlyNoReceipt.success).toBe(false);
      if (!txOnlyNoReceipt.success) {
        const receiptIssue = txOnlyNoReceipt.error.issues.find((i) =>
          i.path.includes("paymentReceiptUrl"),
        );
        expect(receiptIssue).toBeDefined();
      }

      const receiptOnlyNoTx = checkoutSchema.safeParse({
        ...buildValidDeliveryPayload(),
        paymentMethod: method,
        transactionId: "",
        paymentReceiptUrl: "/uploads/receipts/receipt-only.webp",
      });
      expect(receiptOnlyNoTx.success).toBe(false);
      if (!receiptOnlyNoTx.success) {
        const txIssue = receiptOnlyNoTx.error.issues.find((i) =>
          i.path.includes("transactionId"),
        );
        expect(txIssue).toBeDefined();
      }

      const validBoth = checkoutSchema.safeParse({
        ...buildValidDeliveryPayload(),
        paymentMethod: method,
        transactionId: "TID-9482019482",
        paymentReceiptUrl: "/uploads/receipts/receipt-valid.png",
      });
      expect(validBoth.success).toBe(true);
    }

    const unsafeReceiptPath = checkoutSchema.safeParse({
      ...buildValidDeliveryPayload(),
      paymentMethod: "EASYPAISA",
      transactionId: "EP-8877665511",
      paymentReceiptUrl: "https://evil.example/fake.png",
    });
    expect(unsafeReceiptPath.success).toBe(false);
    if (!unsafeReceiptPath.success) {
      const receiptIssue = unsafeReceiptPath.error.issues.find((i) =>
        i.path.includes("paymentReceiptUrl"),
      );
      expect(receiptIssue).toBeDefined();
    }

    const validDataUrlPayload = checkoutSchema.safeParse({
      ...buildValidDeliveryPayload(),
      paymentMethod: "EASYPAISA",
      transactionId: "EP-8877665511",
      paymentReceiptUrl: "data:image/png;base64,iVBORw0KGgo=",
    });
    expect(validDataUrlPayload.success).toBe(true);

    const validReceiptAliasPayload = checkoutSchema.safeParse({
      ...buildValidDeliveryPayload(),
      paymentMethod: "JAZZCASH",
      transactionId: "JC-8877665511",
      receiptImageUrl: "data:image/jpeg;base64,/9j/4AAQ",
    });
    expect(validReceiptAliasPayload.success).toBe(true);

    const svgDataUrlPayload = checkoutSchema.safeParse({
      ...buildValidDeliveryPayload(),
      paymentMethod: "BANK_TRANSFER",
      transactionId: "FT-8877665511",
      paymentReceiptUrl: "data:image/svg+xml;base64,PHN2Zz4=",
    });
    expect(svgDataUrlPayload.success).toBe(false);

    const oversizedDataUrlPayload = checkoutSchema.safeParse({
      ...buildValidDeliveryPayload(),
      paymentMethod: "EASYPAISA",
      transactionId: "EP-8877665511",
      paymentReceiptUrl: `data:image/png;base64,${"A".repeat(2_800_100)}`,
    });
    expect(oversizedDataUrlPayload.success).toBe(false);
  });

  it("rejects dummy, short, repeated, or sequential Transaction IDs and accepts genuine formats", () => {
    const invalidIds = [
      "",
      "1234",
      "test",
      "test1234567",
      "dummy998877",
      "fake12345678",
      "abcdefghij",
      "0000000000",
      "1111111111",
      "1234567890",
      "9876543210",
      "1212121212",
      "123456789012345678901",
    ];

    for (const badId of invalidIds) {
      expect(validateTransactionId(badId).valid).toBe(false);
    }

    const validIds = [
      "9482019482",
      "038471928374",
      "TID-9482019482",
      "EP-9482019482",
      "JC8849201948",
      "FT260419827361",
      "RAAST-99887766",
    ];

    for (const goodId of validIds) {
      expect(validateTransactionId(goodId).valid).toBe(true);
    }
  });

  it("rejects empty cart items", () => {
    const payload = buildValidDeliveryPayload();
    payload.items = [];

    const parsed = checkoutSchema.safeParse(payload);
    expect(parsed.success).toBe(false);
  });

  it("normalizes promo code to uppercase and enforces positive PKR subtotal", () => {
    const valid = couponValidateSchema.safeParse({
      code: "  karachi10 ",
      subtotalPkr: 15000,
    });
    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.code).toBe("KARACHI10");
    }

    const zeroSubtotal = couponValidateSchema.safeParse({
      code: "KARACHI10",
      subtotalPkr: 0,
    });
    expect(zeroSubtotal.success).toBe(false);
  });
});
