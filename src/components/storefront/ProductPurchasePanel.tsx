"use client";

import { MapPin, ShoppingBag, Truck, Zap } from "lucide-react";
import * as React from "react";
import { useCart } from "@/components/storefront/CartProvider";
import { StickyMobilePdpBar } from "@/components/storefront/StickyMobilePdpBar";
import { VariantSelector } from "@/components/storefront/VariantSelector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { calculateDiscountPercent, formatPkr } from "@/lib/currency";
import {
  DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  SHOP_ADDRESS,
} from "@/lib/karachi-zones";
import type { ProductDetailDTO } from "@/services/product.service";

interface ProductPurchasePanelProps {
  product: ProductDetailDTO;
}

export function ProductPurchasePanel({
  product,
}: ProductPurchasePanelProps): React.ReactElement {
  const { addItem, buyNow } = useCart();

  const initialVariant =
    product.variants.find((v) => v.stock > 0) ?? product.variants[0];

  const [selectedVariantId, setSelectedVariantId] = React.useState<string>(
    initialVariant?.id ?? "",
  );
  const [quantity, setQuantity] = React.useState<number>(1);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  if (!selectedVariant) {
    return (
      <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        No active purchasable options are currently configured for this product.
      </div>
    );
  }

  const inStock = selectedVariant.stock > 0;
  const discountPercent =
    selectedVariant.compareAtPricePkr !== null
      ? calculateDiscountPercent(
          selectedVariant.compareAtPricePkr,
          selectedVariant.pricePkr,
        )
      : 0;

  function buildCartPayload(): {
    productId: string;
    productSlug: string;
    productTitle: string;
    variantId: string;
    variantName: string;
    sku: string;
    unitPricePkr: number;
    compareAtPricePkr: number | null;
    imageUrl: string;
    maxStock: number;
  } {
    return {
      productId: product.id,
      productSlug: product.slug,
      productTitle: product.title,
      variantId: selectedVariant!.id,
      variantName: selectedVariant!.name,
      sku: selectedVariant!.sku,
      unitPricePkr: selectedVariant!.pricePkr,
      compareAtPricePkr: selectedVariant!.compareAtPricePkr,
      imageUrl: product.primaryImageUrl,
      maxStock: selectedVariant!.stock,
    };
  }

  function handleSelectVariant(variantId: string): void {
    setSelectedVariantId(variantId);
    const nextVariant = product.variants.find((v) => v.id === variantId);
    if (nextVariant && nextVariant.stock > 0) {
      setQuantity((q) => Math.min(q, nextVariant.stock));
    } else {
      setQuantity(1);
    }
  }

  function handleAddToCart(): void {
    addItem(buildCartPayload(), quantity);
  }

  function handleBuyNow(): void {
    buyNow(buildCartPayload(), quantity);
  }

  return (
    <div className="space-y-6">
      {/* Live Pricing & Stock */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="font-mono text-3xl font-extrabold text-foreground">
            {formatPkr(selectedVariant.pricePkr)}
          </span>
          {selectedVariant.compareAtPricePkr !== null &&
            selectedVariant.compareAtPricePkr > selectedVariant.pricePkr && (
              <>
                <span className="font-mono text-base text-text-tertiary line-through">
                  {formatPkr(selectedVariant.compareAtPricePkr)}
                </span>
                {discountPercent > 0 && (
                  <Badge variant="emerald">Save {discountPercent}%</Badge>
                )}
              </>
            )}
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs">
          <span className="font-mono text-muted-foreground">
            SKU: <strong className="text-foreground">{selectedVariant.sku}</strong>
          </span>
          <span
            className={`font-semibold ${
              !inStock
                ? "text-[#DC2626] dark:text-[#EF4444]"
                : selectedVariant.stock <= 5
                  ? "text-[#D97706] dark:text-[#F59E0B]"
                  : "text-[#059669] dark:text-[#34D399]"
            }`}
          >
            {!inStock
              ? "Out of Stock"
              : selectedVariant.stock <= 5
                ? `Low Stock (${selectedVariant.stock} units left)`
                : `In Stock (${selectedVariant.stock} units available)`}
          </span>
        </div>
      </div>

      {/* Variant & Quantity Selector */}
      <VariantSelector
        variants={product.variants}
        selectedVariantId={selectedVariant.id}
        onSelectVariant={handleSelectVariant}
        quantity={quantity}
        onChangeQuantity={setQuantity}
      />

      {/* Primary Desktop/Tablet CTAs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Button
          type="button"
          size="lg"
          disabled={!inStock}
          onClick={handleAddToCart}
          className="w-full"
        >
          <ShoppingBag className="size-4" aria-hidden="true" />
          {inStock ? "Add to Cart" : "Out of Stock"}
        </Button>
        <Button
          type="button"
          size="lg"
          variant="emerald"
          disabled={!inStock}
          onClick={handleBuyNow}
          className="w-full"
        >
          <Zap className="size-4" aria-hidden="true" />
          Buy Now
        </Button>
      </div>

      {/* Karachi Delivery & Store Pickup Note */}
      <div className="space-y-2.5 rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground">
        <p className="flex items-start gap-2">
          <Truck
            className="mt-0.5 size-4 shrink-0 text-[#059669] dark:text-[#10B981]"
            aria-hidden="true"
          />
          <span>
            <strong className="text-foreground">Karachi Local Delivery:</strong>{" "}
            Flat Rs. {DEFAULT_KARACHI_DELIVERY_FEE_PKR} across Bhittai Colony,
            Korangi Crossing &amp; supported Karachi zones (no free shipping).
          </span>
        </p>
        <p className="flex items-start gap-2">
          <MapPin className="mt-0.5 size-4 shrink-0 text-[#6D28D9]" aria-hidden="true" />
          <span>
            <strong className="text-foreground">Free Store Pickup (Rs. 0):</strong>{" "}
            {SHOP_ADDRESS}
          </span>
        </p>
      </div>

      <StickyMobilePdpBar
        pricePkr={selectedVariant.pricePkr}
        inStock={inStock}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />
    </div>
  );
}
