"use client";

import { Minus, Plus } from "lucide-react";
import * as React from "react";
import { Label } from "@/components/ui/label";
import { formatPkr } from "@/lib/currency";
import type { ProductVariantDTO } from "@/services/product.service";

interface VariantSelectorProps {
  variants: ProductVariantDTO[];
  selectedVariantId: string;
  onSelectVariant: (variantId: string) => void;
  quantity: number;
  onChangeQuantity: (nextQty: number) => void;
}

export function VariantSelector({
  variants,
  selectedVariantId,
  onSelectVariant,
  quantity,
  onChangeQuantity,
}: VariantSelectorProps): React.ReactElement {
  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0];
  const maxStock = selectedVariant?.stock ?? 0;

  return (
    <div className="space-y-5">
      <div className="space-y-2.5">
        <Label>Select Variant / Edition</Label>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {variants.map((variant) => {
            const isSelected = variant.id === selectedVariantId;
            const outOfStock = variant.stock <= 0;

            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => onSelectVariant(variant.id)}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#10B981] bg-[#10B981]/10 ring-1 ring-[#10B981]"
                    : "border-border bg-card hover:border-[#10B981]/70"
                } ${outOfStock ? "opacity-65" : ""}`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    {variant.name}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#059669] dark:text-[#10B981]">
                    {formatPkr(variant.pricePkr)}
                  </span>
                </div>
                <span className="mt-1 text-[11px] text-muted-foreground">
                  SKU: {variant.sku} &bull;{" "}
                  {outOfStock
                    ? "Out of Stock"
                    : `${variant.stock} available`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity Selector */}
      <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3">
        <div>
          <Label htmlFor="pdp-qty" className="text-sm">
            Quantity
          </Label>
          <p className="text-xs text-muted-foreground">
            {maxStock > 0
              ? `${maxStock} units ready in Karachi stock`
              : "Currently unavailable"}
          </p>
        </div>

        <div className="inline-flex items-center rounded-lg border border-border bg-secondary dark:bg-background">
          <button
            type="button"
            onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
            disabled={maxStock <= 0 || quantity <= 1}
            aria-label="Decrease quantity"
            className="p-2.5 text-muted-foreground transition-colors hover:text-[#059669] dark:hover:text-[#10B981] disabled:opacity-40 cursor-pointer"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <span
            id="pdp-qty"
            className="min-w-10 text-center font-mono text-sm font-semibold text-foreground"
          >
            {maxStock > 0 ? quantity : 0}
          </span>
          <button
            type="button"
            onClick={() => onChangeQuantity(Math.min(maxStock, quantity + 1))}
            disabled={maxStock <= 0 || quantity >= maxStock}
            aria-label="Increase quantity"
            className="p-2.5 text-muted-foreground transition-colors hover:text-[#059669] dark:hover:text-[#10B981] disabled:opacity-40 cursor-pointer"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
