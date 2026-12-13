import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";
import { AdminForbiddenView } from "@/components/admin/AdminForbiddenView";
import { OrderTable } from "@/components/admin/OrderTable";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";
import { OrderService } from "@/services/order.service";

export const metadata: Metadata = {
  title: "Admin Orders & Verification",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "ORDER_MANAGER") {
    return <AdminForbiddenView requiredRoles="SUPER_ADMIN or ORDER_MANAGER" />;
  }

  const sp = await searchParams;
  const initialQuery = sp.q?.trim() ?? "";
  const initialOrders = await OrderService.listAdminOrders({
    q: initialQuery || undefined,
    page: 1,
    limit: 25,
  });

  return <OrderTable initialOrders={initialOrders} initialQuery={initialQuery} />;
}
