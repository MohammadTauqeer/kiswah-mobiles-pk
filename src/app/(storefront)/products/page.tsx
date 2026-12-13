import type { Metadata } from "next";
import * as React from "react";
import { CatalogResultsView } from "@/components/storefront/CatalogResultsView";
import { productSearchQuerySchema } from "@/schemas/catalog.schema";
import { BrandService } from "@/services/brand.service";
import { CategoryService } from "@/services/category.service";
import { ProductService } from "@/services/product.service";

export const dynamic = "force-dynamic";

type SearchParamsInput = Promise<Record<string, string | string[] | undefined>>;

function pickFirst(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParamsInput;
}): Promise<Metadata> {
  const sp = await searchParams;
  const q = pickFirst(sp.q);
  const flash = pickFirst(sp.flashDeal) === "true";

  const title = q
    ? `Search: "${q}"`
    : flash
      ? "Flash Deals & Best PKR Offers"
      : "All Electronics & Mobile Accessories";

  return {
    title,
    description:
      "Filter 216+ genuine PTA-approved smartphones, wireless earbuds, GaN fast chargers, power banks, smartwatches, and cases in Karachi.",
  };
}

export default async function ProductsCatalogPage({
  searchParams,
}: {
  searchParams: SearchParamsInput;
}): Promise<React.ReactElement> {
  const sp = await searchParams;

  const record: Record<string, string | undefined> = {
    q: pickFirst(sp.q),
    category: pickFirst(sp.category),
    brand: pickFirst(sp.brand),
    minPrice: pickFirst(sp.minPrice),
    maxPrice: pickFirst(sp.maxPrice),
    badge: pickFirst(sp.badge),
    inStock: pickFirst(sp.inStock),
    featured: pickFirst(sp.featured),
    flashDeal: pickFirst(sp.flashDeal),
    sort: pickFirst(sp.sort),
    page: pickFirst(sp.page),
  };

  const parsedQuery = productSearchQuerySchema.safeParse({
    ...record,
    limit: 24,
  });

  const safeQuery = parsedQuery.success
    ? parsedQuery.data
    : productSearchQuerySchema.parse({ limit: 24 });

  const [categories, brands, catalog] = await Promise.all([
    CategoryService.listActiveCategories(),
    BrandService.listActiveBrands(),
    ProductService.searchProducts(safeQuery),
  ]);

  const heading = safeQuery.q
    ? `Search Results for "${safeQuery.q}"`
    : safeQuery.flashDeal
      ? "Flash Deals"
      : "All Genuine Products";

  return (
    <CatalogResultsView
      title={heading}
      description="100% original electronics & accessories with official warranty, Karachi flat Rs. 500 delivery, and Rs. 0 Korangi Crossing pickup."
      basePath="/products"
      categories={categories}
      brands={brands}
      catalog={catalog}
      searchParamsRecord={record}
    />
  );
}
