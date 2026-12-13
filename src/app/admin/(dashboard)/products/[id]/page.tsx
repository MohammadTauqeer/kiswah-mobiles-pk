import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import * as React from "react";
import { AdminForbiddenView } from "@/components/admin/AdminForbiddenView";
import { ProductForm } from "@/components/admin/ProductForm";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";
import { BrandService } from "@/services/brand.service";
import { CategoryService } from "@/services/category.service";
import { ProductService } from "@/services/product.service";

export const metadata: Metadata = {
  title: "Edit Product",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "CATALOG_MANAGER") {
    return <AdminForbiddenView requiredRoles="SUPER_ADMIN or CATALOG_MANAGER" />;
  }

  const { id } = await params;
  const [product, categories, brands] = await Promise.all([
    ProductService.getProductById(id),
    CategoryService.listAllCategories(),
    BrandService.listAllBrands(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/products"
          className="inline-block text-xs font-medium text-[#A1A1AA] hover:text-[#10B981]"
        >
          ← Back to Products
        </Link>
        <Link
          href={`/products/${product.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-[#A78BFA] hover:text-[#10B981]"
        >
          Preview on Storefront →
        </Link>
      </div>
      <ProductForm
        mode="edit"
        categories={categories}
        brands={brands}
        initialProduct={product}
      />
    </div>
  );
}
