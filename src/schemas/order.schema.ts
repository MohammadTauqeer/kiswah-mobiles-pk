import { z } from "zod";
import { pakistaniPhoneRegex } from "@/schemas/auth.schema";
import {
  fulfillmentTypeSchema,
  paymentMethodSchema,
} from "@/schemas/checkout.schema";

export const orderStatusSchema = z.enum([
  "PENDING",
  "CONFIRMED",
  "PACKED",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
]);
export type OrderStatusInput = z.infer<typeof orderStatusSchema>;

export const paymentVerificationStatusSchema = z.enum([
  "NOT_REQUIRED",
  "PENDING_VERIFICATION",
  "VERIFIED",
  "REJECTED",
]);
export type PaymentVerificationStatusInput = z.infer<
  typeof paymentVerificationStatusSchema
>;

export const trackOrderSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^KSW-\d{4}-\d{4,}$/, "Order ID must follow the KSW-2026-0001 format."),
  phone: z
    .string()
    .trim()
    .regex(
      pakistaniPhoneRegex,
      "Enter the Pakistani mobile number used at checkout (e.g., 03001234567).",
    ),
});
export type TrackOrderInput = z.infer<typeof trackOrderSchema>;

export const verifyPaymentSchema = z.object({
  decision: z.enum(["VERIFIED", "REJECTED"]),
  note: z.string().trim().max(240).optional(),
});
export type VerifyPaymentInput = z.infer<typeof verifyPaymentSchema>;

export const updateOrderStatusSchema = z.object({
  nextStatus: orderStatusSchema,
});
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export const adminOrderFilterSchema = z.object({
  status: orderStatusSchema.optional(),
  paymentMethod: paymentMethodSchema.optional(),
  paymentStatus: paymentVerificationStatusSchema.optional(),
  fulfillmentType: fulfillmentTypeSchema.optional(),
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
});
export type AdminOrderFilterInput = z.infer<typeof adminOrderFilterSchema>;
