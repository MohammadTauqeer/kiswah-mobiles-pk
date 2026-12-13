"use client";

import { CheckCircle2, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { useCart } from "@/components/storefront/CartProvider";
import { Button } from "@/components/ui/button";
import { formatPkr } from "@/lib/currency";
import type { ProductSummaryDTO } from "@/services/product.service";

interface ProductCardProps {
  product: ProductSummaryDTO;
}

export function ProductCard({
  product,
}: ProductCardProps): React.ReactElement {
  const { addItem } = useCart();
  const isOutOfStock = product.totalStock <= 0 || !product.defaultVariantId;
  const hasCompareAt =
    product.compareAtPricePkr !== null &&
    product.compareAtPricePkr > product.pricePkr;
  const savingsPkr = hasCompareAt
    ? (product.compareAtPricePkr ?? product.pricePkr) - product.pricePkr
    : 0;

  function handleQuickAdd(): void {
    if (!product.defaultVariantId || isOutOfStock) {
      return;
    }

    addItem({
      productId: product.id,
      productSlug: product.slug,
      productTitle: product.title,
      variantId: product.defaultVariantId,
      variantName: "Default Option",
      sku: product.slug.toUpperCase().slice(0, 18),
      unitPricePkr: product.pricePkr,
      compareAtPricePkr: product.compareAtPricePkr,
      imageUrl: product.primaryImageUrl,
      maxStock: product.totalStock,
    });
  }

  return (
    <article className="emerald-hover-surface group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_3px_rgba(9,9,11,0.04)] dark:shadow-none">
      {/* Elevated Product Image Stage */}
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-stage p-4 sm:aspect-square"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#6D28D9]/8 via-transparent to-[#10B981]/10 blur-2xl transition-opacity duration-300 group-hover:opacity-100 dark:from-[#6D28D9]/15 dark:to-[#10B981]/15"
        />

        <div className="relative h-full w-full">
          <Image
            src={product.primaryImageUrl}
            alt={product.primaryImageAlt}
            fill
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 33vw, 20vw"
            className="object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        {/* Top-Right Emerald Discount Ribbon */}
        {product.discountPercent > 0 && (
          <div className="absolute top-0 right-0 z-10 rounded-bl-xl bg-[#10B981] px-2.5 py-1.5 text-center leading-none text-white shadow-md dark:text-[#09090B]">
            <span className="block text-xs font-extrabold">
              {product.discountPercent}%
            </span>
            <span className="mt-0.5 block text-[10px] font-bold tracking-wider uppercase">
              OFF
            </span>
          </div>
        )}

        {/* Minimal Top-Left PTA / Flash Indicator */}
        {product.isPtaApproved ? (
          <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 rounded-full border border-[#10B981]/40 bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#047857] shadow-xs backdrop-blur-sm dark:bg-[#09090B]/85 dark:text-[#34D399]">
            <CheckCircle2 className="size-3" aria-hidden="true" />
            PTA
          </span>
        ) : product.isFlashDeal ? (
          <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center rounded-full border border-[#6D28D9]/50 bg-[#6D28D9]/90 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
            Flash
          </span>
        ) : null}
      </Link>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 min-h-[2.5rem] text-[13px] leading-snug font-semibold text-foreground transition-colors group-hover:text-[#059669] dark:group-hover:text-[#10B981] sm:text-sm"
        >
          {product.title}
        </Link>

        {/* Bold PKR Price + Strikethrough Compare-At */}
        <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
          <span className="font-mono text-sm font-bold text-foreground sm:text-base">
            {formatPkr(product.pricePkr)}
          </span>
          {hasCompareAt && product.compareAtPricePkr !== null && (
            <span className="font-mono text-xs text-text-tertiary line-through">
              {formatPkr(product.compareAtPricePkr)}
            </span>
          )}
        </div>

        {/* Subtle Divider */}
        <div className="my-2.5 h-px bg-border" />

        {/* Emerald Savings Line / Stock Fallback */}
        <div className="flex items-center justify-between gap-2">
          {savingsPkr > 0 ? (
            <p className="font-mono text-xs font-semibold text-[#059669] dark:text-[#10B981]">
              Save - {formatPkr(savingsPkr)}
            </p>
          ) : (
            <p
              className={`text-xs font-medium ${
                isOutOfStock
                  ? "text-[#DC2626] dark:text-[#EF4444]"
                  : product.totalStock <= 5
                    ? "text-[#D97706] dark:text-[#F59E0B]"
                    : "text-[#059669] dark:text-[#34D399]"
              }`}
            >
              {isOutOfStock
                ? "Out of Stock"
                : product.totalStock <= 5
                  ? `Only ${product.totalStock} left`
                  : "Original Sealed"}
            </p>
          )}
          <span className="truncate text-[11px] font-medium text-muted-foreground">
            {product.brand.name}
          </span>
        </div>

        {/* Quick Add-to-Cart Action */}
        <div className="mt-auto pt-3">
          <Button
            type="button"
            size="sm"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className="w-full rounded-xl text-xs font-semibold"
          >
            <ShoppingBag className="size-3.5" aria-hidden="true" />
            {isOutOfStock ? "Out of Stock" : "Add to Cart"}
          </Button>
        </div>
      </div>
    </article>
  );
}
