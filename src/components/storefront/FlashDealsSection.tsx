import * as React from "react";
import { ProductCard } from "@/components/storefront/ProductCard";
import { SectionHeader } from "@/components/storefront/SectionHeader";
import type { ProductSummaryDTO } from "@/services/product.service";

interface FlashDealsSectionProps {
  prefix: string;
  highlight: string;
  highlightTone?: "emerald" | "purple";
  badgeLabel?: string;
  href: string;
  products: ProductSummaryDTO[];
  headingId?: string;
}

export function FlashDealsSection({
  prefix,
  highlight,
  highlightTone = "emerald",
  badgeLabel,
  href,
  products,
  headingId,
}: FlashDealsSectionProps): React.ReactElement {
  if (products.length === 0) {
    return <></>;
  }

  return (
    <section
      aria-labelledby={headingId}
      className="mx-auto max-w-7xl px-4 py-7 sm:px-6"
    >
      <SectionHeader
        headingId={headingId}
        prefix={prefix}
        highlight={highlight}
        highlightTone={highlightTone}
        badgeLabel={badgeLabel}
        href={href}
        linkLabel="View All"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
