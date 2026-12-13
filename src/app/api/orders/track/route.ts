import { NextRequest, NextResponse } from "next/server";
import { trackOrderSchema } from "@/schemas/order.schema";
import { OrderService } from "@/services/order.service";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const orderNumber = request.nextUrl.searchParams.get("orderNumber") ?? "";
    const phone = request.nextUrl.searchParams.get("phone") ?? "";

    const parsed = trackOrderSchema.safeParse({ orderNumber, phone });
    if (!parsed.success) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ??
            "Provide a valid Order ID (KSW-2026-0001) and Pakistani mobile number.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const order = await OrderService.trackOrder(parsed.data);
    if (!order) {
      return NextResponse.json(
        {
          code: "NOT_FOUND",
          message:
            "No matching order was found for that Order ID and phone number.",
        },
        { status: 404 },
      );
    }

    return NextResponse.json(order, { status: 200 });
  } catch {
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Unable to look up order status." },
      { status: 500 },
    );
  }
}
