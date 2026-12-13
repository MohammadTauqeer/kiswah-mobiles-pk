import { describe, expect, it } from "vitest";
import {
  isCheckoutRedirectPath,
  sanitizeRedirectPath,
} from "@/lib/auth-redirect";

describe("Customer auth redirect sanitization", () => {
  it("accepts safe relative paths and identifies checkout redirects", () => {
    expect(sanitizeRedirectPath("/checkout")).toBe("/checkout");
    expect(sanitizeRedirectPath("  /checkout?coupon=KISWAH500  ")).toBe(
      "/checkout?coupon=KISWAH500",
    );
    expect(sanitizeRedirectPath("/account")).toBe("/account");

    expect(isCheckoutRedirectPath("/checkout")).toBe(true);
    expect(isCheckoutRedirectPath("/checkout?step=1")).toBe(true);
    expect(isCheckoutRedirectPath("/account")).toBe(false);
    expect(isCheckoutRedirectPath(null)).toBe(false);
  });

  it("rejects external URLs, protocol-relative URLs, and empty values", () => {
    expect(sanitizeRedirectPath("https://evil.example/phish")).toBeNull();
    expect(sanitizeRedirectPath("//evil.example/phish")).toBeNull();
    expect(sanitizeRedirectPath("/\\evil.example")).toBeNull();
    expect(sanitizeRedirectPath("")).toBeNull();
    expect(sanitizeRedirectPath(null)).toBeNull();
    expect(sanitizeRedirectPath(undefined)).toBeNull();
  });
});
