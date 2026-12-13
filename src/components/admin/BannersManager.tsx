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
import type { HeroBannerDTO } from "@/services/banner.service";

interface BannersManagerProps {
  initialBanners: HeroBannerDTO[];
}

export function BannersManager({
  initialBanners,
}: BannersManagerProps): React.ReactElement {
  const [items, setItems] = React.useState<HeroBannerDTO[]>(initialBanners);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<HeroBannerDTO | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);

  const [title, setTitle] = React.useState("");
  const [subtitle, setSubtitle] = React.useState("");
  const [ctaLabel, setCtaLabel] = React.useState("Shop Now");
  const [ctaHref, setCtaHref] = React.useState("/products");
  const [imageUrl, setImageUrl] = React.useState(
    "/seed-images/banner-flagship-tech.webp",
  );
  const [mobileImageUrl, setMobileImageUrl] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState(0);
  const [isActive, setIsActive] = React.useState(true);

  function openCreate(): void {
    setEditing(null);
    setTitle("");
    setSubtitle("");
    setCtaLabel("Shop Now");
    setCtaHref("/products");
    setImageUrl("/seed-images/banner-flagship-tech.webp");
    setMobileImageUrl("");
    setSortOrder(items.length + 1);
    setIsActive(true);
    setDialogOpen(true);
  }

  function openEdit(banner: HeroBannerDTO): void {
    setEditing(banner);
    setTitle(banner.title);
    setSubtitle(banner.subtitle ?? "");
    setCtaLabel(banner.ctaLabel);
    setCtaHref(banner.ctaHref);
    setImageUrl(banner.imageUrl);
    setMobileImageUrl(banner.mobileImageUrl ?? "");
    setSortOrder(banner.sortOrder);
    setIsActive(banner.isActive);
    setDialogOpen(true);
  }

  async function refreshList(): Promise<void> {
    const res = await fetch("/api/admin/banners");
    if (res.ok) {
      const json = (await res.json()) as { banners: HeroBannerDTO[] };
      setItems(json.banners);
    }
  }

  async function handleUpload(
    e: React.ChangeEvent<HTMLInputElement>,
    target: "desktop" | "mobile",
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
      if (target === "desktop") {
        setImageUrl(data.url);
      } else {
        setMobileImageUrl(data.url);
      }
      toast.success("Banner image uploaded.");
    } catch {
      toast.error("Network error uploading banner.");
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
        title,
        subtitle: subtitle.trim() || null,
        ctaLabel,
        ctaHref,
        imageUrl,
        mobileImageUrl: mobileImageUrl.trim() || null,
        sortOrder: Number(sortOrder) || 0,
        isActive,
      };
      const url = editing
        ? `/api/admin/banners/${editing.id}`
        : "/api/admin/banners";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok) {
        toast.error(json.message ?? "Unable to save banner.");
        return;
      }
      toast.success(editing ? "Banner updated." : "Banner created.");
      setDialogOpen(false);
      await refreshList();
    } catch {
      toast.error("Network error saving banner.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(banner: HeroBannerDTO): Promise<void> {
    if (!window.confirm(`Delete hero banner "${banner.title}"?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/banners/${banner.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = (await res.json()) as { message?: string };
        toast.error(json.message ?? "Failed to delete banner.");
        return;
      }
      toast.success("Hero banner deleted.");
      await refreshList();
    } catch {
      toast.error("Network error deleting banner.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Storefront Merchandising
          </p>
          <h1 className="text-2xl font-bold text-[#FAFAFA]">
            Hero Banners ({items.length})
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Manage homepage hero slides, CTA links, and active campaign order.
          </p>
        </div>

        <Button type="button" variant="emerald" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          Add Banner
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="p-10 text-center text-sm text-[#A1A1AA]">
              No hero banners configured.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Banner</TableHead>
                  <TableHead>CTA</TableHead>
                  <TableHead>Sort</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((banner) => (
                  <TableRow key={banner.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-md border border-[#27272A] bg-[#09090B]">
                          <Image
                            src={banner.imageUrl}
                            alt={banner.title}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate font-medium text-[#FAFAFA]">
                            {banner.title}
                          </div>
                          {banner.subtitle && (
                            <div className="max-w-xs truncate text-xs text-[#A1A1AA]">
                              {banner.subtitle}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs text-[#FAFAFA]">
                        {banner.ctaLabel}
                      </div>
                      <div className="font-mono text-[11px] text-[#A1A1AA]">
                        {banner.ctaHref}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {banner.sortOrder}
                    </TableCell>
                    <TableCell>
                      <Badge variant={banner.isActive ? "emerald" : "secondary"}>
                        {banner.isActive ? "Active" : "Hidden"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(banner)}
                          aria-label={`Edit ${banner.title}`}
                        >
                          <Edit className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(banner)}
                          aria-label={`Delete ${banner.title}`}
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
              {editing ? `Edit Banner` : "Create Hero Banner"}
            </DialogTitle>
            <DialogDescription>
              Hero banners display at the top of the Kiswah-Mobiles.PK homepage.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ban-title">Headline *</Label>
              <Input
                id="ban-title"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ban-sub">Subtitle</Label>
              <Input
                id="ban-sub"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ban-cta-label">CTA Label *</Label>
                <Input
                  id="ban-cta-label"
                  required
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ban-cta-href">CTA Link *</Label>
                <Input
                  id="ban-cta-href"
                  required
                  value={ctaHref}
                  onChange={(e) => setCtaHref(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ban-img">Desktop Image URL *</Label>
              <div className="flex gap-2">
                <Input
                  id="ban-img"
                  required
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
                    onChange={(e) => handleUpload(e, "desktop")}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ban-mob-img">Mobile Image URL (Optional)</Label>
              <div className="flex gap-2">
                <Input
                  id="ban-mob-img"
                  value={mobileImageUrl}
                  onChange={(e) => setMobileImageUrl(e.target.value)}
                  className="text-xs"
                />
                <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#27272A] bg-[#18181F] px-3 text-xs font-medium text-[#FAFAFA] hover:border-[#10B981] hover:text-[#10B981]">
                  <UploadCloud className="size-4" aria-hidden="true" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploading}
                    onChange={(e) => handleUpload(e, "mobile")}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 items-center gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="ban-sort">Sort Order</Label>
                <Input
                  id="ban-sort"
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                />
              </div>
              <label className="mt-5 flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 accent-[#10B981]"
                />
                Active Banner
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
                {saving ? "Saving..." : "Save Banner"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
