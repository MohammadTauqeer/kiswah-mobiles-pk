import { Mail, MapPin, Phone, ShieldCheck, Truck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPkr } from "@/lib/currency";
import { StoreSettingsService } from "@/services/settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Store Pickup Location — Korangi Crossing, Karachi",
  description:
    "Visit Kiswah-Mobiles.PK at Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi for Rs. 0 Store Pickup or order Karachi delivery for a flat Rs. 500.",
};

export default async function ContactPage(): Promise<React.ReactElement> {
  const settings = await StoreSettingsService.getPublicSettings();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-semibold tracking-wider uppercase text-[#059669] dark:text-[#10B981]">
          Physical Store &amp; Support
        </p>
        <h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
          Contact &amp; Karachi Store Location
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          100% genuine electronics &amp; mobile accessories backed by physical
          counter support in Karachi.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Prominent Shop Location Card */}
        <section className="emerald-hover-surface space-y-4 rounded-2xl border border-border bg-card p-6">
          <Badge variant="emerald">Rs. 0 Store Pickup Counter</Badge>
          <h2 className="text-xl font-bold text-foreground">
            {settings.storeName} — Physical Shop
          </h2>
          <p className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground">
            <MapPin
              className="mt-0.5 size-5 shrink-0 text-[#059669] dark:text-[#10B981]"
              aria-hidden="true"
            />
            <span>{settings.shopAddress}</span>
          </p>
          <div className="space-y-2 border-t border-border pt-4 text-sm text-text-secondary">
            <p className="flex items-center gap-2.5">
              <Phone
                className="size-4 text-[#059669] dark:text-[#10B981]"
                aria-hidden="true"
              />
              <span>{settings.supportPhone}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail
                className="size-4 text-[#6D28D9] dark:text-[#A78BFA]"
                aria-hidden="true"
              />
              <span>{settings.supportEmail}</span>
            </p>
          </div>
          <div className="pt-2">
            <Button asChild>
              <Link href="/products">Shop Catalog &amp; Reserve Pickup</Link>
            </Button>
          </div>
        </section>

        {/* Karachi Delivery Zones Card */}
        <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
              <Truck
                className="size-5 text-[#059669] dark:text-[#10B981]"
                aria-hidden="true"
              />
              Karachi Local Delivery
            </h2>
            <Badge>{formatPkr(settings.karachiDeliveryFeePkr)} Flat</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            We deliver strictly inside supported Karachi zones for a flat{" "}
            <strong className="text-foreground">
              {formatPkr(settings.karachiDeliveryFeePkr)}
            </strong>{" "}
            fee (no free delivery, no nationwide shipping).
          </p>
          <div className="flex flex-wrap gap-1.5">
            {settings.supportedKarachiZones.map((zone) => (
              <Badge key={zone} variant="secondary">
                {zone}
              </Badge>
            ))}
          </div>
          <p className="flex items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
            <ShieldCheck
              className="size-4 text-[#059669] dark:text-[#10B981]"
              aria-hidden="true"
            />
            Accepted: COD, Bank Transfer, Raast, Easypaisa, and JazzCash.
          </p>
        </section>
      </div>
    </div>
  );
}
