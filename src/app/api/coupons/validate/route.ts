import { NextResponse } from "next/server";
import { couponValidateSchema } from "@/schemas/checkout.schema";
import { CouponService } from "@/services/coupon.service";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const parsed = couponValidateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message: "Please provide a valid promo code and subtotal.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const result = await CouponService.validateCoupon(
      parsed.data.code,
      parsed.data.subtotalPkr,
    );

    if (!result.valid) {
      return NextResponse.json(
        { code: "UNPROCESSABLE_ENTITY", message: result.reason },
        { status: 422 },
      );
    }

    return NextResponse.json(
      {
        valid: true,
        code: result.code,
        discountType: result.discountType,
        discountValue: result.discountValue,
        discountPkr: result.discountPkr,
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Unable to validate promo code." },
      { status: 500 },
    );
  }
}
