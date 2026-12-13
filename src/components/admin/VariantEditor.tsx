"use client";

import { Plus, Trash2 } from "lucide-react";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateDiscountPercent, formatPkr } from "@/lib/currency";

export interface EditableVariant {
  id?: string;
  sku: string;
  name: string;
  attributes: Record<string, string>;
  pricePkr: number;
  compareAtPricePkr: number | null;
  stock: number;
  lowStockThreshold: number;
  isActive: boolean;
}

interface VariantEditorProps {
  variants: EditableVariant[];
  onChange: (variants: EditableVariant[]) => void;
}

export function VariantEditor({
  variants,
  onChange,
}: VariantEditorProps): React.ReactElement {
  function updateVariant(
    index: number,
    patch: Partial<EditableVariant>,
  ): void {
    const next = variants.map((v, i) => (i === index ? { ...v, ...patch } : v));
    onChange(next);
  }

  function addVariant(): void {
    const nextIndex = variants.length + 1;
    onChange([
      ...variants,
      {
        sku: `KSW-NEW-${Date.now().toString().slice(-4)}-${nextIndex}`,
        name: `Option ${nextIndex}`,
        attributes: {},
        pricePkr: 2500,
        compareAtPricePkr: null,
        stock: 10,
        lowStockThreshold: 5,
        isActive: true,
      },
    ]);
  }

  function removeVariant(index: number): void {
    if (variants.length <= 1) {
      return;
    }
    onChange(variants.filter((_, i) => i !== index));
  }

  function updateAttributeText(index: number, rawText: string): void {
    const attrs: Record<string, string> = {};
    for (const part of rawText.split(",")) {
      const [rawKey, ...rest] = part.split(":");
      const key = rawKey?.trim();
      const val = rest.join(":").trim();
      if (key && val) {
        attrs[key] = val;
      }
    }
    updateVariant(index, { attributes: attrs });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#FAFAFA]">
            Product Variants & PKR Pricing
          </h3>
          <p className="text-xs text-[#A1A1AA]">
            Manage SKUs, integer PKR selling prices, compare-at discounts, and
            stock counts.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addVariant}>
          <Plus className="size-4" aria-hidden="true" />
          Add Variant
        </Button>
      </div>

      <div className="space-y-4">
        {variants.map((variant, idx) => {
          const discountPct =
            variant.compareAtPricePkr !== null &&
            variant.compareAtPricePkr > variant.pricePkr
              ? calculateDiscountPercent(
                  variant.compareAtPricePkr,
                  variant.pricePkr,
                )
              : 0;
          const attrString = Object.entries(variant.attributes)
            .map(([k, v]) => `${k}: ${v}`)
            .join(", ");

          return (
            <div
              key={variant.id ?? `new-variant-${idx}`}
              className="rounded-xl border border-[#27272A] bg-[#09090B] p-4 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
                    Variant #{idx + 1}
                  </span>
                  {discountPct > 0 && (
                    <Badge variant="emerald">Save {discountPct}%</Badge>
                  )}
                  <Badge variant={variant.isActive ? "default" : "secondary"}>
                    {variant.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs text-[#D4D4D8] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={variant.isActive}
                      onChange={(e) =>
                        updateVariant(idx, { isActive: e.target.checked })
                      }
                      className="size-4 accent-[#10B981]"
                    />
                    Active
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeVariant(idx)}
                    disabled={variants.length <= 1}
                    aria-label={`Remove variant ${idx + 1}`}
                    className="text-[#FCA5A5] hover:text-[#EF4444]"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor={`variant-sku-${idx}`}>SKU *</Label>
                  <Input
                    id={`variant-sku-${idx}`}
                    required
                    value={variant.sku}
                    onChange={(e) =>
                      updateVariant(idx, { sku: e.target.value.toUpperCase() })
                    }
                    placeholder="SAM-A55-256-BLK"
                    className="font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`variant-name-${idx}`}>Variant Name *</Label>
                  <Input
                    id={`variant-name-${idx}`}
                    required
                    value={variant.name}
                    onChange={(e) =>
                      updateVariant(idx, { name: e.target.value })
                    }
                    placeholder="256GB / Awesome Navy"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`variant-attrs-${idx}`}>
                    Attributes (Key: Value, comma-separated)
                  </Label>
                  <Input
                    id={`variant-attrs-${idx}`}
                    defaultValue={attrString}
                    onBlur={(e) => updateAttributeText(idx, e.target.value)}
                    placeholder="Color: Black, Storage: 256GB"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`variant-price-${idx}`}>
                    Selling Price (PKR) *
                  </Label>
                  <Input
                    id={`variant-price-${idx}`}
                    type="number"
                    min={1}
                    required
                    value={variant.pricePkr}
                    onChange={(e) =>
                      updateVariant(idx, {
                        pricePkr: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                  <p className="text-[11px] text-[#10B981]">
                    Display: {formatPkr(variant.pricePkr)}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`variant-compare-${idx}`}>
                    Compare-At Original Price (PKR)
                  </Label>
                  <Input
                    id={`variant-compare-${idx}`}
                    type="number"
                    min={0}
                    value={variant.compareAtPricePkr ?? ""}
                    onChange={(e) => {
                      const raw = e.target.value.trim();
                      updateVariant(idx, {
                        compareAtPricePkr: raw ? Number(raw) : null,
                      });
                    }}
                    placeholder="Optional original PKR"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label htmlFor={`variant-stock-${idx}`}>Stock *</Label>
                    <Input
                      id={`variant-stock-${idx}`}
                      type="number"
                      min={0}
                      required
                      value={variant.stock}
                      onChange={(e) =>
                        updateVariant(idx, {
                          stock: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`variant-low-${idx}`}>Low Alert</Label>
                    <Input
                      id={`variant-low-${idx}`}
                      type="number"
                      min={0}
                      required
                      value={variant.lowStockThreshold}
                      onChange={(e) =>
                        updateVariant(idx, {
                          lowStockThreshold: Math.max(
                            0,
                            Number(e.target.value) || 0,
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
