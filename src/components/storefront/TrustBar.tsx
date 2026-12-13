import { Award, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import * as React from "react";

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "100% Original Products",
    description: "Sealed factory stock & PTA-approved smartphones",
  },
  {
    icon: Award,
    title: "Official Brand Warranty",
    description: "Verified warranty claims with serial tracking",
  },
  {
    icon: Truck,
    title: "Karachi Delivery & Shop Pickup",
    description: "Flat Rs. 500 Karachi delivery or Rs. 0 Korangi pickup",
  },
  {
    icon: RefreshCw,
    title: "Easy 7-Day Replacement",
    description: "Hassle-free check & replacement on sealed defects",
  },
] as const;

export function TrustBar(): React.ReactElement {
  return (
    <section
      aria-label="Store guarantees"
      className="mx-auto max-w-7xl px-4 py-8 sm:px-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="emerald-hover-surface flex items-start gap-3.5 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#6D28D9]/25 bg-[#6D28D9]/10 text-[#059669] dark:border-[#6D28D9]/40 dark:bg-[#6D28D9]/15 dark:text-[#10B981]">
                <Icon className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  {pillar.title}
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {pillar.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
