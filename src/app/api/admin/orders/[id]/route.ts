import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { OrderService } from "@/services/order.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "ORDER_MANAGER"]);
    const { id } = await context.params;
    const order = await OrderService.getAdminOrderById(id);

    if (!order) {
      return NextResponse.json(
        { code: "NOT_FOUND", message: "Order not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to fetch order details.");
  }
}
