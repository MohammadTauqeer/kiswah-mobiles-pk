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
import { Textarea } from "@/components/ui/textarea";
import type { CategoryDTO } from "@/services/category.service";

interface CategoriesManagerProps {
  initialCategories: CategoryDTO[];
}

function slugify(val: string): string {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CategoriesManager({
  initialCategories,
}: CategoriesManagerProps): React.ReactElement {
  const [items, setItems] = React.useState<CategoryDTO[]>(initialCategories);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CategoryDTO | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);

  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState(0);
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [isActive, setIsActive] = React.useState(true);

  function openCreate(): void {
    setEditing(null);
    setName("");
    setSlug("");
    setDescription("");
    setImageUrl("/seed-images/category-smartphones.webp");
    setSortOrder(items.length + 1);
    setIsFeatured(false);
    setIsActive(true);
    setDialogOpen(true);
  }

  function openEdit(cat: CategoryDTO): void {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description ?? "");
    setImageUrl(cat.imageUrl ?? "");
    setSortOrder(cat.sortOrder);
    setIsFeatured(cat.isFeatured);
    setIsActive(cat.isActive);
    setDialogOpen(true);
  }

  async function refreshList(): Promise<void> {
    const res = await fetch("/api/admin/categories");
    if (res.ok) {
      const json = (await res.json()) as { categories: CategoryDTO[] };
      setItems(json.categories);
    }
  }

  async function handleImageUpload(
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
      setImageUrl(data.url);
      toast.success("Category image uploaded.");
    } catch {
      toast.error("Network error uploading image.");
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
        description: description.trim() || null,
        imageUrl: imageUrl.trim() || null,
        sortOrder: Number(sortOrder) || 0,
        isFeatured,
        isActive,
      };
      const url = editing
        ? `/api/admin/categories/${editing.id}`
        : "/api/admin/categories";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok) {
        toast.error(json.message ?? "Unable to save category.");
        return;
      }
      toast.success(editing ? "Category updated." : "Category created.");
      setDialogOpen(false);
      await refreshList();
    } catch {
      toast.error("Network error saving category.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(cat: CategoryDTO): Promise<void> {
    if (
      !window.confirm(
        `Delete or deactivate "${cat.name}"? Categories with linked products are deactivated safely.`,
      )
    ) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = (await res.json()) as { message?: string };
        toast.error(json.message ?? "Failed to delete category.");
        return;
      }
      toast.success(`Updated category "${cat.name}".`);
      await refreshList();
    } catch {
      toast.error("Network error deleting category.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Catalog Taxonomy
          </p>
          <h1 className="text-2xl font-bold text-[#FAFAFA]">
            Categories ({items.length})
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Organize electronics categories, featured homepage tiles, and sort
            order.
          </p>
        </div>

        <Button type="button" variant="emerald" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          Add Category
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="p-10 text-center text-sm text-[#A1A1AA]">
              No categories found.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Products</TableHead>
                  <TableHead>Sort</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {cat.imageUrl && (
                          <div className="relative size-10 overflow-hidden rounded-md border border-[#27272A] bg-[#09090B]">
                            <Image
                              src={cat.imageUrl}
                              alt={cat.name}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div>
                          <div className="font-medium text-[#FAFAFA]">
                            {cat.name}
                          </div>
                          {cat.isFeatured && (
                            <Badge variant="default" className="mt-0.5 text-[10px]">
                              Featured
                            </Badge>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#A1A1AA]">
                      {cat.slug}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {cat.productCount}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {cat.sortOrder}
                    </TableCell>
                    <TableCell>
                      <Badge variant={cat.isActive ? "emerald" : "secondary"}>
                        {cat.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(cat)}
                          aria-label={`Edit ${cat.name}`}
                        >
                          <Edit className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(cat)}
                          aria-label={`Delete ${cat.name}`}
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
              {editing ? `Edit Category: ${editing.name}` : "Create Category"}
            </DialogTitle>
            <DialogDescription>
              All category changes are recorded in the AuditLog.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">Name *</Label>
                <Input
                  id="cat-name"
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
                <Label htmlFor="cat-slug">Slug *</Label>
                <Input
                  id="cat-slug"
                  required
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description</Label>
              <Textarea
                id="cat-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-img">Image URL</Label>
              <div className="flex gap-2">
                <Input
                  id="cat-img"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="text-xs"
                />
                <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#27272A] bg-[#18181F] px-3 text-xs font-medium text-[#FAFAFA] hover:border-[#10B981] hover:text-[#10B981]">
                  <UploadCloud className="size-4" aria-hidden="true" />
                  <span>{uploading ? "..." : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploading}
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-3 items-center gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cat-sort">Sort Order</Label>
                <Input
                  id="cat-sort"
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
                {saving ? "Saving..." : "Save Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
