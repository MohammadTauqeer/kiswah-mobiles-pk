import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { SectionHeader } from "@/components/storefront/SectionHeader";
import type { CategoryDTO } from "@/services/category.service";

interface FeaturedCategoriesProps {
  categories: CategoryDTO[];
}

export function FeaturedCategories({
  categories,
}: FeaturedCategoriesProps): React.ReactElement {
  const display = categories.filter((c) => c.isFeatured).slice(0, 6);

  return (
    <section
      aria-labelledby="featured-categories-heading"
      className="mx-auto max-w-7xl px-4 py-7 sm:px-6"
    >
      <SectionHeader
        headingId="featured-categories-heading"
        prefix="Shop From"
        highlight="Top Categories"
        href="/products"
        linkLabel="View All"
      />

      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
        {display.map((cat) => (
          <Link
            key={cat.id}
            href={`/category/${cat.slug}`}
            className="group flex flex-col items-center text-center focus-visible:outline-none"
          >
            <div className="relative flex size-28 items-center justify-center overflow-hidden rounded-full border border-border bg-stage p-4 transition-all duration-200 group-hover:border-[#10B981] group-hover:ring-4 group-hover:ring-[#10B981]/20 group-hover:shadow-[0_0_28px_rgba(16,185,129,0.28)] group-focus-visible:ring-4 group-focus-visible:ring-[#10B981]/40 dark:bg-gradient-to-b dark:from-[#18181F] dark:to-[#111116] sm:size-32 md:size-36">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.12),transparent_70%)] opacity-80 transition-opacity duration-300 group-hover:opacity-100 dark:bg-[radial-gradient(circle,rgba(109,40,217,0.18),transparent_70%)]"
              />
              <div className="relative h-full w-full">
                <Image
                  src={cat.imageUrl ?? "/seed-images/category-smartphones.webp"}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 112px, 144px"
                  className="object-contain transition-transform duration-300 group-hover:scale-110"
                />
              </div>
            </div>

            <h3 className="mt-3 text-sm font-semibold text-foreground transition-colors group-hover:text-[#059669] dark:group-hover:text-[#10B981]">
              {cat.name}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {cat.productCount} products
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
