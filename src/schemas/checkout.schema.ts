import { z } from "zod";
import { SHOP_ADDRESS, isKarachiCity } from "@/lib/karachi-zones";
import { pakistaniPhoneRegex } from "@/schemas/auth.schema";

export const fulfillmentTypeSchema = z.enum(["KARACHI_DELIVERY", "STORE_PICKUP"]);
export type FulfillmentTypeInput = z.infer<typeof fulfillmentTypeSchema>;

export const paymentMethodSchema = z.enum([
  "COD",
  "BANK_TRANSFER",
  "RAAST",
  "EASYPAISA",
  "JAZZCASH",
]);
export type PaymentMethodInput = z.infer<typeof paymentMethodSchema>;

export const TRANSACTION_ID_MIN_LENGTH = 10;
export const TRANSACTION_ID_MAX_LENGTH = 20;
export const SAFE_RECEIPT_PATH_REGEX = /^\/uploads\/receipts\/[a-zA-Z0-9._-]+$/;

const TRANSACTION_ID_CHAR_REGEX = /^[A-Za-z0-9][A-Za-z0-9-]{8,18}[A-Za-z0-9]$/;
const DUMMY_TRANSACTION_WORD_REGEX =
  /test|dummy|fake|sample|asdf|qwerty|invalid|none|null|demo|example|placeholder|xxxx/i;
const REPEATING_CHUNK_REGEX = /^(.{1,3})\1{3,}$/;
const ASCENDING_DIGITS = "01234567890123456789";
const DESCENDING_DIGITS = "98765432109876543210";

export interface TransactionIdValidationResult {
  valid: boolean;
  normalized: string;
  message?: string;
}

/**
 * Validates Easypaisa, JazzCash, Raast, and Bank Transfer Transaction IDs / TIDs:
 * - 10 to 20 alphanumeric/hyphen characters
 * - At least 6 numeric digits
 * - Rejects dummy/sequential/repeated strings like "1234", "test", "1234567890", or "0000000000"
 */
export function validateTransactionId(
  rawValue: string | undefined | null,
): TransactionIdValidationResult {
  const normalized = (rawValue ?? "").trim();

  if (normalized.length === 0) {
    return {
      valid: false,
      normalized,
      message:
        "Please enter your Transaction ID / TID (10 to 20 characters, e.g., 9482019482 or FT260419827361).",
    };
  }

  if (
    normalized.length < TRANSACTION_ID_MIN_LENGTH ||
    normalized.length > TRANSACTION_ID_MAX_LENGTH
  ) {
    return {
      valid: false,
      normalized,
      message:
        "Transaction ID / TID must be 10 to 20 characters matching Easypaisa, JazzCash, Raast, or bank reference formats.",
    };
  }

  if (
    !TRANSACTION_ID_CHAR_REGEX.test(normalized) ||
    normalized.includes("--")
  ) {
    return {
      valid: false,
      normalized,
      message:
        "Transaction ID / TID may only contain letters, numbers, and single hyphens (10 to 20 characters).",
    };
  }

  if (DUMMY_TRANSACTION_WORD_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      message:
        "Please enter a genuine Easypaisa, JazzCash, Raast, or bank Transaction ID (placeholder/test strings are not accepted).",
    };
  }

  const alnum = normalized.replace(/-/g, "");
  const digitsOnly = alnum.replace(/\D/g, "");

  if (digitsOnly.length < 6) {
    return {
      valid: false,
      normalized,
      message:
        "Transaction ID / TID must include at least 6 digits from your payment receipt.",
    };
  }

  const distinctChars = new Set(alnum.toLowerCase()).size;
  if (
    distinctChars < 3 ||
    REPEATING_CHUNK_REGEX.test(alnum.toLowerCase()) ||
    (digitsOnly.length === alnum.length &&
      (ASCENDING_DIGITS.includes(digitsOnly) ||
        DESCENDING_DIGITS.includes(digitsOnly)))
  ) {
    return {
      valid: false,
      normalized,
      message:
        "Transaction ID / TID appears invalid or sequential. Please enter the exact TID shown on your receipt.",
    };
  }

  return { valid: true, normalized };
}

export const checkoutItemSchema = z.object({
  variantId: z.string().cuid("Invalid product variant."),
  quantity: z.number().int().min(1, "Quantity must be at least 1.").max(50),
});

export const checkoutSchema = z
  .object({
    idempotencyKey: z.string().uuid("Invalid checkout idempotency key."),
    fulfillmentType: fulfillmentTypeSchema,
    customerName: z
      .string()
      .trim()
      .min(2, "Full name is required.")
      .max(80),
    customerPhone: z
      .string()
      .trim()
      .regex(
        pakistaniPhoneRegex,
        "Enter a valid Pakistani mobile number (e.g., 03001234567 or +923001234567).",
      ),
    customerEmail: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .optional()
      .or(z.literal("")),
    city: z.string().trim().min(2, "City is required.").max(60),
    karachiZone: z.string().trim().max(80).optional(),
    streetAddress: z.string().trim().max(300).optional(),
    customerNotes: z.string().trim().max(400).optional(),
    paymentMethod: paymentMethodSchema,
    transactionId: z.string().trim().max(120).optional(),
    paymentReceiptUrl: z
      .string()
      .trim()
      .max(400)
      .optional()
      .or(z.literal("")),
    couponCode: z.string().trim().max(40).optional(),
    items: z.array(checkoutItemSchema).min(1, "Your cart is empty."),
  })
  .superRefine((data, ctx) => {
    if (data.fulfillmentType === "KARACHI_DELIVERY") {
      if (!isKarachiCity(data.city)) {
        ctx.addIssue({
          code: "custom",
          path: ["city"],
          message: `Delivery is strictly limited to Karachi supported zones (flat Rs. 500). For other cities, please choose Rs. 0 Store Pickup at ${SHOP_ADDRESS}.`,
        });
      }

      if (!data.karachiZone || data.karachiZone.trim().length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["karachiZone"],
          message:
            "Please select your Karachi delivery area (e.g., Bhittai Colony or Korangi Crossing).",
        });
      }

      if (!data.streetAddress || data.streetAddress.trim().length < 5) {
        ctx.addIssue({
          code: "custom",
          path: ["streetAddress"],
          message: "Please provide your full street / house / shop address in Karachi.",
        });
      }
    }

    if (data.paymentMethod !== "COD") {
      const txCheck = validateTransactionId(data.transactionId);
      if (!txCheck.valid) {
        ctx.addIssue({
          code: "custom",
          path: ["transactionId"],
          message:
            txCheck.message ??
            "Please enter a valid 10 to 20 character Transaction ID / TID.",
        });
      }

      const trimmedReceipt = data.paymentReceiptUrl?.trim() ?? "";
      if (trimmedReceipt.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["paymentReceiptUrl"],
          message:
            "Payment receipt screenshot is required for all Easypaisa, JazzCash, and Bank Transfer orders.",
        });
      } else if (
        !SAFE_RECEIPT_PATH_REGEX.test(trimmedReceipt) ||
        trimmedReceipt.endsWith("/.gitkeep")
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["paymentReceiptUrl"],
          message: "Invalid payment receipt upload path.",
        });
      }
    }
  });

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const couponValidateSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Enter a promo code.")
    .max(40)
    .transform((v) => v.toUpperCase()),
  subtotalPkr: z.number().int().min(1),
});

export type CouponValidateInput = z.infer<typeof couponValidateSchema>;
