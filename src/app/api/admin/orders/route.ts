import { NextRequest, NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { adminOrderFilterSchema } from "@/schemas/order.schema";
import { OrderService } from "@/services/order.service";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "ORDER_MANAGER"]);
    const sp = request.nextUrl.searchParams;

    const rawFilter = {
      status: sp.get("status") && sp.get("status") !== "ALL" ? sp.get("status") : undefined,
      paymentMethod:
        sp.get("paymentMethod") && sp.get("paymentMethod") !== "ALL"
          ? sp.get("paymentMethod")
          : undefined,
      paymentStatus:
        sp.get("paymentStatus") && sp.get("paymentStatus") !== "ALL"
          ? sp.get("paymentStatus")
          : undefined,
      fulfillmentType:
        sp.get("fulfillmentType") && sp.get("fulfillmentType") !== "ALL"
          ? sp.get("fulfillmentType")
          : undefined,
      q: sp.get("q") ?? undefined,
      page: sp.get("page") ?? undefined,
      limit: sp.get("limit") ?? undefined,
    };

    const parsed = adminOrderFilterSchema.parse(rawFilter);
    const result = await OrderService.listAdminOrders(parsed);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to list orders.");
  }
}
