import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";
import { CheckoutForm } from "@/components/storefront/CheckoutForm";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { StoreSettingsService } from "@/services/settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout — Karachi Delivery & Store Pickup",
  description:
    "Complete your Kiswah-Mobiles.PK order via Karachi Local Delivery (Rs. 500 flat) or Rs. 0 Store Pickup at Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi.",
};

export default async function CheckoutPage(): Promise<React.ReactElement> {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    redirect("/account?redirect=/checkout");
  }

  const [settings, savedAddresses] = await Promise.all([
    StoreSettingsService.getPublicSettings(),
    prisma.customerAddress.findMany({
      where: { userId: currentUser.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        label: true,
        recipientName: true,
        phone: true,
        city: true,
        karachiZone: true,
        streetAddress: true,
      },
    }),
  ]);

  return (
    <CheckoutForm
      settings={settings}
      initialUser={{
        name: currentUser.name,
        email: currentUser.email,
        phone: currentUser.phone,
      }}
      savedAddresses={savedAddresses}
    />
  );
}
