"use client";

import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { formatPkr } from "@/lib/currency";
import { buildOrderSlipPaymentSummary } from "@/lib/order-slip";
import type { AdminOrderDTO } from "@/services/order.service";

interface CodSlipViewProps {
  order: AdminOrderDTO;
  storeName: string;
  shopAddress: string;
  supportPhone: string;
}

export function CodSlipView({
  order,
  storeName,
  shopAddress,
  supportPhone,
}: CodSlipViewProps): React.ReactElement {
  const slipPayment = buildOrderSlipPaymentSummary(order);

  return (
    <div className="space-y-4">
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/orders">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Orders
          </Link>
        </Button>
        <Button
          type="button"
          variant="emerald"
          size="sm"
          onClick={() => window.print()}
        >
          <Printer className="size-4" aria-hidden="true" />
          {slipPayment.isCod
            ? "Print COD / Pickup Slip"
            : "Print Dispatch / Pickup Slip"}
        </Button>
      </div>

      <div className="mx-auto max-w-3xl rounded-xl border border-[#27272A] bg-white p-6 text-zinc-900 shadow-lg sm:p-8 print:max-w-none print:border-0 print:p-0 print:shadow-none">
        <div className="flex flex-col justify-between gap-4 border-b-2 border-zinc-900 pb-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-purple-700">
              Official Dispatch & Fulfillment Slip
            </p>
            <h1 className="text-2xl font-extrabold text-zinc-900">
              {storeName}
            </h1>
            <p className="mt-1 text-xs text-zinc-700">
              Origin Hub: {shopAddress}
            </p>
            <p className="text-xs text-zinc-700">Support: {supportPhone}</p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-semibold uppercase text-zinc-500">
              Order Number
            </p>
            <p className="font-mono text-xl font-bold text-zinc-900">
              {order.orderNumber}
            </p>
            <p className="mt-1 text-xs text-zinc-600">
              Date:{" "}
              {new Date(order.createdAt).toLocaleString("en-PK", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
            <p className="mt-1 inline-block rounded bg-zinc-900 px-2 py-0.5 text-[11px] font-bold uppercase text-white">
              {slipPayment.fulfillmentBadge}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-b border-zinc-300 pb-5 sm:grid-cols-2">
          <div className="rounded-lg border border-zinc-300 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Recipient / Pickup Customer
            </p>
            <p className="mt-1 text-base font-bold text-zinc-900">
              {order.customerName}
            </p>
            <p className="font-mono text-sm font-semibold text-zinc-800">
              {order.customerPhone}
            </p>
            <p className="mt-2 text-xs text-zinc-700">
              <span className="font-semibold">Address:</span>{" "}
              {order.deliveryAddress}
            </p>
            {order.karachiZone && (
              <p className="mt-0.5 text-xs text-zinc-700">
                <span className="font-semibold">Karachi Zone:</span>{" "}
                {order.karachiZone}
              </p>
            )}
            {order.customerNotes && (
              <p className="mt-2 rounded bg-zinc-100 p-2 text-xs text-zinc-700">
                <span className="font-semibold">Instructions:</span>{" "}
                {order.customerNotes}
              </p>
            )}
          </div>

          <div className="flex flex-col justify-between rounded-lg border-2 border-zinc-900 bg-zinc-50 p-3.5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Payment & Verification
              </p>
              <p className="mt-1 text-sm font-bold text-zinc-900">
                Method: {order.paymentMethod}
              </p>
              <p className="text-xs text-zinc-700">
                Verification: {order.paymentStatus}
              </p>
              {order.transactionId && (
                <p className="font-mono text-xs text-zinc-700">
                  Txn ID: {order.transactionId}
                </p>
              )}
              <p className="mt-1 text-xs text-zinc-700">
                Order Stage: <span className="font-semibold">{order.status}</span>
              </p>
            </div>

            <div className="mt-4 border-t border-zinc-300 pt-2">
              {slipPayment.isCod ? (
                <>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                    {slipPayment.sectionLabel}
                  </p>
                  <p className="font-mono text-2xl font-extrabold text-zinc-900">
                    {formatPkr(slipPayment.codAmountDuePkr)}
                  </p>
                  <p className="text-[11px] font-medium text-zinc-600">
                    {slipPayment.paymentInstruction}
                  </p>
                </>
              ) : slipPayment.tone === "verified" ? (
                <div className="rounded-md border border-emerald-700 bg-emerald-50 p-2.5">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-800">
                    {slipPayment.statusHeadline}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-emerald-700">
                    {slipPayment.paymentInstruction}
                  </p>
                </div>
              ) : (
                <div className="rounded-md border-2 border-red-700 bg-red-50 p-2.5">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-red-800">
                    {slipPayment.statusHeadline}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold text-red-700">
                    {slipPayment.paymentInstruction}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b-2 border-zinc-900 text-[11px] uppercase text-zinc-600">
                <th className="py-2 pr-2">SKU</th>
                <th className="py-2 pr-2">Product / Variant</th>
                <th className="py-2 px-2 text-right">Unit (PKR)</th>
                <th className="py-2 px-2 text-right">Qty</th>
                <th className="py-2 pl-2 text-right">Total (PKR)</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={`${item.sku}-${idx}`} className="border-b border-zinc-200">
                  <td className="py-2 pr-2 font-mono text-[11px] text-zinc-700">
                    {item.sku}
                  </td>
                  <td className="py-2 pr-2">
                    <div className="font-semibold text-zinc-900">
                      {item.productTitle}
                    </div>
                    <div className="text-[11px] text-zinc-600">
                      {item.variantName}
                    </div>
                  </td>
                  <td className="py-2 px-2 text-right font-mono">
                    {formatPkr(item.unitPricePkr)}
                  </td>
                  <td className="py-2 px-2 text-right font-mono">
                    {item.quantity}
                  </td>
                  <td className="py-2 pl-2 text-right font-mono font-semibold">
                    {formatPkr(item.lineTotalPkr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 flex flex-col items-end gap-1 border-t border-zinc-300 pt-4 text-xs">
          <div className="flex w-full max-w-xs justify-between">
            <span className="text-zinc-600">Subtotal</span>
            <span className="font-mono">{formatPkr(order.subtotalPkr)}</span>
          </div>
          {order.discountPkr > 0 && (
            <div className="flex w-full max-w-xs justify-between text-emerald-700">
              <span>Discount ({order.couponCode ?? "PROMO"})</span>
              <span className="font-mono">-{formatPkr(order.discountPkr)}</span>
            </div>
          )}
          <div className="flex w-full max-w-xs justify-between">
            <span className="text-zinc-600">
              {order.fulfillmentType === "STORE_PICKUP"
                ? "Store Pickup Fee"
                : "Karachi Delivery Fee"}
            </span>
            <span className="font-mono">{formatPkr(order.deliveryFeePkr)}</span>
          </div>
          <div className="mt-1 flex w-full max-w-xs justify-between border-t-2 border-zinc-900 pt-2 text-sm font-bold">
            <span>Invoice Total</span>
            <span className="font-mono">{formatPkr(order.totalPkr)}</span>
          </div>
        </div>

        <div className="mt-6 border-t border-dashed border-zinc-400 pt-3 text-center text-[11px] text-zinc-600">
          Thank you for shopping at {storeName} · 100% Genuine Electronics &
          Accessories · {shopAddress}
        </div>
      </div>
    </div>
  );
}
