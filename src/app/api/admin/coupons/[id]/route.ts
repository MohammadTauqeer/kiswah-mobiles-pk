import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { couponInputSchema } from "@/schemas/settings.schema";
import { CouponService } from "@/services/coupon.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = couponInputSchema.partial().parse(body);

    const coupon = await CouponService.updateCoupon(id, parsed, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ coupon }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to update coupon.");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    await CouponService.deleteCoupon(id, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to delete coupon.");
  }
}
