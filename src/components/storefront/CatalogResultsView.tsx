import { PackageOpen } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { FilterSidebar } from "@/components/storefront/FilterSidebar";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/button";
import type { BrandDTO } from "@/services/brand.service";
import type { CategoryDTO } from "@/services/category.service";
import type { PaginatedProductsDTO } from "@/services/product.service";

interface CatalogResultsViewProps {
  title: string;
  description: string;
  basePath: string;
  lockedCategorySlug?: string;
  categories: CategoryDTO[];
  brands: BrandDTO[];
  catalog: PaginatedProductsDTO;
  searchParamsRecord: Record<string, string | undefined>;
}

function buildPageHref(
  basePath: string,
  searchParamsRecord: Record<string, string | undefined>,
  targetPage: number,
): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(searchParamsRecord)) {
    if (v && k !== "page") {
      params.set(k, v);
    }
  }
  if (targetPage > 1) {
    params.set("page", String(targetPage));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function CatalogResultsView({
  title,
  description,
  basePath,
  lockedCategorySlug,
  categories,
  brands,
  catalog,
  searchParamsRecord,
}: CatalogResultsViewProps): React.ReactElement {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
        <p className="mt-2 text-xs font-medium text-[#059669] dark:text-[#10B981]">
          Showing {catalog.items.length} of {catalog.total} genuine product(s)
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[270px_1fr]">
        <FilterSidebar
          categories={categories}
          brands={brands}
          lockedCategorySlug={lockedCategorySlug}
        />

        <div>
          {catalog.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-16 text-center">
              <PackageOpen
                className="size-12 text-[#6D28D9]"
                aria-hidden="true"
              />
              <h2 className="mt-4 text-lg font-semibold text-foreground">
                No matching products found
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
                Try broadening your PKR price range, clearing the search query,
                or resetting authenticity filters.
              </p>
              <Button asChild className="mt-6">
                <Link href={basePath}>Reset Filters</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {catalog.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {catalog.totalPages > 1 && (
                <nav
                  aria-label="Catalog pagination"
                  className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
                >
                  <p className="text-xs text-muted-foreground">
                    Page {catalog.page} of {catalog.totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    {catalog.page > 1 && (
                      <Button asChild variant="outline" size="sm">
                        <Link
                          href={buildPageHref(
                            basePath,
                            searchParamsRecord,
                            catalog.page - 1,
                          )}
                        >
                          Previous
                        </Link>
                      </Button>
                    )}

                    {Array.from(
                      { length: catalog.totalPages },
                      (_, idx) => idx + 1,
                    )
                      .filter(
                        (p) =>
                          p === 1 ||
                          p === catalog.totalPages ||
                          Math.abs(p - catalog.page) <= 1,
                      )
                      .map((pageNumber) => (
                        <Button
                          key={pageNumber}
                          asChild
                          variant={
                            pageNumber === catalog.page ? "default" : "outline"
                          }
                          size="sm"
                        >
                          <Link
                            href={buildPageHref(
                              basePath,
                              searchParamsRecord,
                              pageNumber,
                            )}
                          >
                            {pageNumber}
                          </Link>
                        </Button>
                      ))}

                    {catalog.page < catalog.totalPages && (
                      <Button asChild variant="outline" size="sm">
                        <Link
                          href={buildPageHref(
                            basePath,
                            searchParamsRecord,
                            catalog.page + 1,
                          )}
                        >
                          Next
                        </Link>
                      </Button>
                    )}
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
