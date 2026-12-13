"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { BrandDTO } from "@/services/brand.service";
import type { CategoryDTO } from "@/services/category.service";

interface FilterSidebarProps {
  categories: CategoryDTO[];
  brands: BrandDTO[];
  lockedCategorySlug?: string;
}

const BADGE_OPTIONS = [
  { value: "ALL", label: "All Badges" },
  { value: "PTA_APPROVED", label: "PTA Approved" },
  { value: "ORIGINAL_SEALED", label: "100% Original Sealed" },
  { value: "OFFICIAL_WARRANTY", label: "Official Brand Warranty" },
  { value: "ORIGINAL_ACCESSORY", label: "Original Accessory" },
] as const;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest Arrivals" },
  { value: "best_selling", label: "Best Selling" },
  { value: "price_asc", label: "Price: Low to High (PKR)" },
  { value: "price_desc", label: "Price: High to Low (PKR)" },
] as const;

export function FilterSidebar({
  categories,
  brands,
  lockedCategorySlug,
}: FilterSidebarProps): React.ReactElement {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = React.useTransition();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const currentCategory =
    lockedCategorySlug ?? searchParams.get("category") ?? "ALL";
  const currentBrand = searchParams.get("brand") ?? "ALL";
  const currentBadge = searchParams.get("badge") ?? "ALL";
  const currentSort = searchParams.get("sort") ?? "newest";
  const currentInStock = searchParams.get("inStock") === "true";

  const [minPrice, setMinPrice] = React.useState(
    searchParams.get("minPrice") ?? "",
  );
  const [maxPrice, setMaxPrice] = React.useState(
    searchParams.get("maxPrice") ?? "",
  );

  React.useEffect(() => {
    setMinPrice(searchParams.get("minPrice") ?? "");
    setMaxPrice(searchParams.get("maxPrice") ?? "");
  }, [searchParams]);

  function pushParams(updates: Record<string, string | null>): void {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (val === null || val === "" || val === "ALL") {
        params.delete(key);
      } else {
        params.set(key, val);
      }
    }
    params.delete("page");

    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `${pathname}?${qs}` : pathname);
    });
  }

  function applyPriceRange(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    pushParams({
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
    setMobileOpen(false);
  }

  function resetAllFilters(): void {
    setMinPrice("");
    setMaxPrice("");
    startTransition(() => {
      router.push(pathname);
    });
    setMobileOpen(false);
  }

  const filterForm = (
    <div className="space-y-6" aria-busy={isPending}>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-wider uppercase text-foreground">
          Filters
        </h2>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={resetAllFilters}
          className="h-7 px-2 text-xs text-muted-foreground hover:text-[#059669] dark:hover:text-[#10B981]"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </Button>
      </div>

      {/* Sort */}
      <div className="space-y-2">
        <Label htmlFor="catalog-sort">Sort By</Label>
        <Select
          value={currentSort}
          onValueChange={(value) => pushParams({ sort: value })}
        >
          <SelectTrigger id="catalog-sort">
            <SelectValue placeholder="Sort products" />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Category */}
      {!lockedCategorySlug && (
        <div className="space-y-2">
          <Label htmlFor="catalog-category">Category</Label>
          <Select
            value={currentCategory}
            onValueChange={(value) => pushParams({ category: value })}
          >
            <SelectTrigger id="catalog-category">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.slug}>
                  {cat.name} ({cat.productCount})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Brand */}
      <div className="space-y-2">
        <Label htmlFor="catalog-brand">Brand</Label>
        <Select
          value={currentBrand}
          onValueChange={(value) => pushParams({ brand: value })}
        >
          <SelectTrigger id="catalog-brand">
            <SelectValue placeholder="All Brands" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Brands</SelectItem>
            {brands.map((brand) => (
              <SelectItem key={brand.id} value={brand.slug}>
                {brand.name} ({brand.productCount})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Authenticity / PTA Badge */}
      <div className="space-y-2">
        <Label htmlFor="catalog-badge">Authenticity &amp; PTA</Label>
        <Select
          value={currentBadge}
          onValueChange={(value) => pushParams({ badge: value })}
        >
          <SelectTrigger id="catalog-badge">
            <SelectValue placeholder="All Badges" />
          </SelectTrigger>
          <SelectContent>
            {BADGE_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* PKR Price Range */}
      <form onSubmit={applyPriceRange} className="space-y-2.5">
        <Label>Price Range (PKR)</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            placeholder="Min Rs."
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            aria-label="Minimum price in PKR"
          />
          <Input
            type="number"
            min={1}
            placeholder="Max Rs."
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            aria-label="Maximum price in PKR"
          />
        </div>
        <Button type="submit" variant="secondary" size="sm" className="w-full">
          Apply Price Filter
        </Button>
      </form>

      {/* Stock Availability */}
      <label className="flex cursor-pointer items-center justify-between rounded-lg border border-border bg-secondary/70 dark:bg-background px-3 py-2.5 text-sm transition-colors hover:border-[#10B981]">
        <span className="text-foreground">In Stock Only</span>
        <input
          type="checkbox"
          checked={currentInStock}
          onChange={(e) =>
            pushParams({ inStock: e.target.checked ? "true" : null })
          }
          className="size-4 accent-[#10B981]"
        />
      </label>
    </div>
  );

  return (
    <>
      {/* Mobile Filter Sheet Trigger */}
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <SlidersHorizontal className="size-4 text-[#10B981]" aria-hidden="true" />
              Filter &amp; Sort
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="overflow-y-auto bg-background">
            <SheetHeader>
              <SheetTitle>Filter &amp; Sort Catalog</SheetTitle>
              <SheetDescription>
                Narrow down by brand, PKR budget, PTA status, and stock.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6">{filterForm}</div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-32 rounded-xl border border-border bg-card p-5">
          {filterForm}
        </div>
      </aside>
    </>
  );
}
