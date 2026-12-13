"use client";

import { DiscountType } from "@prisma/client";
import { Edit, Plus, Trash2 } from "lucide-react";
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
import type { CouponDTO } from "@/services/coupon.service";

interface CouponsManagerProps {
  initialCoupons: CouponDTO[];
}

export function CouponsManager({
  initialCoupons,
}: CouponsManagerProps): React.ReactElement {
  const [items, setItems] = React.useState<CouponDTO[]>(initialCoupons);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CouponDTO | null>(null);
  const [saving, setSaving] = React.useState(false);

  const [code, setCode] = React.useState("");
  const [discountType, setDiscountType] =
    React.useState<DiscountType>("FIXED_PKR");
  const [discountValue, setDiscountValue] = React.useState(500);
  const [minOrderPkr, setMinOrderPkr] = React.useState(0);
  const [maxDiscountPkr, setMaxDiscountPkr] = React.useState("");
  const [usageLimit, setUsageLimit] = React.useState("");
  const [expiresAt, setExpiresAt] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);

  function openCreate(): void {
    setEditing(null);
    setCode("");
    setDiscountType("FIXED_PKR");
    setDiscountValue(500);
    setMinOrderPkr(5000);
    setMaxDiscountPkr("");
    setUsageLimit("");
    setExpiresAt("");
    setIsActive(true);
    setDialogOpen(true);
  }

  function openEdit(c: CouponDTO): void {
    setEditing(c);
    setCode(c.code);
    setDiscountType(c.discountType);
    setDiscountValue(c.discountValue);
    setMinOrderPkr(c.minOrderPkr);
    setMaxDiscountPkr(c.maxDiscountPkr !== null ? String(c.maxDiscountPkr) : "");
    setUsageLimit(c.usageLimit !== null ? String(c.usageLimit) : "");
    setExpiresAt(c.expiresAt ? c.expiresAt.slice(0, 10) : "");
    setIsActive(c.isActive);
    setDialogOpen(true);
  }

  async function refreshList(): Promise<void> {
    const res = await fetch("/api/admin/coupons");
    if (res.ok) {
      const json = (await res.json()) as { coupons: CouponDTO[] };
      setItems(json.coupons);
    }
  }

  async function handleSave(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        code: code.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue) || 1,
        minOrderPkr: Number(minOrderPkr) || 0,
        maxDiscountPkr: maxDiscountPkr.trim() ? Number(maxDiscountPkr) : null,
        usageLimit: usageLimit.trim() ? Number(usageLimit) : null,
        expiresAt: expiresAt.trim() ? new Date(expiresAt).toISOString() : null,
        isActive,
      };
      const url = editing
        ? `/api/admin/coupons/${editing.id}`
        : "/api/admin/coupons";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { message?: string };
      if (!res.ok) {
        toast.error(json.message ?? "Unable to save coupon.");
        return;
      }
      toast.success(editing ? "Coupon updated." : "Coupon created.");
      setDialogOpen(false);
      await refreshList();
    } catch {
      toast.error("Network error saving coupon.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(c: CouponDTO): Promise<void> {
    if (!window.confirm(`Delete promo code ${c.code}?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/coupons/${c.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = (await res.json()) as { message?: string };
        toast.error(json.message ?? "Unable to delete coupon.");
        return;
      }
      toast.success(`Deleted promo code ${c.code}.`);
      await refreshList();
    } catch {
      toast.error("Network error deleting coupon.");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Promotions
          </p>
          <h1 className="text-2xl font-bold text-[#FAFAFA]">
            Coupons & Promo Codes ({items.length})
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Configure PKR flat discounts or percentage codes validated
            server-side during checkout.
          </p>
        </div>

        <Button type="button" variant="emerald" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          Create Coupon
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="p-10 text-center text-sm text-[#A1A1AA]">
              No coupons created yet.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Min Order</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((coupon) => (
                  <TableRow key={coupon.id}>
                    <TableCell className="font-mono text-xs font-bold text-[#A78BFA]">
                      {coupon.code}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#10B981]">
                      {coupon.discountType === "PERCENTAGE"
                        ? `${coupon.discountValue}%${coupon.maxDiscountPkr ? ` (max ${formatPkr(coupon.maxDiscountPkr)})` : ""}`
                        : formatPkr(coupon.discountValue)}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {formatPkr(coupon.minOrderPkr)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#A1A1AA]">
                      {coupon.usedCount} /{" "}
                      {coupon.usageLimit !== null ? coupon.usageLimit : "∞"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={coupon.isActive ? "emerald" : "secondary"}>
                        {coupon.isActive ? "Active" : "Paused"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEdit(coupon)}
                          aria-label={`Edit ${coupon.code}`}
                        >
                          <Edit className="size-3.5" aria-hidden="true" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(coupon)}
                          aria-label={`Delete ${coupon.code}`}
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
        <DialogContent className="dark max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editing ? `Edit Coupon: ${editing.code}` : "Create Promo Code"}
            </DialogTitle>
            <DialogDescription>
              Promo codes never waive the Karachi delivery fee unless specified
              in subtotal discount.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cp-code">Promo Code *</Label>
              <Input
                id="cp-code"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="KARACHI10"
                className="font-mono"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Discount Type</Label>
                <Select
                  value={discountType}
                  onValueChange={(v) => setDiscountType(v as DiscountType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FIXED_PKR">Fixed PKR</SelectItem>
                    <SelectItem value="PERCENTAGE">Percentage (%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cp-val">
                  {discountType === "PERCENTAGE"
                    ? "Percent (1-90) *"
                    : "Amount (PKR) *"}
                </Label>
                <Input
                  id="cp-val"
                  type="number"
                  min={1}
                  max={discountType === "PERCENTAGE" ? 90 : undefined}
                  required
                  value={discountValue}
                  onChange={(e) => setDiscountValue(Number(e.target.value) || 1)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cp-min">Min Subtotal (PKR)</Label>
                <Input
                  id="cp-min"
                  type="number"
                  min={0}
                  value={minOrderPkr}
                  onChange={(e) => setMinOrderPkr(Number(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cp-max">Max Cap (PKR)</Label>
                <Input
                  id="cp-max"
                  type="number"
                  min={1}
                  value={maxDiscountPkr}
                  onChange={(e) => setMaxDiscountPkr(e.target.value)}
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="cp-limit">Usage Limit</Label>
                <Input
                  id="cp-limit"
                  type="number"
                  min={1}
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                  placeholder="Unlimited"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cp-exp">Expires On</Label>
                <Input
                  id="cp-exp"
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="size-4 accent-[#10B981]"
              />
              Coupon is Active
            </label>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="emerald" disabled={saving}>
                {saving ? "Saving..." : "Save Coupon"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
