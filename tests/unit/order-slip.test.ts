import { describe, expect, it } from "vitest";
import { buildOrderSlipPaymentSummary } from "@/lib/order-slip";

describe("Dispatch slip payment & COD summary", () => {
  it("shows AMOUNT TO COLLECT (COD DUE) with full total for COD orders", () => {
    const summary = buildOrderSlipPaymentSummary({
      paymentMethod: "COD",
      paymentStatus: "NOT_REQUIRED",
      totalPkr: 12500,
      fulfillmentType: "KARACHI_DELIVERY",
    });

    expect(summary.isCod).toBe(true);
    expect(summary.codAmountDuePkr).toBe(12500);
    expect(summary.dispatchBlocked).toBe(false);
    expect(summary.sectionLabel).toBe("AMOUNT TO COLLECT (COD DUE)");
    expect(summary.statusHeadline).toBeNull();
  });

  it("shows VERIFIED prepaid Rs. 0 due notice and hides COD due for verified digital transfers", () => {
    for (const method of [
      "EASYPAISA",
      "JAZZCASH",
      "BANK_TRANSFER",
      "RAAST",
    ] as const) {
      const summary = buildOrderSlipPaymentSummary({
        paymentMethod: method,
        paymentStatus: "VERIFIED",
        totalPkr: 18500,
        fulfillmentType: "KARACHI_DELIVERY",
      });

      expect(summary.isCod).toBe(false);
      expect(summary.codAmountDuePkr).toBe(0);
      expect(summary.dispatchBlocked).toBe(false);
      expect(summary.sectionLabel).not.toContain("AMOUNT TO COLLECT");
      expect(summary.statusHeadline).toBe(
        "PAYMENT STATUS: VERIFIED (PREPAID — RS. 0 DUE)",
      );
    }
  });

  it("shows PENDING VERIFICATION hold warning and hides COD due for pending digital transfers", () => {
    for (const method of [
      "EASYPAISA",
      "JAZZCASH",
      "BANK_TRANSFER",
      "RAAST",
    ] as const) {
      const summary = buildOrderSlipPaymentSummary({
        paymentMethod: method,
        paymentStatus: "PENDING_VERIFICATION",
        totalPkr: 9500,
        fulfillmentType: "STORE_PICKUP",
      });

      expect(summary.isCod).toBe(false);
      expect(summary.codAmountDuePkr).toBe(0);
      expect(summary.dispatchBlocked).toBe(true);
      expect(summary.sectionLabel).not.toContain("AMOUNT TO COLLECT");
      expect(summary.statusHeadline).toBe(
        "PENDING VERIFICATION — DO NOT DISPATCH UNTIL VERIFIED",
      );
    }
  });

  it("blocks dispatch when a digital transfer receipt is rejected", () => {
    const summary = buildOrderSlipPaymentSummary({
      paymentMethod: "JAZZCASH",
      paymentStatus: "REJECTED",
      totalPkr: 6000,
      fulfillmentType: "KARACHI_DELIVERY",
    });

    expect(summary.isCod).toBe(false);
    expect(summary.codAmountDuePkr).toBe(0);
    expect(summary.dispatchBlocked).toBe(true);
    expect(summary.statusHeadline).toBe("PAYMENT REJECTED — DO NOT DISPATCH");
  });
});
