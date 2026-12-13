import { DiscountType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { couponInputSchema, type CouponInput } from "@/schemas/settings.schema";
import { AuditService } from "@/services/audit.service";
import type { ServiceActor } from "@/services/category.service";

export interface CouponDTO {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderPkr: number;
  maxDiscountPkr: number | null;
  startsAt: string | null;
  expiresAt: string | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
}

export type CouponValidationResult =
  | {
      valid: true;
      couponId: string;
      code: string;
      discountType: DiscountType;
      discountValue: number;
      discountPkr: number;
    }
  | {
      valid: false;
      reason: string;
    };

function mapCoupon(row: {
  id: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderPkr: number;
  maxDiscountPkr: number | null;
  startsAt: Date | null;
  expiresAt: Date | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
}): CouponDTO {
  return {
    id: row.id,
    code: row.code,
    discountType: row.discountType,
    discountValue: row.discountValue,
    minOrderPkr: row.minOrderPkr,
    maxDiscountPkr: row.maxDiscountPkr,
    startsAt: row.startsAt ? row.startsAt.toISOString() : null,
    expiresAt: row.expiresAt ? row.expiresAt.toISOString() : null,
    usageLimit: row.usageLimit,
    usedCount: row.usedCount,
    isActive: row.isActive,
  };
}

export class CouponService {
  public static async validateCoupon(
    rawCode: string,
    subtotalPkr: number,
    tx?: Prisma.TransactionClient,
  ): Promise<CouponValidationResult> {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      return { valid: false, reason: "Please enter a promo code." };
    }

    const client = tx ?? prisma;
    const coupon = await client.coupon.findUnique({ where: { code } });

    if (!coupon || !coupon.isActive) {
      return { valid: false, reason: "Promo code is invalid or inactive." };
    }

    const now = new Date();
    if (coupon.startsAt && coupon.startsAt > now) {
      return { valid: false, reason: "Promo code is not active yet." };
    }

    if (coupon.expiresAt && coupon.expiresAt < now) {
      return { valid: false, reason: "Promo code has expired." };
    }

    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      return { valid: false, reason: "Promo code usage limit reached." };
    }

    if (subtotalPkr < coupon.minOrderPkr) {
      return {
        valid: false,
        reason: `Minimum order subtotal of Rs. ${coupon.minOrderPkr.toLocaleString("en-US")} is required for ${coupon.code}.`,
      };
    }

    let discountPkr =
      coupon.discountType === "PERCENTAGE"
        ? Math.round((subtotalPkr * coupon.discountValue) / 100)
        : coupon.discountValue;

    if (coupon.maxDiscountPkr !== null && discountPkr > coupon.maxDiscountPkr) {
      discountPkr = coupon.maxDiscountPkr;
    }

    discountPkr = Math.max(0, Math.min(discountPkr, subtotalPkr));

    return {
      valid: true,
      couponId: coupon.id,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountPkr,
    };
  }

  public static async listCoupons(): Promise<CouponDTO[]> {
    const rows = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map(mapCoupon);
  }

  public static async createCoupon(
    rawInput: CouponInput,
    actor: ServiceActor,
  ): Promise<CouponDTO> {
    const data = couponInputSchema.parse(rawInput);

    const created = await prisma.$transaction(async (tx) => {
      const coupon = await tx.coupon.create({
        data: {
          code: data.code,
          discountType: data.discountType,
          discountValue: data.discountValue,
          minOrderPkr: data.minOrderPkr,
          maxDiscountPkr: data.maxDiscountPkr ?? null,
          startsAt: data.startsAt ?? null,
          expiresAt: data.expiresAt ?? null,
          usageLimit: data.usageLimit ?? null,
          isActive: data.isActive,
        },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "COUPON_CREATED",
          entityType: "Coupon",
          entityId: coupon.id,
          summary: `Created coupon ${coupon.code}`,
        },
        tx,
      );

      return coupon;
    });

    return mapCoupon(created);
  }

  public static async updateCoupon(
    id: string,
    rawInput: Partial<CouponInput>,
    actor: ServiceActor,
  ): Promise<CouponDTO> {
    const data = couponInputSchema.partial().parse(rawInput);

    const updated = await prisma.$transaction(async (tx) => {
      const coupon = await tx.coupon.update({
        where: { id },
        data,
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "COUPON_UPDATED",
          entityType: "Coupon",
          entityId: coupon.id,
          summary: `Updated coupon ${coupon.code}`,
        },
        tx,
      );

      return coupon;
    });

    return mapCoupon(updated);
  }

  public static async deleteCoupon(
    id: string,
    actor: ServiceActor,
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      const coupon = await tx.coupon.delete({ where: { id } });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "COUPON_DELETED",
          entityType: "Coupon",
          entityId: id,
          summary: `Deleted coupon ${coupon.code}`,
        },
        tx,
      );
    });
  }
}
