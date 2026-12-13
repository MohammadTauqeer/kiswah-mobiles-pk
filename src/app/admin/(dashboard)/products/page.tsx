import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";
import { AdminForbiddenView } from "@/components/admin/AdminForbiddenView";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";
import { BrandService } from "@/services/brand.service";
import { CategoryService } from "@/services/category.service";
import { ProductService } from "@/services/product.service";

export const metadata: Metadata = {
  title: "Admin Products",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminProductsPage(): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "CATALOG_MANAGER") {
    return <AdminForbiddenView requiredRoles="SUPER_ADMIN or CATALOG_MANAGER" />;
  }

  const [initialData, categories, brands] = await Promise.all([
    ProductService.listAdminProducts({ page: 1, limit: 25 }),
    CategoryService.listAllCategories(),
    BrandService.listAllBrands(),
  ]);

  return (
    <AdminProductsClient
      initialData={initialData}
      categories={categories}
      brands={brands}
    />
  );
}
