"use client";

import {
  ArrowDown,
  ArrowUp,
  Plus,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import Image from "next/image";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface EditableProductImage {
  id?: string;
  url: string;
  alt: string;
  sortOrder: number;
  isPrimary: boolean;
}

interface ImageManagerProps {
  productId?: string;
  productTitle: string;
  images: EditableProductImage[];
  onChange: (images: EditableProductImage[]) => void;
}

function normalizeOrders(
  list: EditableProductImage[],
): EditableProductImage[] {
  const hasPrimary = list.some((img) => img.isPrimary);
  return list.map((img, idx) => ({
    ...img,
    sortOrder: idx,
    isPrimary: hasPrimary ? img.isPrimary : idx === 0,
  }));
}

export function ImageManager({
  productId,
  productTitle,
  images,
  onChange,
}: ImageManagerProps): React.ReactElement {
  const [uploading, setUploading] = React.useState(false);
  const [manualUrl, setManualUrl] = React.useState("");
  const [reordering, setReordering] = React.useState(false);

  async function handleFileSelect(
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const files = e.target.files;
    if (!files || files.length === 0) {
      return;
    }

    setUploading(true);
    const uploaded: EditableProductImage[] = [];

    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/uploads/product", {
          method: "POST",
          body: formData,
        });

        const data = (await res.json()) as {
          url?: string;
          message?: string;
        };

        if (!res.ok || !data.url) {
          toast.error(data.message ?? `Failed to upload ${file.name}.`);
          continue;
        }

        uploaded.push({
          url: data.url,
          alt: productTitle.trim() || file.name.replace(/\.[^.]+$/, ""),
          sortOrder: images.length + uploaded.length,
          isPrimary: images.length === 0 && uploaded.length === 0,
        });
      }

      if (uploaded.length > 0) {
        onChange(normalizeOrders([...images, ...uploaded]));
        toast.success(`Uploaded ${uploaded.length} product image(s).`);
      }
    } catch {
      toast.error("Network error while uploading image.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  function addManualUrl(): void {
    const trimmed = manualUrl.trim();
    if (!trimmed) {
      return;
    }
    const next = normalizeOrders([
      ...images,
      {
        url: trimmed,
        alt: productTitle.trim() || "Kiswah product image",
        sortOrder: images.length,
        isPrimary: images.length === 0,
      },
    ]);
    onChange(next);
    setManualUrl("");
  }

  function moveImage(index: number, direction: -1 | 1): void {
    const target = index + direction;
    if (target < 0 || target >= images.length) {
      return;
    }
    const copy = [...images];
    const [item] = copy.splice(index, 1);
    if (!item) {
      return;
    }
    copy.splice(target, 0, item);
    onChange(normalizeOrders(copy));
  }

  function setPrimary(index: number): void {
    const next = images.map((img, i) => ({
      ...img,
      isPrimary: i === index,
      sortOrder: i,
    }));
    onChange(next);
  }

  function removeImage(index: number): void {
    if (images.length <= 1) {
      toast.error("At least one product image is required.");
      return;
    }
    const filtered = images.filter((_, i) => i !== index);
    onChange(normalizeOrders(filtered));
  }

  async function saveReorderOnly(): Promise<void> {
    if (!productId) {
      return;
    }
    const persisted = images.filter(
      (img): img is EditableProductImage & { id: string } =>
        typeof img.id === "string",
    );
    if (persisted.length !== images.length || persisted.length === 0) {
      toast.info("Click Save Product below to persist newly added images.");
      return;
    }

    setReordering(true);
    try {
      const res = await fetch(`/api/admin/products/${productId}/images/reorder`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          images: persisted.map((img, idx) => ({
            id: img.id,
            sortOrder: idx,
            isPrimary: img.isPrimary,
          })),
        }),
      });
      if (!res.ok) {
        const err = (await res.json()) as { message?: string };
        toast.error(err.message ?? "Failed to save image order.");
        return;
      }
      toast.success("Image order & primary selection saved.");
    } catch {
      toast.error("Network error while saving image order.");
    } finally {
      setReordering(false);
    }
  }

  const allPersisted =
    Boolean(productId) &&
    images.length > 0 &&
    images.every((img) => typeof img.id === "string");

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#FAFAFA]">
            Product Gallery Images
          </h3>
          <p className="text-xs text-[#A1A1AA]">
            Upload JPEG/PNG/WebP images (max 5 MB) or attach local seed assets,
            reorder, and choose the primary card thumbnail.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allPersisted && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={saveReorderOnly}
              disabled={reordering}
            >
              {reordering ? "Saving order..." : "Save Image Order"}
            </Button>
          )}
          <label className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-md bg-[#10B981] px-3 text-xs font-semibold text-[#09090B] transition-colors hover:bg-[#059669] hover:text-white">
            <UploadCloud className="size-4" aria-hidden="true" />
            <span>{uploading ? "Uploading..." : "Upload Images"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading}
              onChange={handleFileSelect}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <div className="flex gap-2">
        <Input
          value={manualUrl}
          onChange={(e) => setManualUrl(e.target.value)}
          placeholder="/seed-images/category-smartphones.webp or /uploads/products/..."
          className="text-xs"
        />
        <Button type="button" variant="outline" size="sm" onClick={addManualUrl}>
          <Plus className="size-4" aria-hidden="true" />
          Add URL
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {images.map((img, idx) => (
          <div
            key={`${img.url}-${idx}`}
            className="flex gap-3 rounded-xl border border-[#27272A] bg-[#09090B] p-3"
          >
            <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-[#27272A] bg-[#111116]">
              <Image
                src={img.url}
                alt={img.alt}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>

            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-mono text-[11px] text-[#A1A1AA]">
                  #{idx + 1} · {img.url}
                </span>
                {img.isPrimary && (
                  <Badge variant="emerald" className="text-[10px]">
                    Primary
                  </Badge>
                )}
              </div>

              <Input
                value={img.alt}
                onChange={(e) => {
                  const next = images.map((item, i) =>
                    i === idx ? { ...item, alt: e.target.value } : item,
                  );
                  onChange(next);
                }}
                placeholder="Image alt text"
                className="h-8 text-xs"
              />

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  disabled={idx === 0}
                  onClick={() => moveImage(idx, -1)}
                  aria-label="Move image up"
                >
                  <ArrowUp className="size-3.5" aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  disabled={idx === images.length - 1}
                  onClick={() => moveImage(idx, 1)}
                  aria-label="Move image down"
                >
                  <ArrowDown className="size-3.5" aria-hidden="true" />
                </Button>
                {!img.isPrimary && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => setPrimary(idx)}
                  >
                    <Star className="size-3" aria-hidden="true" />
                    Set Primary
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs text-[#FCA5A5] hover:text-[#EF4444]"
                  disabled={images.length <= 1}
                  onClick={() => removeImage(idx)}
                  aria-label="Remove image"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
