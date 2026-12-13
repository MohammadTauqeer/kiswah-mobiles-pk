import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import * as React from "react";
import { AdminForbiddenView } from "@/components/admin/AdminForbiddenView";
import { CodSlipView } from "@/components/admin/CodSlipView";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";
import { OrderService } from "@/services/order.service";
import { StoreSettingsService } from "@/services/settings.service";

export const metadata: Metadata = {
  title: "Printable Order Dispatch Slip",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminOrderSlipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "ORDER_MANAGER") {
    return <AdminForbiddenView requiredRoles="SUPER_ADMIN or ORDER_MANAGER" />;
  }

  const { id } = await params;
  const [order, settings] = await Promise.all([
    OrderService.getAdminOrderById(id),
    StoreSettingsService.getPublicSettings(),
  ]);

  if (!order) {
    notFound();
  }

  return (
    <CodSlipView
      order={order}
      storeName={settings.storeName}
      shopAddress={settings.shopAddress}
      supportPhone={settings.supportPhone}
    />
  );
}
