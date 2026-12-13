import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { updateOrderStatusSchema } from "@/schemas/order.schema";
import { OrderService } from "@/services/order.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "ORDER_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateOrderStatusSchema.parse(body);

    const order = await OrderService.updateOrderStatus(id, parsed, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to update order status.");
  }
}
