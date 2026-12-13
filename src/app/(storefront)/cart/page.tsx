"use client";

import {
  ArrowRight,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { useCart } from "@/components/storefront/CartProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPkr } from "@/lib/currency";
import {
  DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  SHOP_ADDRESS,
} from "@/lib/karachi-zones";

export default function CartPage(): React.ReactElement {
  const {
    items,
    coupon,
    isHydrated,
    isCouponLoading,
    subtotalPkr,
    discountPkr,
    updateQuantity,
    removeItem,
    applyCoupon,
    clearCoupon,
  } = useCart();

  const [promoCode, setPromoCode] = React.useState("");

  async function handleCouponSubmit(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    const ok = await applyCoupon(promoCode);
    if (ok) {
      setPromoCode("");
    }
  }

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <Skeleton className="h-10 w-56" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
          <Skeleton className="h-72 rounded-xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="flex size-20 items-center justify-center rounded-full border border-border bg-card">
          <ShoppingBag className="size-9 text-[#6D28D9]" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-foreground">
          Your shopping cart is empty
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Browse our 216+ original PTA-approved smartphones, wireless earbuds,
          and GaN fast chargers.
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/products">Explore Products</Link>
        </Button>
      </div>
    );
  }

  const estimatedDeliveryTotal = Math.max(
    0,
    subtotalPkr - discountPkr + DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  );
  const estimatedPickupTotal = Math.max(0, subtotalPkr - discountPkr);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 border-b border-border pb-5">
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          Shopping Cart
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review quantities before choosing Karachi Local Delivery (Rs.{" "}
          {DEFAULT_KARACHI_DELIVERY_FEE_PKR}) or Rs. 0 Store Pickup.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Cart Item List */}
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.variantId}
              className="emerald-hover-surface flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center"
            >
              <Link
                href={`/products/${item.productSlug}`}
                className="relative size-24 shrink-0 overflow-hidden rounded-lg border border-border bg-stage"
              >
                <Image
                  src={item.imageUrl}
                  alt={item.productTitle}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <Link
                  href={`/products/${item.productSlug}`}
                  className="text-base font-semibold text-foreground hover:text-[#059669] dark:hover:text-[#10B981]"
                >
                  {item.productTitle}
                </Link>
                <p className="mt-1 text-xs text-muted-foreground">
                  {item.variantName} &bull; SKU: {item.sku}
                </p>
                <p className="mt-1 font-mono text-sm text-[#059669] dark:text-[#10B981]">
                  {formatPkr(item.unitPricePkr)} each
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-lg border border-border bg-secondary dark:bg-background">
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.variantId, item.quantity - 1)
                    }
                    aria-label="Decrease quantity"
                    className="p-2 text-muted-foreground hover:text-[#059669] dark:hover:text-[#10B981] cursor-pointer"
                  >
                    <Minus className="size-4" aria-hidden="true" />
                  </button>
                  <span className="min-w-9 text-center font-mono text-sm text-foreground">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateQuantity(item.variantId, item.quantity + 1)
                    }
                    disabled={item.quantity >= item.maxStock}
                    aria-label="Increase quantity"
                    className="p-2 text-muted-foreground hover:text-[#059669] dark:hover:text-[#10B981] disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="text-right">
                  <p className="font-mono text-base font-bold text-foreground">
                    {formatPkr(item.unitPricePkr * item.quantity)}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeItem(item.variantId)}
                    className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-[#EF4444] cursor-pointer"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Panel */}
        <aside className="lg:col-span-4">
          <div className="sticky top-28 space-y-5 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold text-foreground">Order Summary</h2>

            {coupon ? (
              <div className="flex items-center justify-between rounded-lg border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-2 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-[#047857] dark:text-[#34D399]">
                  <Tag className="size-3.5" aria-hidden="true" />
                  {coupon.code} (&minus;{formatPkr(discountPkr)})
                </span>
                <button
                  type="button"
                  onClick={clearCoupon}
                  aria-label="Remove promo code"
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleCouponSubmit} className="flex gap-2">
                <Input
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Promo code (KISWAH500)"
                  aria-label="Promo code"
                />
                <Button
                  type="submit"
                  variant="outline"
                  disabled={isCouponLoading}
                >
                  {isCouponLoading ? "..." : "Apply"}
                </Button>
              </form>
            )}

            <div className="space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-mono text-foreground">
                  {formatPkr(subtotalPkr)}
                </span>
              </div>
              {discountPkr > 0 && (
                <div className="flex justify-between text-[#059669] dark:text-[#34D399]">
                  <span>Discount</span>
                  <span className="font-mono">
                    &minus;{formatPkr(discountPkr)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Truck
                    className="size-4 text-[#059669] dark:text-[#10B981]"
                    aria-hidden="true"
                  />
                  Karachi Flat Delivery
                </span>
                <span className="font-mono text-foreground">
                  {formatPkr(DEFAULT_KARACHI_DELIVERY_FEE_PKR)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-foreground">
                <span>Total (Karachi Delivery)</span>
                <span className="font-mono text-[#059669] dark:text-[#10B981]">
                  {formatPkr(estimatedDeliveryTotal)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Total with Store Pickup (Rs. 0)</span>
                <span className="font-mono text-foreground">
                  {formatPkr(estimatedPickupTotal)}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-secondary/70 dark:bg-background p-3 text-xs text-muted-foreground">
              <p className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 size-4 shrink-0 text-[#6D28D9]"
                  aria-hidden="true"
                />
                <span>
                  <strong className="text-foreground">Store Pickup:</strong>{" "}
                  {SHOP_ADDRESS}. Karachi delivery is strictly flat Rs.{" "}
                  {DEFAULT_KARACHI_DELIVERY_FEE_PKR} (no free delivery).
                </span>
              </p>
            </div>

            <Button asChild size="lg" variant="emerald" className="w-full">
              <Link href="/checkout">
                Proceed to Checkout
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
