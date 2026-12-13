import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import * as React from "react";
import { AdminForbiddenView } from "@/components/admin/AdminForbiddenView";
import { ProductForm } from "@/components/admin/ProductForm";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";
import { BrandService } from "@/services/brand.service";
import { CategoryService } from "@/services/category.service";

export const metadata: Metadata = {
  title: "Create Product",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminNewProductPage(): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "CATALOG_MANAGER") {
    return <AdminForbiddenView requiredRoles="SUPER_ADMIN or CATALOG_MANAGER" />;
  }

  const [categories, brands] = await Promise.all([
    CategoryService.listAllCategories(),
    BrandService.listAllBrands(),
  ]);

  return (
    <div className="space-y-4">
      <Link
        href="/admin/products"
        className="inline-block text-xs font-medium text-[#A1A1AA] hover:text-[#10B981]"
      >
        ← Back to Products
      </Link>
      <ProductForm mode="create" categories={categories} brands={brands} />
    </div>
  );
}
