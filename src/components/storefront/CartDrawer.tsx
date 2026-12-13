"use client";

import { Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { useCart } from "@/components/storefront/CartProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatPkr } from "@/lib/currency";
import {
  DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  SHOP_ADDRESS,
} from "@/lib/karachi-zones";

export function CartDrawer(): React.ReactElement {
  const {
    items,
    coupon,
    isDrawerOpen,
    isCouponLoading,
    itemCount,
    subtotalPkr,
    discountPkr,
    setDrawerOpen,
    updateQuantity,
    removeItem,
    applyCoupon,
    clearCoupon,
  } = useCart();

  const [promoInput, setPromoInput] = React.useState("");

  async function handleApplyCoupon(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    const applied = await applyCoupon(promoInput);
    if (applied) {
      setPromoInput("");
    }
  }

  const estimatedDeliveryTotal = Math.max(
    0,
    subtotalPkr - discountPkr + DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  );

  return (
    <Sheet open={isDrawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent
        side="right"
        className="flex w-full max-w-md flex-col bg-background p-0"
      >
        <SheetHeader className="border-b border-border px-6 py-4">
          <SheetTitle className="flex items-center gap-2 text-foreground">
            <ShoppingBag
              className="size-5 text-[#059669] dark:text-[#10B981]"
              aria-hidden="true"
            />
            <span>Your Cart ({itemCount})</span>
          </SheetTitle>
          <SheetDescription>
            Flat Rs. {DEFAULT_KARACHI_DELIVERY_FEE_PKR} Karachi delivery or Rs. 0
            Store Pickup at Korangi Crossing.
          </SheetDescription>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="flex size-16 items-center justify-center rounded-full border border-border bg-card">
              <ShoppingBag
                className="size-7 text-[#6D28D9]"
                aria-hidden="true"
              />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">
                Your cart is empty
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Explore 200+ original smartphones, earbuds, GaN chargers, and
                accessories.
              </p>
            </div>
            <Button
              asChild
              onClick={() => setDrawerOpen(false)}
              className="mt-2"
            >
              <Link href="/products">Browse Catalog</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
              {items.map((item) => (
                <div
                  key={item.variantId}
                  className="flex gap-3 rounded-xl border border-border bg-card p-3"
                >
                  <Image
                    src={item.imageUrl}
                    alt={item.productTitle}
                    width={72}
                    height={72}
                    className="size-18 shrink-0 rounded-lg border border-border bg-stage object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.productSlug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="line-clamp-2 text-sm font-medium text-foreground hover:text-[#059669] dark:hover:text-[#10B981]"
                      >
                        {item.productTitle}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        aria-label={`Remove ${item.productTitle}`}
                        className="text-text-tertiary transition-colors hover:text-[#EF4444] cursor-pointer"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.variantName} &bull; SKU: {item.sku}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-md border border-border bg-secondary dark:bg-background">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="p-1.5 text-muted-foreground hover:text-[#059669] dark:hover:text-[#10B981] cursor-pointer"
                        >
                          <Minus className="size-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-8 text-center font-mono text-xs text-foreground">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.maxStock}
                          aria-label="Increase quantity"
                          className="p-1.5 text-muted-foreground hover:text-[#059669] dark:hover:text-[#10B981] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#059669] dark:text-[#10B981]">
                        {formatPkr(item.unitPricePkr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <SheetFooter className="border-t border-border bg-secondary/50 dark:bg-card px-6 py-4">
              {/* Promo Code Form */}
              {coupon ? (
                <div className="flex items-center justify-between rounded-lg border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-2 text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-[#047857] dark:text-[#34D399]">
                    <Tag className="size-3.5" aria-hidden="true" />
                    Code {coupon.code} (&minus;{formatPkr(discountPkr)})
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
                <form
                  onSubmit={handleApplyCoupon}
                  className="flex items-center gap-2"
                >
                  <Input
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. KISWAH500)"
                    aria-label="Promo code"
                    className="h-9 text-xs"
                  />
                  <Button
                    type="submit"
                    variant="outline"
                    size="sm"
                    disabled={isCouponLoading}
                  >
                    {isCouponLoading ? "Checking..." : "Apply"}
                  </Button>
                </form>
              )}

              {/* PKR Breakdown */}
              <div className="space-y-1.5 pt-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-mono text-foreground">
                    {formatPkr(subtotalPkr)}
                  </span>
                </div>
                {discountPkr > 0 && (
                  <div className="flex justify-between text-[#059669] dark:text-[#34D399]">
                    <span>Promo Discount</span>
                    <span className="font-mono">
                      &minus;{formatPkr(discountPkr)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Truck
                      className="size-3.5 text-[#059669] dark:text-[#10B981]"
                      aria-hidden="true"
                    />
                    Karachi Flat Delivery (no free delivery)
                  </span>
                  <span className="font-mono text-foreground">
                    {formatPkr(DEFAULT_KARACHI_DELIVERY_FEE_PKR)}
                  </span>
                </div>
                <p className="text-[11px] text-text-tertiary">
                  Or Rs. 0 Store Pickup at {SHOP_ADDRESS}
                </p>
                <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
                  <span>Est. Karachi Delivery Total</span>
                  <span className="font-mono text-[#059669] dark:text-[#10B981]">
                    {formatPkr(estimatedDeliveryTotal)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <Button
                  asChild
                  variant="outline"
                  onClick={() => setDrawerOpen(false)}
                >
                  <Link href="/cart">Full Cart</Link>
                </Button>
                <Button
                  asChild
                  variant="emerald"
                  onClick={() => setDrawerOpen(false)}
                >
                  <Link href="/checkout">Checkout</Link>
                </Button>
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
