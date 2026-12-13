"use client";

import { ShoppingBag, Zap } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { formatPkr } from "@/lib/currency";

interface StickyMobilePdpBarProps {
  pricePkr: number;
  inStock: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
}

export function StickyMobilePdpBar({
  pricePkr,
  inStock,
  onAddToCart,
  onBuyNow,
}: StickyMobilePdpBarProps): React.ReactElement {
  return (
    <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-border bg-background/95 px-4 py-3 backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-base font-bold text-[#059669] dark:text-[#10B981]">
            {formatPkr(pricePkr)}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {inStock ? "In Stock • Karachi" : "Out of Stock"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={!inStock}
            onClick={onAddToCart}
          >
            <ShoppingBag className="size-3.5" aria-hidden="true" />
            Cart
          </Button>
          <Button
            type="button"
            size="sm"
            variant="emerald"
            disabled={!inStock}
            onClick={onBuyNow}
          >
            <Zap className="size-3.5" aria-hidden="true" />
            Buy Now
          </Button>
        </div>
      </div>
    </div>
  );
}
