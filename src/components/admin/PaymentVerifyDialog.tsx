"use client";

import { CheckCircle2, ExternalLink, Receipt, XCircle } from "lucide-react";
import Image from "next/image";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { formatPkr } from "@/lib/currency";
import type { AdminOrderDTO } from "@/services/order.service";

interface PaymentVerifyDialogProps {
  order: AdminOrderDTO | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOrderUpdated: (updated: AdminOrderDTO) => void;
}

export function PaymentVerifyDialog({
  order,
  open,
  onOpenChange,
  onOrderUpdated,
}: PaymentVerifyDialogProps): React.ReactElement {
  const [note, setNote] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    setNote("");
  }, [order?.id]);

  if (!order) {
    return <></>;
  }

  const isDigitalPayment = order.paymentMethod !== "COD";

  async function submitDecision(
    decision: "VERIFIED" | "REJECTED",
  ): Promise<void> {
    if (!order) {
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/payment`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision,
          note: note.trim() || undefined,
        }),
      });
      const json = (await res.json()) as {
        message?: string;
        order?: AdminOrderDTO;
      };
      if (!res.ok || !json.order) {
        toast.error(json.message ?? "Unable to update payment verification.");
        return;
      }
      toast.success(
        decision === "VERIFIED"
          ? `Verified ${order.paymentMethod} payment for ${order.orderNumber}.`
          : `Rejected payment receipt for ${order.orderNumber}.`,
      );
      onOrderUpdated(json.order);
      onOpenChange(false);
    } catch {
      toast.error("Network error verifying payment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="dark max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Receipt className="size-5 text-[#10B981]" aria-hidden="true" />
            Order Inspection · {order.orderNumber}
          </DialogTitle>
          <DialogDescription>
            Review customer details, itemized PKR totals, and digital payment
            proof before fulfillment.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#27272A] bg-[#09090B] p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Customer & Fulfillment
              </p>
              <p className="mt-1 font-medium text-[#FAFAFA]">
                {order.customerName}
              </p>
              <p className="font-mono text-xs text-[#A1A1AA]">
                {order.customerPhone}
              </p>
              {order.customerEmail && (
                <p className="text-xs text-[#A1A1AA]">{order.customerEmail}</p>
              )}
              <p className="mt-2 text-xs text-[#D4D4D8]">
                <span className="font-semibold text-[#10B981]">
                  {order.fulfillmentType === "STORE_PICKUP"
                    ? "Store Pickup"
                    : `Karachi Delivery (${order.karachiZone ?? "Karachi"})`}
                  :
                </span>{" "}
                {order.deliveryAddress}
              </p>
              {order.customerNotes && (
                <p className="mt-1.5 rounded border border-[#27272A] bg-[#111116] p-2 text-xs text-[#A1A1AA]">
                  Note: {order.customerNotes}
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Payment Summary
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                <Badge variant="default">{order.paymentMethod}</Badge>
                <Badge
                  variant={
                    order.paymentStatus === "VERIFIED"
                      ? "emerald"
                      : order.paymentStatus === "REJECTED"
                        ? "destructive"
                        : "secondary"
                  }
                >
                  {order.paymentStatus}
                </Badge>
              </div>
              {order.transactionId && (
                <p className="mt-2 text-xs text-[#D4D4D8]">
                  Transaction ID:{" "}
                  <span className="font-mono font-semibold text-[#FAFAFA]">
                    {order.transactionId}
                  </span>
                </p>
              )}
              <div className="mt-2 space-y-1 text-xs text-[#A1A1AA]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatPkr(order.subtotalPkr)}</span>
                </div>
                {order.discountPkr > 0 && (
                  <div className="flex justify-between text-[#10B981]">
                    <span>Discount ({order.couponCode})</span>
                    <span className="font-mono">
                      -{formatPkr(order.discountPkr)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span className="font-mono">
                    {formatPkr(order.deliveryFeePkr)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#27272A] pt-1 text-sm font-bold text-[#FAFAFA]">
                  <span>Total</span>
                  <span className="font-mono text-[#10B981]">
                    {formatPkr(order.totalPkr)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Items ({order.items.length})
            </p>
            <div className="space-y-1.5 text-xs">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.sku}-${idx}`}
                  className="flex items-center justify-between gap-2 border-b border-[#27272A]/60 pb-1.5 last:border-0 last:pb-0"
                >
                  <div>
                    <span className="font-medium text-[#FAFAFA]">
                      {item.productTitle}
                    </span>{" "}
                    <span className="text-[#A1A1AA]">
                      ({item.variantName} · {item.sku})
                    </span>
                  </div>
                  <div className="shrink-0 font-mono text-[#D4D4D8]">
                    {item.quantity} × {formatPkr(item.unitPricePkr)} ={" "}
                    <span className="text-[#10B981]">
                      {formatPkr(item.lineTotalPkr)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {order.paymentReceiptUrl && (
            <div className="rounded-xl border border-[#27272A] bg-[#09090B] p-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                  Uploaded Payment Receipt
                </p>
                <a
                  href={order.paymentReceiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[#10B981] hover:underline"
                >
                  Open full size
                  <ExternalLink className="size-3" aria-hidden="true" />
                </a>
              </div>
              <div className="relative h-64 w-full overflow-hidden rounded-lg border border-[#27272A] bg-[#111116]">
                <Image
                  src={order.paymentReceiptUrl}
                  alt={`Payment receipt for ${order.orderNumber}`}
                  fill
                  sizes="600px"
                  className="object-contain"
                />
              </div>
            </div>
          )}

          {isDigitalPayment && (
            <div className="space-y-1.5">
              <Label htmlFor="verify-note">
                Verification / Rejection Note (Logged to AuditLog)
              </Label>
              <Input
                id="verify-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Confirmed Raast reference in Meezan Bank portal"
              />
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Close
          </Button>
          {isDigitalPayment && (
            <>
              <Button
                type="button"
                variant="destructive"
                disabled={submitting}
                onClick={() => submitDecision("REJECTED")}
              >
                <XCircle className="size-4" aria-hidden="true" />
                Reject Receipt
              </Button>
              <Button
                type="button"
                variant="emerald"
                disabled={submitting}
                onClick={() => submitDecision("VERIFIED")}
              >
                <CheckCircle2 className="size-4" aria-hidden="true" />
                Verify Payment
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
