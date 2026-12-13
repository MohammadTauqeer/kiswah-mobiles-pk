import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";
import { AdminForbiddenView } from "@/components/admin/AdminForbiddenView";
import { CustomersManager } from "@/components/admin/CustomersManager";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";
import { CustomerService } from "@/services/customer.service";

export const metadata: Metadata = {
  title: "Admin Customers",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage(): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "ORDER_MANAGER") {
    return <AdminForbiddenView requiredRoles="SUPER_ADMIN or ORDER_MANAGER" />;
  }

  const initialCustomers = await CustomerService.listCustomers({
    page: 1,
    limit: 25,
  });

  return <CustomersManager initialCustomers={initialCustomers} />;
}
