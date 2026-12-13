"use client";

import { AuthenticityTag, ProductStatus } from "@prisma/client";
import { Copy, Plus, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import {
  ImageManager,
  type EditableProductImage,
} from "@/components/admin/ImageManager";
import {
  VariantEditor,
  type EditableVariant,
} from "@/components/admin/VariantEditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ProductSpec } from "@/schemas/catalog.schema";
import type { BrandDTO } from "@/services/brand.service";
import type { CategoryDTO } from "@/services/category.service";
import type { ProductDetailDTO } from "@/services/product.service";

interface ProductFormProps {
  mode: "create" | "edit";
  categories: CategoryDTO[];
  brands: BrandDTO[];
  initialProduct?: ProductDetailDTO;
}

const AUTH_TAG_OPTIONS: ReadonlyArray<{
  value: AuthenticityTag;
  label: string;
}> = [
  { value: "ORIGINAL_SEALED", label: "Original Sealed Box" },
  { value: "OFFICIAL_WARRANTY", label: "Official Brand Warranty" },
  { value: "PTA_APPROVED", label: "PTA Approved" },
  { value: "ORIGINAL_ACCESSORY", label: "100% Original Accessory" },
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductForm({
  mode,
  categories,
  brands,
  initialProduct,
}: ProductFormProps): React.ReactElement {
  const router = useRouter();
  const isEdit = mode === "edit" && Boolean(initialProduct);

  const [title, setTitle] = React.useState(initialProduct?.title ?? "");
  const [slug, setSlug] = React.useState(initialProduct?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(isEdit);
  const [categoryId, setCategoryId] = React.useState(
    initialProduct?.category.id ?? categories[0]?.id ?? "",
  );
  const [brandId, setBrandId] = React.useState(
    initialProduct?.brand.id ?? brands[0]?.id ?? "",
  );
  const [status, setStatus] = React.useState<ProductStatus>(
    initialProduct?.status ?? "PUBLISHED",
  );
  const [shortDescription, setShortDescription] = React.useState(
    initialProduct?.shortDescription ?? "",
  );
  const [description, setDescription] = React.useState(
    initialProduct?.description ?? "",
  );
  const [warrantyInfo, setWarrantyInfo] = React.useState(
    initialProduct?.warrantyInfo ?? "1 Year Official Brand Warranty",
  );
  const [authenticityTags, setAuthenticityTags] = React.useState<
    AuthenticityTag[]
  >(initialProduct?.authenticityTags ?? ["ORIGINAL_SEALED", "OFFICIAL_WARRANTY"]);
  const [isPtaApproved, setIsPtaApproved] = React.useState(
    initialProduct?.isPtaApproved ?? false,
  );
  const [isFeatured, setIsFeatured] = React.useState(
    initialProduct?.isFeatured ?? false,
  );
  const [isFlashDeal, setIsFlashDeal] = React.useState(
    initialProduct?.isFlashDeal ?? false,
  );

  const [specs, setSpecs] = React.useState<ProductSpec[]>(
    initialProduct?.specs.length
      ? initialProduct.specs
      : [{ label: "Warranty", value: "1 Year Official" }],
  );

  const [variants, setVariants] = React.useState<EditableVariant[]>(
    initialProduct?.variants.length
      ? initialProduct.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          name: v.name,
          attributes: v.attributes,
          pricePkr: v.pricePkr,
          compareAtPricePkr: v.compareAtPricePkr,
          stock: v.stock,
          lowStockThreshold: v.lowStockThreshold,
          isActive: v.isActive,
        }))
      : [
          {
            sku: `KSW-${Date.now().toString().slice(-6)}`,
            name: "Standard Edition",
            attributes: { Condition: "Sealed Box" },
            pricePkr: 4500,
            compareAtPricePkr: null,
            stock: 15,
            lowStockThreshold: 5,
            isActive: true,
          },
        ],
  );

  const [images, setImages] = React.useState<EditableProductImage[]>(
    initialProduct?.images.length
      ? initialProduct.images.map((img) => ({
          id: img.id,
          url: img.url,
          alt: img.alt,
          sortOrder: img.sortOrder,
          isPrimary: img.isPrimary,
        }))
      : [
          {
            url: "/seed-images/category-smartphones.webp",
            alt: "Kiswah genuine electronics product",
            sortOrder: 0,
            isPrimary: true,
          },
        ],
  );

  const [saving, setSaving] = React.useState(false);
  const [duplicating, setDuplicating] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  function handleTitleChange(val: string): void {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  }

  function toggleTag(tag: AuthenticityTag): void {
    setAuthenticityTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();

    if (authenticityTags.length === 0) {
      toast.error("Select at least one authenticity badge.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title,
        slug,
        shortDescription,
        description,
        categoryId,
        brandId,
        specs: specs.filter((s) => s.label.trim() && s.value.trim()),
        authenticityTags,
        warrantyInfo,
        isPtaApproved,
        isFeatured,
        isFlashDeal,
        status,
        variants,
        images,
      };

      const url = isEdit
        ? `/api/admin/products/${initialProduct!.id}`
        : "/api/admin/products";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        message?: string;
        product?: { id: string };
      };

      if (!res.ok) {
        toast.error(data.message ?? "Failed to save product.");
        return;
      }

      toast.success(isEdit ? "Product updated." : "Product created.");
      if (!isEdit && data.product?.id) {
        router.push(`/admin/products/${data.product.id}`);
      } else {
        router.refresh();
      }
    } catch {
      toast.error("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDuplicate(): Promise<void> {
    if (!initialProduct) {
      return;
    }
    setDuplicating(true);
    try {
      const res = await fetch(
        `/api/admin/products/${initialProduct.id}/duplicate`,
        { method: "POST" },
      );
      const data = (await res.json()) as {
        message?: string;
        product?: { id: string };
      };
      if (!res.ok || !data.product) {
        toast.error(data.message ?? "Failed to duplicate product.");
        return;
      }
      toast.success("Product duplicated as Draft.");
      router.push(`/admin/products/${data.product.id}`);
    } catch {
      toast.error("Network error while duplicating product.");
    } finally {
      setDuplicating(false);
    }
  }

  async function handleDeleteOrArchive(): Promise<void> {
    if (!initialProduct) {
      return;
    }
    if (
      !window.confirm(
        `Archive or permanently delete "${initialProduct.title}"? Products linked to past orders will be safely archived.`,
      )
    ) {
      return;
    }

    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${initialProduct.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as {
        outcome?: "DELETED" | "ARCHIVED";
        message?: string;
      };
      if (!res.ok) {
        toast.error(data.message ?? "Failed to delete product.");
        return;
      }
      toast.success(
        data.outcome === "ARCHIVED"
          ? "Product archived (linked to historical orders)."
          : "Product permanently deleted.",
      );
      router.push("/admin/products");
      router.refresh();
    } catch {
      toast.error("Network error while removing product.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#FAFAFA]">
            {isEdit ? `Edit: ${initialProduct?.title}` : "Create New Product"}
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Manage PKR pricing, PTA/authenticity trust badges, specs, variants,
            and gallery images.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {isEdit && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDuplicate}
                disabled={duplicating || saving}
              >
                <Copy className="size-4" aria-hidden="true" />
                {duplicating ? "Duplicating..." : "Duplicate"}
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={handleDeleteOrArchive}
                disabled={deleting || saving}
              >
                <Trash2 className="size-4" aria-hidden="true" />
                {deleting ? "Removing..." : "Archive / Delete"}
              </Button>
            </>
          )}

          <Button type="submit" variant="emerald" disabled={saving}>
            <Save className="size-4" aria-hidden="true" />
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prod-title">Product Title *</Label>
                <Input
                  id="prod-title"
                  required
                  minLength={3}
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Samsung Galaxy A55 5G (8GB / 256GB)"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-slug">URL Slug *</Label>
                <Input
                  id="prod-slug"
                  required
                  minLength={3}
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="samsung-galaxy-a55-5g"
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-short">Short Summary *</Label>
              <Input
                id="prod-short"
                required
                minLength={10}
                maxLength={320}
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="Official PTA-approved Samsung Pakistan warranty unit with Super AMOLED 120Hz display."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-desc">Full Description *</Label>
              <Textarea
                id="prod-desc"
                required
                minLength={20}
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed product features, box contents, and warranty coverage..."
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Classification & Trust Signals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Publish Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as ProductStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PUBLISHED">Published</SelectItem>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="ARCHIVED">Archived</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Brand *</Label>
              <Select value={brandId} onValueChange={setBrandId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select brand" />
                </SelectTrigger>
                <SelectContent>
                  {brands.map((brand) => (
                    <SelectItem key={brand.id} value={brand.id}>
                      {brand.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-warranty">Warranty Info *</Label>
              <Input
                id="prod-warranty"
                required
                minLength={3}
                value={warrantyInfo}
                onChange={(e) => setWarrantyInfo(e.target.value)}
              />
            </div>

            <div className="space-y-2 pt-1">
              <Label>Authenticity Tags *</Label>
              <div className="space-y-1.5">
                {AUTH_TAG_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex items-center gap-2 text-xs text-[#D4D4D8] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={authenticityTags.includes(opt.value)}
                      onChange={() => toggleTag(opt.value)}
                      className="size-4 accent-[#10B981]"
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-[#27272A] pt-3">
              <label className="flex items-center gap-2 text-xs text-[#FAFAFA] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPtaApproved}
                  onChange={(e) => setIsPtaApproved(e.target.checked)}
                  className="size-4 accent-[#10B981]"
                />
                PTA Approved Smartphone / SIM Device
              </label>
              <label className="flex items-center gap-2 text-xs text-[#FAFAFA] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="size-4 accent-[#6D28D9]"
                />
                Featured on Homepage
              </label>
              <label className="flex items-center gap-2 text-xs text-[#FAFAFA] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFlashDeal}
                  onChange={(e) => setIsFlashDeal(e.target.checked)}
                  className="size-4 accent-[#10B981]"
                />
                Show in Flash Deals
              </label>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-6">
          <VariantEditor variants={variants} onChange={setVariants} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <ImageManager
            productId={initialProduct?.id}
            productTitle={title}
            images={images}
            onChange={setImages}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Technical Specifications</CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setSpecs([...specs, { label: "", value: "" }])}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add Spec Row
          </Button>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {specs.map((spec, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <Input
                value={spec.label}
                onChange={(e) =>
                  setSpecs(
                    specs.map((s, i) =>
                      i === idx ? { ...s, label: e.target.value } : s,
                    ),
                  )
                }
                placeholder="Spec Label (e.g. Display)"
              />
              <Input
                value={spec.value}
                onChange={(e) =>
                  setSpecs(
                    specs.map((s, i) =>
                      i === idx ? { ...s, value: e.target.value } : s,
                    ),
                  )
                }
                placeholder="Spec Value (e.g. 6.6-inch Super AMOLED 120Hz)"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSpecs(specs.filter((_, i) => i !== idx))}
                aria-label="Remove spec row"
                className="text-[#FCA5A5] hover:text-[#EF4444]"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </form>
  );
}
