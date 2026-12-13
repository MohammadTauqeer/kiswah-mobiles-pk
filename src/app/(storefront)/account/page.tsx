import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import * as React from "react";
import { AccountDashboardClient } from "@/components/storefront/AccountDashboardClient";
import { CustomerAuthForm } from "@/components/storefront/CustomerAuthForm";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser } from "@/lib/auth";
import { sanitizeRedirectPath } from "@/lib/auth-redirect";
import { prisma } from "@/lib/prisma";
import { OrderService } from "@/services/order.service";
import { StoreSettingsService } from "@/services/settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Customer Account & Order History",
};

type SearchParamsInput = Promise<{ redirect?: string }>;

export default async function AccountPage({
  searchParams,
}: {
  searchParams: SearchParamsInput;
}): Promise<React.ReactElement> {
  const [{ redirect: rawRedirect }, user] = await Promise.all([
    searchParams,
    getCurrentUser(),
  ]);
  const safeRedirect = sanitizeRedirectPath(rawRedirect);

  if (user && safeRedirect) {
    redirect(safeRedirect);
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-6">
        <React.Suspense
          fallback={
            <div className="mx-auto max-w-md px-4 py-10">
              <Skeleton className="h-96 rounded-2xl" />
            </div>
          }
        >
          <CustomerAuthForm
            mode="login"
            redirectTo={safeRedirect}
            allowModeToggle
          />
        </React.Suspense>

        <div className="mt-2 text-center">
          <Button asChild variant="ghost" size="sm">
            <Link href="/track-order">Track an Existing Order</Link>
          </Button>
        </div>
      </div>
    );
  }

  const [orders, addresses, settings] = await Promise.all([
    OrderService.listCustomerOrders(user.id),
    prisma.customerAddress.findMany({
      where: { userId: user.id },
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
    StoreSettingsService.getPublicSettings(),
  ]);

  return (
    <AccountDashboardClient
      user={{ name: user.name, email: user.email, phone: user.phone }}
      orders={orders}
      initialAddresses={addresses}
      supportedZones={settings.supportedKarachiZones}
    />
  );
}
