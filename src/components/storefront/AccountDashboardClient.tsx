"use client";

import { LogOut, MapPin, Package, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import type { SavedAddressOption } from "@/components/storefront/CheckoutForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatPkr } from "@/lib/currency";
import type { OrderConfirmationDTO } from "@/services/order.service";

interface AccountDashboardClientProps {
  user: {
    name: string;
    email: string;
    phone: string | null;
  };
  orders: OrderConfirmationDTO[];
  initialAddresses: SavedAddressOption[];
  supportedZones: string[];
}

export function AccountDashboardClient({
  user,
  orders,
  initialAddresses,
  supportedZones,
}: AccountDashboardClientProps): React.ReactElement {
  const router = useRouter();
  const [addresses, setAddresses] = React.useState(initialAddresses);
  const [label, setLabel] = React.useState("Home");
  const [recipientName, setRecipientName] = React.useState(user.name);
  const [phone, setPhone] = React.useState(user.phone ?? "");
  const [karachiZone, setKarachiZone] = React.useState(
    supportedZones[0] ?? "Bhittai Colony",
  );
  const [streetAddress, setStreetAddress] = React.useState("");
  const [savingAddress, setSavingAddress] = React.useState(false);

  async function handleLogout(): Promise<void> {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out.");
    router.push("/");
    router.refresh();
  }

  async function handleAddAddress(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setSavingAddress(true);

    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          recipientName,
          phone,
          city: "Karachi",
          karachiZone,
          streetAddress,
          isDefault: addresses.length === 0,
        }),
      });

      const data = (await res.json()) as {
        address?: SavedAddressOption;
        message?: string;
      };
      if (!res.ok || !data.address) {
        toast.error(data.message ?? "Could not save address.");
        return;
      }

      setAddresses((prev) => [data.address!, ...prev]);
      setStreetAddress("");
      toast.success("Saved Karachi address.");
    } catch {
      toast.error("Network error saving address.");
    } finally {
      setSavingAddress(false);
    }
  }

  async function handleDeleteAddress(id: string): Promise<void> {
    try {
      const res = await fetch(
        `/api/account/addresses?id=${encodeURIComponent(id)}`,
        { method: "DELETE" },
      );
      if (!res.ok) {
        toast.error("Unable to delete address.");
        return;
      }
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      toast.info("Address removed.");
    } catch {
      toast.error("Network error deleting address.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-semibold tracking-wider uppercase text-[#059669] dark:text-[#10B981]">
            Customer Account
          </p>
          <h1 className="mt-1 text-2xl font-bold text-foreground">
            Welcome, {user.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            {user.email} {user.phone ? `• ${user.phone}` : ""}
          </p>
        </div>

        <Button type="button" variant="outline" onClick={handleLogout}>
          <LogOut className="size-4" aria-hidden="true" />
          Sign Out
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Order History */}
        <section className="space-y-4 lg:col-span-7">
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <Package
              className="size-5 text-[#059669] dark:text-[#10B981]"
              aria-hidden="true"
            />
            Your Order History ({orders.length})
          </h2>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-8 text-center">
              <p className="text-sm text-muted-foreground">
                You haven&apos;t placed an order while signed in yet.
              </p>
              <Button asChild className="mt-4">
                <Link href="/products">Browse Genuine Products</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <article
                  key={order.orderNumber}
                  className="emerald-hover-surface rounded-xl border border-border bg-card p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/order-confirmation/${order.orderNumber}`}
                      className="font-mono text-base font-bold text-foreground hover:text-[#059669] dark:hover:text-[#10B981]"
                    >
                      {order.orderNumber}
                    </Link>
                    <div className="flex items-center gap-2">
                      <Badge variant="emerald">{order.status}</Badge>
                      <span className="font-mono text-sm font-bold text-[#059669] dark:text-[#10B981]">
                        {formatPkr(order.totalPkr)}
                      </span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {order.fulfillmentType === "STORE_PICKUP"
                      ? "Store Pickup (Rs. 0)"
                      : `Karachi Delivery (${order.karachiZone ?? "Karachi"})`}{" "}
                    &bull; {order.paymentMethod} &bull;{" "}
                    {new Date(order.createdAt).toLocaleDateString("en-PK")}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Saved Karachi Addresses */}
        <section className="space-y-4 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <MapPin className="size-5 text-[#6D28D9]" aria-hidden="true" />
            Saved Karachi Addresses
          </h2>

          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-border bg-card p-4 text-sm"
            >
              <div>
                <p className="font-semibold text-foreground">
                  {addr.label} — {addr.karachiZone}
                </p>
                <p className="text-xs text-text-secondary">
                  {addr.recipientName} ({addr.phone})
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {addr.streetAddress}, {addr.city}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteAddress(addr.id)}
                aria-label={`Delete ${addr.label} address`}
                className="text-text-tertiary hover:text-[#EF4444] cursor-pointer"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </button>
            </div>
          ))}

          <form
            onSubmit={handleAddAddress}
            className="space-y-3 rounded-2xl border border-border bg-card p-5"
          >
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Plus
                className="size-4 text-[#059669] dark:text-[#10B981]"
                aria-hidden="true"
              />
              Add Karachi Delivery Address
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="addr-label">Label</Label>
                <Input
                  id="addr-label"
                  required
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder="Home / Office"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="addr-zone">Karachi Zone</Label>
                <Select value={karachiZone} onValueChange={setKarachiZone}>
                  <SelectTrigger id="addr-zone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {supportedZones.map((zone) => (
                      <SelectItem key={zone} value={zone}>
                        {zone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="addr-recipient">Recipient</Label>
                <Input
                  id="addr-recipient"
                  required
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="addr-phone">Mobile</Label>
                <Input
                  id="addr-phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03001234567"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="addr-street">Street Address (Karachi)</Label>
              <Textarea
                id="addr-street"
                required
                minLength={5}
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                placeholder="House / Flat / Shop No., Sector / Block"
              />
            </div>

            <Button type="submit" disabled={savingAddress} className="w-full">
              {savingAddress ? "Saving..." : "Save Karachi Address"}
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}
