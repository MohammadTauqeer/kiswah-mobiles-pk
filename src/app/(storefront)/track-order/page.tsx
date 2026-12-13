"use client";

import { MapPin, PackageSearch, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { OrderTimeline } from "@/components/storefront/OrderTimeline";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPkr } from "@/lib/currency";
import { SHOP_ADDRESS } from "@/lib/karachi-zones";
import type { OrderTrackingDTO } from "@/services/order.service";

function TrackOrderContent(): React.ReactElement {
  const searchParams = useSearchParams();
  const initialOrderNumber = searchParams.get("orderNumber") ?? "";

  const [orderNumber, setOrderNumber] = React.useState(initialOrderNumber);
  const [phone, setPhone] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<OrderTrackingDTO | null>(null);

  async function handleLookup(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const qs = new URLSearchParams({
        orderNumber: orderNumber.trim().toUpperCase(),
        phone: phone.trim(),
      });
      const res = await fetch(`/api/orders/track?${qs.toString()}`);
      const data: unknown = await res.json();

      if (!res.ok) {
        const msg =
          typeof data === "object" &&
          data !== null &&
          "message" in data &&
          typeof data.message === "string"
            ? data.message
            : "Order not found.";
        setErrorMsg(msg);
        toast.error(msg);
        return;
      }

      setResult(data as OrderTrackingDTO);
    } catch {
      const msg = "Network error while checking order status.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-semibold tracking-wider uppercase text-[#059669] dark:text-[#10B981]">
          Self-Service Order Lookup
        </p>
        <h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
          Track Your Order
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Enter your Order ID (e.g. KSW-2026-0001) and the Pakistani mobile
          number used at checkout.
        </p>
      </div>

      <form
        onSubmit={handleLookup}
        className="grid gap-4 rounded-2xl border border-border bg-card p-6 sm:grid-cols-12 sm:items-end"
      >
        <div className="space-y-2 sm:col-span-5">
          <Label htmlFor="track-order-id">Order ID</Label>
          <Input
            id="track-order-id"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="KSW-2026-0001"
          />
        </div>

        <div className="space-y-2 sm:col-span-5">
          <Label htmlFor="track-phone">Phone Number</Label>
          <Input
            id="track-phone"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="03001234567"
          />
        </div>

        <div className="sm:col-span-2">
          <Button type="submit" disabled={loading} className="w-full">
            <Search className="size-4" aria-hidden="true" />
            {loading ? "..." : "Track"}
          </Button>
        </div>
      </form>

      {loading && (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      )}

      {errorMsg && !loading && (
        <div
          role="alert"
          className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-5 text-sm text-[#B91C1C] dark:text-[#FCA5A5]"
        >
          {errorMsg}
        </div>
      )}

      {result && !loading && (
        <div className="space-y-6 rounded-2xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <p className="text-xs text-muted-foreground">Order Reference</p>
              <h2 className="font-mono text-xl font-bold text-foreground">
                {result.orderNumber}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="emerald">{result.status}</Badge>
              <Badge variant="secondary">{result.paymentMethod}</Badge>
              <Badge>
                Payment: {result.paymentStatus.replace(/_/g, " ")}
              </Badge>
            </div>
          </div>

          <OrderTimeline
            status={result.status}
            fulfillmentType={result.fulfillmentType}
          />

          <div className="grid gap-4 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-secondary/70 dark:bg-background p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                {result.fulfillmentType === "STORE_PICKUP"
                  ? "Pickup Counter"
                  : "Karachi Delivery Destination"}
              </p>
              <p className="mt-1.5 text-foreground">{result.deliveryAddress}</p>
            </div>

            <div className="rounded-xl border border-border bg-secondary/70 dark:bg-background p-4">
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                Total Summary
              </p>
              <p className="mt-1.5 font-mono text-lg font-bold text-[#059669] dark:text-[#10B981]">
                {formatPkr(result.totalPkr)}
              </p>
              <p className="text-xs text-muted-foreground">
                Subtotal {formatPkr(result.subtotalPkr)} &bull; Fee{" "}
                {formatPkr(result.deliveryFeePkr)}
                {result.discountPkr > 0
                  ? ` • Discount -${formatPkr(result.discountPkr)}`
                  : ""}
              </p>
            </div>
          </div>

          <div className="divide-y divide-border rounded-xl border border-border bg-secondary/70 dark:bg-background px-4">
            {result.items.map((item) => (
              <div
                key={`${item.sku}-${item.variantName}`}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-foreground">
                    {item.productTitle}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.variantName} &times; {item.quantity}
                  </p>
                </div>
                <span className="font-mono text-foreground">
                  {formatPkr(item.lineTotalPkr)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {!result && !loading && !errorMsg && (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
          <PackageSearch
            className="size-5 shrink-0 text-[#6D28D9]"
            aria-hidden="true"
          />
          <span>
            Orders placed at Kiswah-Mobiles.PK receive an instant{" "}
            <strong className="text-foreground">KSW-2026-XXXX</strong> tracking
            ID.
          </span>
        </div>
      )}

      {/* Prominent Physical Shop Card */}
      <div className="rounded-2xl border border-border bg-card p-5 text-sm">
        <p className="flex items-start gap-2.5 font-semibold text-foreground">
          <MapPin
            className="mt-0.5 size-4 shrink-0 text-[#059669] dark:text-[#10B981]"
            aria-hidden="true"
          />
          <span>Physical Store &amp; Pickup Desk: {SHOP_ADDRESS}</span>
        </p>
      </div>
    </div>
  );
}

export default function TrackOrderPage(): React.ReactElement {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-4xl space-y-4 px-4 py-10">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      }
    >
      <TrackOrderContent />
    </React.Suspense>
  );
}
