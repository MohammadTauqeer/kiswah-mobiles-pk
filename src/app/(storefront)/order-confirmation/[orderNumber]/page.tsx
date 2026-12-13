import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  PackageSearch,
  Truck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPkr } from "@/lib/currency";
import { formatPaymentMethodLabel } from "@/lib/payment-accounts";
import { OrderService } from "@/services/order.service";

export const dynamic = "force-dynamic";

type ParamsInput = Promise<{ orderNumber: string }>;

export async function generateMetadata({
  params,
}: {
  params: ParamsInput;
}): Promise<Metadata> {
  const { orderNumber } = await params;
  return {
    title: `Order Confirmed — ${orderNumber.toUpperCase()}`,
  };
}

export default async function OrderConfirmationPage({
  params,
}: {
  params: ParamsInput;
}): Promise<React.ReactElement> {
  const { orderNumber } = await params;
  const order = await OrderService.getOrderConfirmation(orderNumber);

  if (!order) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12">
      <div className="rounded-2xl border border-[#10B981]/50 bg-card p-8 text-center">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full border border-[#10B981]/40 bg-[#10B981]/15">
          <CheckCircle2
            className="size-9 text-[#059669] dark:text-[#10B981]"
            aria-hidden="true"
          />
        </div>
        <p className="mt-4 text-xs font-semibold tracking-wider uppercase text-[#059669] dark:text-[#10B981]">
          Order Confirmed
        </p>
        <h1 className="mt-1 font-mono text-2xl font-extrabold text-foreground sm:text-3xl">
          {order.orderNumber}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Thank you, <strong className="text-foreground">{order.customerName}</strong>.
          Save your Order ID and phone number ({order.customerPhone}) to track
          fulfillment status anytime.
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Badge variant="emerald">Status: {order.status}</Badge>
          <Badge variant="secondary">
            Payment: {formatPaymentMethodLabel(order.paymentMethod)}
          </Badge>
          <Badge>
            Verification: {order.paymentStatus.replace(/_/g, " ")}
          </Badge>
        </div>
      </div>

      {order.paymentMethod !== "COD" &&
        order.paymentStatus === "PENDING_VERIFICATION" && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-[#F59E0B]/50 bg-[#F59E0B]/10 p-4 text-sm text-[#92400E] dark:text-[#FDE68A]"
          >
            <Clock className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">
                Payment Verification Pending — Dispatch Begins Only After Admin
                Payment Verification
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                Your {formatPaymentMethodLabel(order.paymentMethod)} order is
                currently <strong>PENDING</strong> with payment status{" "}
                <strong>PENDING VERIFICATION</strong>. Dispatch or Store Pickup
                confirmation begins only after an admin verifies your
                Transaction ID and uploaded receipt screenshot.
              </p>
            </div>
          </div>
        )}

      {order.paymentMethod !== "COD" && order.paymentStatus === "REJECTED" && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-[#EF4444]/50 bg-[#EF4444]/10 p-4 text-sm text-[#B91C1C] dark:text-[#FCA5A5]"
        >
          <AlertTriangle
            className="mt-0.5 size-5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">Payment Verification Rejected</p>
            <p className="mt-1 text-xs leading-relaxed">
              Your digital payment proof could not be verified. Please contact
              Kiswah-Mobiles.PK support with a valid payment receipt before
              dispatch can begin.
            </p>
          </div>
        </div>
      )}

      {/* Fulfillment & Address Details */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5 text-sm">
          <h2 className="flex items-center gap-2 font-semibold text-foreground">
            <Truck
              className="size-4 text-[#059669] dark:text-[#10B981]"
              aria-hidden="true"
            />
            {order.fulfillmentType === "STORE_PICKUP"
              ? "Store Pickup Details"
              : "Karachi Delivery Address"}
          </h2>
          <p className="mt-2 text-text-secondary">{order.deliveryAddress}</p>
          {order.karachiZone && (
            <p className="mt-1 text-xs text-muted-foreground">
              Karachi Zone: {order.karachiZone}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card p-5 text-sm">
          <h2 className="flex items-center gap-2 font-semibold text-foreground">
            <MapPin className="size-4 text-[#6D28D9]" aria-hidden="true" />
            Kiswah-Mobiles.PK Shop Address
          </h2>
          <p className="mt-2 text-text-secondary">{order.shopAddress}</p>
          {order.transactionId && (
            <p className="mt-2 font-mono text-xs text-[#059669] dark:text-[#10B981]">
              TxID: {order.transactionId}
            </p>
          )}
          {order.paymentReceiptUrl && (
            <p className="mt-1 text-xs text-[#059669] dark:text-[#10B981]">
              Payment receipt screenshot attached for verification
            </p>
          )}
        </div>
      </div>

      {/* Itemized PKR Breakdown */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <h2 className="text-base font-semibold text-foreground">
          Itemized PKR Summary
        </h2>
        <div className="mt-4 divide-y divide-border">
          {order.items.map((item) => (
            <div
              key={`${item.sku}-${item.variantName}`}
              className="flex items-center justify-between gap-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-foreground">
                  {item.productTitle}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.variantName} &bull; SKU: {item.sku} &times;{" "}
                  {item.quantity}
                </p>
              </div>
              <span className="font-mono font-semibold text-foreground">
                {formatPkr(item.lineTotalPkr)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span className="font-mono text-foreground">
              {formatPkr(order.subtotalPkr)}
            </span>
          </div>
          {order.discountPkr > 0 && (
            <div className="flex justify-between text-[#059669] dark:text-[#34D399]">
              <span>Discount</span>
              <span className="font-mono">
                &minus;{formatPkr(order.discountPkr)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-muted-foreground">
            <span>
              {order.fulfillmentType === "STORE_PICKUP"
                ? "Store Pickup"
                : "Karachi Delivery Fee"}
            </span>
            <span className="font-mono text-foreground">
              {formatPkr(order.deliveryFeePkr)}
            </span>
          </div>
          <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-foreground">
            <span>Total</span>
            <span className="font-mono text-[#059669] dark:text-[#10B981]">
              {formatPkr(order.totalPkr)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg">
          <Link href={`/track-order?orderNumber=${order.orderNumber}`}>
            <PackageSearch className="size-4" aria-hidden="true" />
            Track This Order
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/products">Continue Shopping</Link>
        </Button>
      </div>
    </div>
  );
}
