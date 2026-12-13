"use client";

import { Edit, Plus, Trash2, UploadCloud } from "lucide-react";
import Image from "next/image";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { BrandDTO } from "@/services/brand.service";

interface BrandsManagerProps {
  initialBrands: BrandDTO[];
}

function slugify(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function BrandsManager({
  initialBrands,
}: BrandsManagerProps): React.ReactElement {
  const [items, setItems] = React.useState<BrandDTO[]>(initialBrands);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<BrandDTO | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);

  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [logoUrl, setLogoUrl] = React.useState("");
  const [authenticityNote, setAuthenticityNote] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState(0);
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [isActive, setIsActive] = React.useState(true);

  function openCreate(): void {
    setEditing(null);
    setName("");
    setSlug("");
    setLogoUrl("/seed-images/brand-samsung.svg");
    setAuthenticityNote("100% Genuine Brand Authorized Stock");
    setSortOrder(items.length + 1);
    setIsFeatured(true);
    setIsActive(true);
    setDialogOpen(true);
  }

  function openEdit(brand: BrandDTO): void {
    setEditing(brand);
    setName(brand.name);
    setSlug(brand.slug);
    setLogoUrl(brand.logoUrl ?? "");
    setAuthenticityNote(brand.authenticityNote ?? "");
    setSortOrder(brand.sortOrder);
    setIsFeatured(brand.isFeatured);
    setIsActive(brand.isActive);
    setDialogOpen(true);
  }

  async function refreshList(): Promise<void> {
    const res = await fetch("/api/admin/brands");
    if (res.ok) {
      const json = (await res.json()) as { brands: BrandDTO[] };
      setItems(json.brands);
    }
  }

  async function handleLogoUpload(
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/uploads/product", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; message?: string };
      if (!res.ok || !data.url) {
        toast.error(data.message ?? "Upload failed.");
        return;
      }
      setLogoUrl(data.url);
      toast.success("Brand logo uploaded.");
    } catch {
      toast.error("Network error uploading logo.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleSave(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        slug,
        logoUrl: logoUrl.trim() || null,
        authenticityNote: authenticityNote.trim() || null,
        sortOrder: Number(sortOrder) || 0,
        isFeatured,
        isActive,
      };
      const url = editing
        ? `/api/admin/brands/${editing.id}`
        : "/api/admin/brands";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok) {
        toast.error(json.message ?? "Unable to save brand.");
        return;
      }
      toast.success(editing ? "Brand updated." : "Brand created.");
      setDialogOpen(false);
      await refreshList();
    } catch {
      toast.error("Network error saving brand.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(brand: BrandDTO): Promise<void> {
    if (
      !window.confirm(
        `Delete or deactivate "${brand.name}"? Brands with linked products are deactivated safely.`,
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/brands/${brand.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = (await res.json()) as { message?: string };
        toast.error(json.message ?? "Failed to delete brand.");
        return;
      }
      toast.success(`Updated brand "${brand.name}".`);
      await refreshList();
    } catch {
      toast.error("Network error deleting brand.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Authorized Partners
          </p>
          <h1 className="text-2xl font-bold text-[#FAFAFA]">
            Brands ({items.length})
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Manage brand showcases, authenticity notes, and catalog filtering.
          </p>
        </div>

        <Button type="button" variant="emerald" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          Add Brand
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="p-10 text-center text-sm text-[#A1A1AA]">
              No brands found.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Brand</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Authenticity Note</TableHead>
                  <TableHead>Products</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((brand) => (
                  <TableRow key={brand.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {brand.logoUrl && (
                          <div className="relative size-10 overflow-hidden rounded-md border border-[#27272A] bg-[#09090B]">
                            <Image
                              src={brand.logoUrl}
                              alt={brand.name}
                              fill
                              sizes="40px"
                              className="object-contain p-1"
                            />
                          </div>
                        )}
                        <div>
                          <div className="font-medium text-[#FAFAFA]">
                            {brand.name}
                          </div>
                          {brand.isFeatured && (
                            <Badge variant="default" className="mt-0.5 text-[10px]">
                              Featured
                            </Badge>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#A1A1AA]">
                      {brand.slug}
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-xs text-[#A1A1AA]">
                      {brand.authenticityNote ?? "—"}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {brand.productCount}
                    </TableCell>
                    <TableCell>
                      <Badge variant={brand.isActive ? "emerald" : "secondary"}>
                        {brand.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(brand)}
                          aria-label={`Edit ${brand.name}`}
                        >
                          <Edit className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(brand)}
                          aria-label={`Delete ${brand.name}`}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="dark max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit Brand: ${editing.name}` : "Create Brand"}
            </DialogTitle>
            <DialogDescription>
              All brand changes are recorded in the AuditLog.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="brand-name">Name *</Label>
                <Input
                  id="brand-name"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editing) {
                      setSlug(slugify(e.target.value));
                    }
                  }}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="brand-slug">Slug *</Label>
                <Input
                  id="brand-slug"
                  required
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="brand-auth">Authenticity Note</Label>
              <Input
                id="brand-auth"
                value={authenticityNote}
                onChange={(e) => setAuthenticityNote(e.target.value)}
                placeholder="Official Distributor Warranty Stock"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="brand-logo">Logo URL</Label>
              <div className="flex gap-2">
                <Input
                  id="brand-logo"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="text-xs"
                />
                <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#27272A] bg-[#18181F] px-3 text-xs font-medium text-[#FAFAFA] hover:border-[#10B981] hover:text-[#10B981]">
                  <UploadCloud className="size-4" aria-hidden="true" />
                  <span>{uploading ? "..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploading}
                    onChange={handleLogoUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-3 items-center gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="brand-sort">Sort Order</Label>
                <Input
                  id="brand-sort"
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                />
              </div>
              <label className="mt-5 flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="size-4 accent-[#6D28D9]"
                />
                Featured
              </label>
              <label className="mt-5 flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 accent-[#10B981]"
                />
                Active
              </label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="emerald" disabled={saving}>
                {saving ? "Saving..." : "Save Brand"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
