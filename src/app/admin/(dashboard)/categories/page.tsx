import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";
import { AdminForbiddenView } from "@/components/admin/AdminForbiddenView";
import { CategoriesManager } from "@/components/admin/CategoriesManager";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";
import { CategoryService } from "@/services/category.service";

export const metadata: Metadata = {
  title: "Admin Categories",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage(): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "CATALOG_MANAGER") {
    return <AdminForbiddenView requiredRoles="SUPER_ADMIN or CATALOG_MANAGER" />;
  }

  const categories = await CategoryService.listAllCategories();
  return <CategoriesManager initialCategories={categories} />;
}
