import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { OrderService } from "@/services/order.service";
import { StoreSettingsService } from "@/services/settings.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "ORDER_MANAGER"]);
    const { id } = await context.params;

    const [order, settings] = await Promise.all([
      OrderService.getAdminOrderById(id),
      StoreSettingsService.getPublicSettings(),
    ]);

    if (!order) {
      return NextResponse.json(
        { code: "NOT_FOUND", message: "Order not found." },
        { status: 404 },
      );
    }

    const codAmountDuePkr =
      order.paymentMethod === "COD"
        ? order.totalPkr
        : order.paymentStatus === "VERIFIED"
          ? 0
          : order.totalPkr;

    return NextResponse.json(
      {
        slip: {
          orderNumber: order.orderNumber,
          createdAt: order.createdAt,
          originStoreName: settings.storeName,
          originShopAddress: settings.shopAddress,
          originSupportPhone: settings.supportPhone,
          fulfillmentType: order.fulfillmentType,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          karachiZone: order.karachiZone,
          deliveryAddress: order.deliveryAddress,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          transactionId: order.transactionId,
          status: order.status,
          items: order.items,
          subtotalPkr: order.subtotalPkr,
          discountPkr: order.discountPkr,
          deliveryFeePkr: order.deliveryFeePkr,
          totalPkr: order.totalPkr,
          codAmountDuePkr,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    return handleAdminApiError(error, "Unable to generate order slip.");
  }
}
