"use client";

import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPkr } from "@/lib/currency";
import type { BrandDTO } from "@/services/brand.service";
import type { CategoryDTO } from "@/services/category.service";
import type {
  PaginatedProductsDTO,
  ProductSummaryDTO,
} from "@/services/product.service";

interface AdminProductsClientProps {
  initialData: PaginatedProductsDTO;
  categories: CategoryDTO[];
  brands: BrandDTO[];
}

export function AdminProductsClient({
  initialData,
  categories,
  brands,
}: AdminProductsClientProps): React.ReactElement {
  const router = useRouter();
  const [data, setData] = React.useState<PaginatedProductsDTO>(initialData);
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState("ALL");
  const [categoryId, setCategoryId] = React.useState("ALL");
  const [brandId, setBrandId] = React.useState("ALL");
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const fetchProducts = React.useCallback(
    async (params: {
      nextQ?: string;
      nextStatus?: string;
      nextCategory?: string;
      nextBrand?: string;
      nextPage?: number;
    }): Promise<void> => {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        const queryVal = params.nextQ ?? q;
        const statusVal = params.nextStatus ?? status;
        const catVal = params.nextCategory ?? categoryId;
        const brandVal = params.nextBrand ?? brandId;
        const pageVal = params.nextPage ?? page;

        if (queryVal.trim()) {
          sp.set("q", queryVal.trim());
        }
        if (statusVal !== "ALL") {
          sp.set("status", statusVal);
        }
        if (catVal !== "ALL") {
          sp.set("categoryId", catVal);
        }
        if (brandVal !== "ALL") {
          sp.set("brandId", brandVal);
        }
        sp.set("page", String(pageVal));
        sp.set("limit", "25");

        const res = await fetch(`/api/admin/products?${sp.toString()}`);
        if (!res.ok) {
          toast.error("Failed to fetch products.");
          return;
        }
        const json = (await res.json()) as PaginatedProductsDTO;
        setData(json);
      } catch {
        toast.error("Network error loading products.");
      } finally {
        setLoading(false);
      }
    },
    [q, status, categoryId, brandId, page],
  );

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    setPage(1);
    void fetchProducts({ nextPage: 1 });
  }

  async function toggleFlag(
    product: ProductSummaryDTO,
    field: "isFeatured" | "isFlashDeal",
  ): Promise<void> {
    setBusyId(product.id);
    try {
      const nextValue = !product[field];
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: nextValue }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { message?: string };
        toast.error(err.message ?? "Failed to update product.");
        return;
      }
      setData((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === product.id ? { ...item, [field]: nextValue } : item,
        ),
      }));
      toast.success(
        `${field === "isFeatured" ? "Featured" : "Flash Deal"} status updated.`,
      );
    } catch {
      toast.error("Network error updating product.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDuplicate(product: ProductSummaryDTO): Promise<void> {
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}/duplicate`, {
        method: "POST",
      });
      const json = (await res.json()) as {
        message?: string;
        product?: { id: string; title: string };
      };
      if (!res.ok || !json.product) {
        toast.error(json.message ?? "Unable to duplicate product.");
        return;
      }
      toast.success(`Duplicated as "${json.product.title}".`);
      router.push(`/admin/products/${json.product.id}`);
    } catch {
      toast.error("Network error duplicating product.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(product: ProductSummaryDTO): Promise<void> {
    if (
      !window.confirm(
        `Archive or delete "${product.title}"? Products with past orders will be archived.`,
      )
    ) {
      return;
    }
    setBusyId(product.id);
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as {
        outcome?: "DELETED" | "ARCHIVED";
        message?: string;
      };
      if (!res.ok) {
        toast.error(json.message ?? "Unable to remove product.");
        return;
      }
      toast.success(
        json.outcome === "ARCHIVED"
          ? `Archived "${product.title}".`
          : `Deleted "${product.title}".`,
      );
      void fetchProducts({});
    } catch {
      toast.error("Network error removing product.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Catalog Management
          </p>
          <h1 className="text-2xl font-bold text-[#FAFAFA]">
            Products ({data.total.toLocaleString("en-US")})
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Search, edit, duplicate, toggle Featured/Flash Deals, and manage
            variants across all seeded & new inventory.
          </p>
        </div>

        <Button asChild variant="emerald">
          <Link href="/admin/products/new">
            <Plus className="size-4" aria-hidden="true" />
            Add Product
          </Link>
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <form
            onSubmit={handleSearchSubmit}
            className="grid grid-cols-1 gap-3 md:grid-cols-5"
          >
            <div className="relative md:col-span-2">
              <Search
                className="absolute top-3 left-3 size-4 text-[#A1A1AA]"
                aria-hidden="true"
              />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by title, slug, or SKU..."
                className="pl-9"
              />
            </div>

            <Select
              value={status}
              onValueChange={(val) => {
                setStatus(val);
                setPage(1);
                void fetchProducts({ nextStatus: val, nextPage: 1 });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="PUBLISHED">Published</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="ARCHIVED">Archived</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={categoryId}
              onValueChange={(val) => {
                setCategoryId(val);
                setPage(1);
                void fetchProducts({ nextCategory: val, nextPage: 1 });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Select
                value={brandId}
                onValueChange={(val) => {
                  setBrandId(val);
                  setPage(1);
                  void fetchProducts({ nextBrand: val, nextPage: 1 });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Brand" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Brands</SelectItem>
                  {brands.map((brand) => (
                    <SelectItem key={brand.id} value={brand.id}>
                      {brand.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="submit" variant="secondary" disabled={loading}>
                Filter
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {data.items.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm text-[#A1A1AA]">
                No products match your filters.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category / Brand</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Flags</TableHead>
                  <TableHead className="text-right">Price (PKR)</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-11 shrink-0 overflow-hidden rounded-md border border-[#27272A] bg-[#09090B]">
                          <Image
                            src={product.primaryImageUrl}
                            alt={product.primaryImageAlt}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/products/${product.id}`}
                            className="block max-w-xs truncate text-sm font-medium text-[#FAFAFA] hover:text-[#10B981]"
                          >
                            {product.title}
                          </Link>
                          <span className="block max-w-xs truncate font-mono text-[11px] text-[#A1A1AA]">
                            /{product.slug}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs text-[#FAFAFA]">
                        {product.category.name}
                      </div>
                      <div className="text-[11px] text-[#A1A1AA]">
                        {product.brand.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          product.status === "PUBLISHED"
                            ? "emerald"
                            : product.status === "DRAFT"
                              ? "default"
                              : "secondary"
                        }
                        className="text-[10px]"
                      >
                        {product.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => toggleFlag(product, "isFeatured")}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                            product.isFeatured
                              ? "border-[#6D28D9] bg-[#6D28D9]/25 text-[#DDD6FE]"
                              : "border-[#27272A] text-[#71717A] hover:border-[#10B981] hover:text-[#10B981]"
                          }`}
                        >
                          <Sparkles className="size-3" aria-hidden="true" />
                          Featured
                        </button>
                        <button
                          type="button"
                          disabled={busyId === product.id}
                          onClick={() => toggleFlag(product, "isFlashDeal")}
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                            product.isFlashDeal
                              ? "border-[#10B981] bg-[#10B981]/20 text-[#34D399]"
                              : "border-[#27272A] text-[#71717A] hover:border-[#10B981] hover:text-[#10B981]"
                          }`}
                        >
                          <Zap className="size-3" aria-hidden="true" />
                          Flash
                        </button>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs font-semibold text-[#10B981]">
                      {formatPkr(product.pricePkr)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs">
                      <span
                        className={
                          product.totalStock <= 5
                            ? "text-[#FCA5A5]"
                            : "text-[#FAFAFA]"
                        }
                      >
                        {product.totalStock}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button asChild variant="outline" size="sm">
                          <Link
                            href={`/admin/products/${product.id}`}
                            aria-label={`Edit ${product.title}`}
                          >
                            <Edit className="size-3.5" aria-hidden="true" />
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busyId === product.id}
                          onClick={() => handleDuplicate(product)}
                          aria-label={`Duplicate ${product.title}`}
                        >
                          <Copy className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busyId === product.id}
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete or archive ${product.title}`}
                          className="text-[#FCA5A5] hover:text-[#EF4444]"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {data.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-[#A1A1AA]">
          <span>
            Page {data.page} of {data.totalPages} ({data.total} products)
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => {
                const next = page - 1;
                setPage(next);
                void fetchProducts({ nextPage: next });
              }}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Prev
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= data.totalPages || loading}
              onClick={() => {
                const next = page + 1;
                setPage(next);
                void fetchProducts({ nextPage: next });
              }}
            >
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
