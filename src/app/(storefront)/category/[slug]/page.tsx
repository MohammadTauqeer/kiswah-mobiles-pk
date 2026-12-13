import type { Metadata } from "next";
import { notFound } from "next/navigation";
import * as React from "react";
import { CatalogResultsView } from "@/components/storefront/CatalogResultsView";
import { productSearchQuerySchema } from "@/schemas/catalog.schema";
import { BrandService } from "@/services/brand.service";
import { CategoryService } from "@/services/category.service";
import { ProductService } from "@/services/product.service";

export const dynamic = "force-dynamic";

type ParamsInput = Promise<{ slug: string }>;
type SearchParamsInput = Promise<Record<string, string | string[] | undefined>>;

function pickFirst(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
}: {
  params: ParamsInput;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await CategoryService.getCategoryBySlug(slug);
  if (!category) {
    return { title: "Category Not Found" };
  }

  return {
    title: `${category.name} in Karachi`,
    description:
      category.description ??
      `Shop original ${category.name} in PKR with Karachi local delivery & Store Pickup.`,
  };
}

export default async function CategoryCatalogPage({
  params,
  searchParams,
}: {
  params: ParamsInput;
  searchParams: SearchParamsInput;
}): Promise<React.ReactElement> {
  const { slug } = await params;
  const sp = await searchParams;

  const category = await CategoryService.getCategoryBySlug(slug);
  if (!category) {
    notFound();
  }

  const record: Record<string, string | undefined> = {
    q: pickFirst(sp.q),
    brand: pickFirst(sp.brand),
    minPrice: pickFirst(sp.minPrice),
    maxPrice: pickFirst(sp.maxPrice),
    badge: pickFirst(sp.badge),
    inStock: pickFirst(sp.inStock),
    sort: pickFirst(sp.sort),
    page: pickFirst(sp.page),
  };

  const parsedQuery = productSearchQuerySchema.safeParse({
    ...record,
    category: category.slug,
    limit: 24,
  });

  const safeQuery = parsedQuery.success
    ? parsedQuery.data
    : productSearchQuerySchema.parse({ category: category.slug, limit: 24 });

  const [categories, brands, catalog] = await Promise.all([
    CategoryService.listActiveCategories(),
    BrandService.listActiveBrands(),
    ProductService.searchProducts(safeQuery),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: category.name,
        item: `${siteUrl}/category/${category.slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CatalogResultsView
        title={category.name}
        description={
          category.description ??
          `Browse 100% genuine ${category.name} with verified warranty.`
        }
        basePath={`/category/${category.slug}`}
        lockedCategorySlug={category.slug}
        categories={categories}
        brands={brands}
        catalog={catalog}
        searchParamsRecord={record}
      />
    </>
  );
}
