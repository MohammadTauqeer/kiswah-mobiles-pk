import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { couponInputSchema } from "@/schemas/settings.schema";
import { CouponService } from "@/services/coupon.service";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const coupons = await CouponService.listCoupons();
    return NextResponse.json({ coupons }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to list coupons.");
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const body: unknown = await request.json();
    const parsed = couponInputSchema.parse(body);

    const coupon = await CouponService.createCoupon(parsed, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to create coupon.");
  }
}
