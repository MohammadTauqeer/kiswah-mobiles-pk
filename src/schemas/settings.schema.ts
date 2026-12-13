import { z } from "zod";

export const walletAccountInputSchema = z.object({
  accountTitle: z
    .string()
    .trim()
    .min(2, "Account title is required.")
    .max(100),
  accountNumber: z
    .string()
    .trim()
    .min(5, "Mobile or account number is required.")
    .max(60),
  instructions: z.string().trim().max(240).optional().default(""),
});

export const bankRaastAccountInputSchema = z.object({
  bankName: z.string().trim().min(2, "Bank name is required.").max(100),
  accountTitle: z
    .string()
    .trim()
    .min(2, "Account title is required.")
    .max(100),
  accountNumber: z
    .string()
    .trim()
    .min(5, "Bank account number or IBAN is required.")
    .max(60),
  raastId: z.string().trim().min(5, "Raast ID is required.").max(60),
  instructions: z.string().trim().max(240).optional().default(""),
});

export const paymentAccountsInputSchema = z.object({
  easypaisa: walletAccountInputSchema,
  jazzcash: walletAccountInputSchema,
  bankTransfer: bankRaastAccountInputSchema,
});

export const updateStoreSettingsSchema = z
  .object({
    storeName: z.string().trim().min(2).max(100),
    shopAddress: z.string().trim().min(10).max(240),
    supportPhone: z.string().trim().min(7).max(30),
    supportEmail: z.string().trim().email(),
    karachiDeliveryFeePkr: z.number().int().min(0).max(10000),
    supportedKarachiZones: z
      .array(z.string().trim().min(2).max(80))
      .min(1, "At least one Karachi delivery zone must remain active."),
    paymentAccounts: paymentAccountsInputSchema.optional(),
    bankTransferDetails: z.string().trim().min(5).max(500).optional(),
    raastDetails: z.string().trim().min(5).max(500).optional(),
    easypaisaDetails: z.string().trim().min(5).max(500).optional(),
    jazzcashDetails: z.string().trim().min(5).max(500).optional(),
  })
  .superRefine((data, ctx) => {
    const hasLegacyDetails =
      Boolean(data.bankTransferDetails) &&
      Boolean(data.raastDetails) &&
      Boolean(data.easypaisaDetails) &&
      Boolean(data.jazzcashDetails);

    if (!data.paymentAccounts && !hasLegacyDetails) {
      ctx.addIssue({
        code: "custom",
        path: ["paymentAccounts"],
        message:
          "Provide structured paymentAccounts or all four payment instruction strings.",
      });
    }
  });
export type UpdateStoreSettingsInput = z.infer<typeof updateStoreSettingsSchema>;

export const couponInputSchema = z
  .object({
    code: z
      .string()
      .trim()
      .min(2)
      .max(40)
      .transform((v) => v.toUpperCase()),
    discountType: z.enum(["PERCENTAGE", "FIXED_PKR"]),
    discountValue: z.number().int().min(1),
    minOrderPkr: z.number().int().min(0).default(0),
    maxDiscountPkr: z.number().int().min(1).nullable().optional(),
    startsAt: z.coerce.date().nullable().optional(),
    expiresAt: z.coerce.date().nullable().optional(),
    usageLimit: z.number().int().min(1).nullable().optional(),
    isActive: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    if (data.discountType === "PERCENTAGE" && data.discountValue > 90) {
      ctx.addIssue({
        code: "custom",
        path: ["discountValue"],
        message: "Percentage discount cannot exceed 90%.",
      });
    }
  });
export type CouponInput = z.infer<typeof couponInputSchema>;

export const faqInputSchema = z.object({
  category: z.string().trim().min(2).max(80),
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(10).max(2000),
  sortOrder: z.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});
export type FaqInput = z.infer<typeof faqInputSchema>;
