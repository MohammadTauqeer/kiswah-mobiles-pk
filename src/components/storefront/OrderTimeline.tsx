import { CheckCircle2, Clock, PackageCheck, Truck, XCircle } from "lucide-react";
import * as React from "react";
import type { OrderStatus } from "@prisma/client";

interface OrderTimelineProps {
  status: OrderStatus;
  fulfillmentType: "KARACHI_DELIVERY" | "STORE_PICKUP";
}

const TIMELINE_STEPS: ReadonlyArray<{
  key: OrderStatus;
  label: string;
  pickupLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "PENDING", label: "Pending", icon: Clock },
  { key: "CONFIRMED", label: "Confirmed", icon: CheckCircle2 },
  { key: "PACKED", label: "Packed", icon: PackageCheck },
  {
    key: "DISPATCHED",
    label: "Dispatched",
    pickupLabel: "Ready for Pickup",
    icon: Truck,
  },
  {
    key: "DELIVERED",
    label: "Delivered",
    pickupLabel: "Collected",
    icon: CheckCircle2,
  },
];

export function OrderTimeline({
  status,
  fulfillmentType,
}: OrderTimelineProps): React.ReactElement {
  if (status === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-4 text-sm text-[#B91C1C] dark:text-[#FCA5A5]">
        <XCircle className="size-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-semibold">Order Cancelled</p>
          <p className="text-xs">
            This order was cancelled and reserved stock was restored. Contact
            support if you need assistance.
          </p>
        </div>
      </div>
    );
  }

  const activeStepIndex = TIMELINE_STEPS.findIndex((s) => s.key === status);

  return (
    <ol
      aria-label="Order fulfillment progress"
      className="grid gap-3 sm:grid-cols-5"
    >
      {TIMELINE_STEPS.map((step, index) => {
        const Icon = step.icon;
        const completed = index <= activeStepIndex;
        const isCurrent = index === activeStepIndex;
        const displayLabel =
          fulfillmentType === "STORE_PICKUP" && step.pickupLabel
            ? step.pickupLabel
            : step.label;

        return (
          <li
            key={step.key}
            className={`flex items-center gap-3 rounded-xl border p-3 sm:flex-col sm:items-start sm:gap-2 ${
              isCurrent
                ? "border-[#10B981] bg-[#10B981]/12 dark:bg-[#10B981]/15"
                : completed
                  ? "border-[#6D28D9]/40 bg-[#6D28D9]/10 dark:border-[#6D28D9]/50 dark:bg-[#6D28D9]/15"
                  : "border-border bg-secondary/70 dark:bg-background"
            }`}
          >
            <div
              className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                completed
                  ? "bg-[#10B981] text-white dark:text-[#09090B]"
                  : "bg-secondary text-text-tertiary"
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
            </div>
            <div>
              <p
                className={`text-xs font-semibold ${
                  completed ? "text-foreground" : "text-text-tertiary"
                }`}
              >
                {displayLabel}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {isCurrent ? "Current Stage" : completed ? "Completed" : "Upcoming"}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
