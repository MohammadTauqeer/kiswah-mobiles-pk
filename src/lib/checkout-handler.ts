import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { checkoutSchema } from "@/schemas/checkout.schema";
import { OrderDomainError, OrderService } from "@/services/order.service";

export async function handleCheckoutPost(request: Request): Promise<NextResponse> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        {
          code: "UNAUTHORIZED",
          message: "Please sign in or create an account to place an order.",
        },
        { status: 401 },
      );
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message: "Invalid checkout request payload.",
        },
        { status: 400 },
      );
    }

    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      const isZoneError =
        Boolean(fieldErrors.city?.length) ||
        Boolean(fieldErrors.karachiZone?.length);

      return NextResponse.json(
        {
          code: isZoneError ? "OUT_OF_DELIVERY_ZONE" : "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ??
            "Please fix the highlighted checkout fields.",
          fieldErrors,
        },
        { status: isZoneError ? 422 : 400 },
      );
    }

    const result = await OrderService.createOrder(parsed.data, user.id);

    return NextResponse.json(result.order, {
      status: result.created ? 201 : 200,
    });
  } catch (error) {
    if (error instanceof OrderDomainError) {
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Unable to complete checkout order." },
      { status: 500 },
    );
  }
}
