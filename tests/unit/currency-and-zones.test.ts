import { describe, expect, it } from "vitest";
import {
  CURRENCY_CODE,
  CURRENCY_SYMBOL,
  calculateDiscountPercent,
  formatPkr,
  hasActiveDiscount,
} from "@/lib/currency";
import {
  DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  DEFAULT_KARACHI_ZONES,
  SHOP_ADDRESS,
  SHOP_NAME,
  STORE_PICKUP_FEE_PKR,
  calculateDeliveryFeePkr,
  findSupportedKarachiZone,
  isKarachiCity,
  isSupportedKarachiZone,
  validateKarachiDeliveryAddress,
} from "@/lib/karachi-zones";

describe("PKR currency helpers", () => {
  it("exposes PKR code and Rs. symbol constants", () => {
    expect(CURRENCY_CODE).toBe("PKR");
    expect(CURRENCY_SYMBOL).toBe("Rs.");
  });

  it("formats positive, zero, rounded, negative, and non-finite PKR amounts", () => {
    expect(formatPkr(0)).toBe("Rs. 0");
    expect(formatPkr(500)).toBe("Rs. 500");
    expect(formatPkr(12500)).toBe("Rs. 12,500");
    expect(formatPkr(389999.6)).toBe("Rs. 390,000");
    expect(formatPkr(-500)).toBe("-Rs. 500");
    expect(formatPkr(Number.NaN)).toBe("Rs. 0");
    expect(formatPkr(Number.POSITIVE_INFINITY)).toBe("Rs. 0");
  });

  it("calculates integer discount percentage accurately and guards invalid inputs", () => {
    expect(calculateDiscountPercent(10000, 7500)).toBe(25);
    expect(calculateDiscountPercent(15999, 11999)).toBe(25);
    expect(calculateDiscountPercent(5000, 5000)).toBe(0);
    expect(calculateDiscountPercent(5000, 6000)).toBe(0);
    expect(calculateDiscountPercent(0, 0)).toBe(0);
    expect(calculateDiscountPercent(-1000, 500)).toBe(0);
    expect(calculateDiscountPercent(1000, -50)).toBe(0);
    expect(calculateDiscountPercent(Number.NaN, 500)).toBe(0);
  });

  it("identifies active discounts only when compareAtPricePkr strictly exceeds pricePkr", () => {
    expect(hasActiveDiscount(15000, 12000)).toBe(true);
    expect(hasActiveDiscount(12000, 12000)).toBe(false);
    expect(hasActiveDiscount(10000, 12000)).toBe(false);
    expect(hasActiveDiscount(null, 12000)).toBe(false);
    expect(hasActiveDiscount(undefined, 12000)).toBe(false);
    expect(hasActiveDiscount(12000, -10)).toBe(false);
  });
});

describe("Karachi-only delivery vs. Store Pickup zone rules", () => {
  it("defines the physical store address and flat PKR 500 / PKR 0 fee constants", () => {
    expect(SHOP_NAME).toBe("Kiswah-Mobiles.PK");
    expect(SHOP_ADDRESS).toBe(
      "Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi",
    );
    expect(DEFAULT_KARACHI_DELIVERY_FEE_PKR).toBe(500);
    expect(STORE_PICKUP_FEE_PKR).toBe(0);
    expect(DEFAULT_KARACHI_ZONES).toContain("Bhittai Colony");
    expect(DEFAULT_KARACHI_ZONES).toContain("Korangi Crossing");
  });

  it("normalizes Karachi city checks and blocks non-Karachi cities", () => {
    expect(isKarachiCity("Karachi")).toBe(true);
    expect(isKarachiCity("  karachi  ")).toBe(true);
    expect(isKarachiCity("Lahore")).toBe(false);
    expect(isKarachiCity("Islamabad")).toBe(false);
    expect(isKarachiCity("")).toBe(false);
  });

  it("matches supported Karachi zones case-insensitively with whitespace normalization", () => {
    expect(findSupportedKarachiZone("  bhittai   colony ")).toBe("Bhittai Colony");
    expect(findSupportedKarachiZone("KORANGI CROSSING")).toBe("Korangi Crossing");
    expect(isSupportedKarachiZone("DHA")).toBe(true);
    expect(isSupportedKarachiZone("Gulshan-e-Iqbal")).toBe(true);
    expect(isSupportedKarachiZone("Model Town Lahore")).toBe(false);
    expect(findSupportedKarachiZone("   ")).toBeNull();
  });

  it("validates Karachi addresses and politely blocks out-of-city or unsupported zones", () => {
    const validResult = validateKarachiDeliveryAddress({
      city: "  karachi ",
      zone: "korangi crossing",
    });
    expect(validResult).toEqual({
      valid: true,
      normalizedCity: "Karachi",
      matchedZone: "Korangi Crossing",
    });

    const outOfCity = validateKarachiDeliveryAddress({
      city: "Lahore",
      zone: "Bhittai Colony",
    });
    expect(outOfCity.valid).toBe(false);
    if (!outOfCity.valid) {
      expect(outOfCity.reason).toBe("OUT_OF_CITY");
      expect(outOfCity.message).toContain("Karachi");
      expect(outOfCity.message).toContain(SHOP_ADDRESS);
    }

    const unsupportedZone = validateKarachiDeliveryAddress({
      city: "Karachi",
      zone: "Unlisted Outer Highway",
    });
    expect(unsupportedZone.valid).toBe(false);
    if (!unsupportedZone.valid) {
      expect(unsupportedZone.reason).toBe("UNSUPPORTED_ZONE");
      expect(unsupportedZone.message).toContain("Store Pickup");
    }
  });

  it("applies flat PKR 500 for Karachi delivery (never free) and PKR 0 for Store Pickup", () => {
    expect(calculateDeliveryFeePkr("STORE_PICKUP", 500)).toBe(0);
    expect(calculateDeliveryFeePkr("STORE_PICKUP", 1200)).toBe(0);
    expect(calculateDeliveryFeePkr("KARACHI_DELIVERY")).toBe(500);
    expect(calculateDeliveryFeePkr("KARACHI_DELIVERY", 500)).toBe(500);
    expect(calculateDeliveryFeePkr("KARACHI_DELIVERY", 750)).toBe(750);
    expect(calculateDeliveryFeePkr("KARACHI_DELIVERY", -100)).toBe(500);
    expect(calculateDeliveryFeePkr("KARACHI_DELIVERY", Number.NaN)).toBe(500);
  });
});
