import { z } from "zod";
import { isKarachiCity } from "@/lib/karachi-zones";

export const pakistaniPhoneRegex = /^(?:\+92|0)3\d{9}$/;

export const userRoleSchema = z.enum([
  "CUSTOMER",
  "ORDER_MANAGER",
  "CATALOG_MANAGER",
  "SUPER_ADMIN",
]);

export type UserRoleInput = z.infer<typeof userRoleSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name must not exceed 80 characters."),
  email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(
      pakistaniPhoneRegex,
      "Enter a valid Pakistani mobile number (e.g., 03001234567 or +923001234567).",
    ),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(100, "Password must not exceed 100 characters."),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const updateUserRoleSchema = z.object({
  role: userRoleSchema,
  isActive: z.boolean().optional(),
});

export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;

export const customerAddressSchema = z
  .object({
    label: z.string().trim().min(2).max(40),
    recipientName: z.string().trim().min(2).max(80),
    phone: z
      .string()
      .trim()
      .regex(
        pakistaniPhoneRegex,
        "Enter a valid Pakistani mobile number (e.g., 03001234567).",
      ),
    city: z.string().trim().min(2).max(40),
    karachiZone: z.string().trim().min(2, "Select a Karachi delivery zone.").max(80),
    streetAddress: z
      .string()
      .trim()
      .min(5, "Please enter a complete Karachi street address.")
      .max(250),
    isDefault: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    if (!isKarachiCity(data.city)) {
      ctx.addIssue({
        code: "custom",
        path: ["city"],
        message: "Saved delivery addresses are currently supported for Karachi only.",
      });
    }
  });

export type CustomerAddressInput = z.infer<typeof customerAddressSchema>;
