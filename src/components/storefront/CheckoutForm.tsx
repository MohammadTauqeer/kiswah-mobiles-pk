"use client";

import {
  AlertCircle,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Landmark,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Truck,
  Upload,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { useCart } from "@/components/storefront/CartProvider";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { formatPkr } from "@/lib/currency";
import {
  calculateDeliveryFeePkr,
  isKarachiCity,
  type FulfillmentMode,
} from "@/lib/karachi-zones";
import {
  MAX_RECEIPT_IMAGE_BYTES,
  validateTransactionId,
  type PaymentMethodInput,
} from "@/schemas/checkout.schema";
import type { PublicStoreSettingsDTO } from "@/services/settings.service";

export interface SavedAddressOption {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  city: string;
  karachiZone: string;
  streetAddress: string;
}

interface CheckoutFormProps {
  settings: PublicStoreSettingsDTO;
  initialUser: {
    name: string;
    email: string;
    phone: string | null;
  } | null;
  savedAddresses: SavedAddressOption[];
}

interface PaymentCardOption {
  value: Extract<
    PaymentMethodInput,
    "COD" | "EASYPAISA" | "JAZZCASH" | "BANK_TRANSFER"
  >;
  label: string;
  badge: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

async function compressReceiptImageIfNeeded(file: File): Promise<File> {
  const TARGET_UNCOMPRESSED_THRESHOLD_BYTES = 350 * 1024;
  if (
    file.size <= TARGET_UNCOMPRESSED_THRESHOLD_BYTES ||
    typeof document === "undefined"
  ) {
    return file;
  }

  return new Promise<File>((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();

    img.onload = () => {
      try {
        const maxDim = 1400;
        const scale = Math.min(
          1,
          maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1),
        );
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const tryEncode = (quality: number) => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                resolve(file);
                return;
              }
              if (blob.size > MAX_RECEIPT_IMAGE_BYTES && quality > 0.65) {
                tryEncode(0.65);
                return;
              }
              if (blob.size < file.size) {
                resolve(
                  new File([blob], "receipt.jpg", {
                    type: blob.type || "image/jpeg",
                  }),
                );
                return;
              }
              resolve(file);
            },
            "image/jpeg",
            quality,
          );
        };

        tryEncode(0.84);
      } catch {
        resolve(file);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy
    }
  }

  if (typeof document === "undefined") {
    return false;
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function CheckoutForm({
  settings,
  initialUser,
  savedAddresses,
}: CheckoutFormProps): React.ReactElement {
  const router = useRouter();
  const { items, coupon, isHydrated, subtotalPkr, discountPkr, clearCart } =
    useCart();

  const [idempotencyKey] = React.useState<string>(() =>
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-1111-4111-8111-000000000000`,
  );

  const [fulfillmentType, setFulfillmentType] =
    React.useState<FulfillmentMode>("KARACHI_DELIVERY");
  const [customerName, setCustomerName] = React.useState(
    initialUser?.name ?? "",
  );
  const [customerPhone, setCustomerPhone] = React.useState(
    initialUser?.phone ?? "",
  );
  const [customerEmail, setCustomerEmail] = React.useState(
    initialUser?.email ?? "",
  );
  const [city, setCity] = React.useState("Karachi");
  const [karachiZone, setKarachiZone] = React.useState(
    settings.supportedKarachiZones[0] ?? "Bhittai Colony",
  );
  const [streetAddress, setStreetAddress] = React.useState("");
  const [customerNotes, setCustomerNotes] = React.useState("");

  const [paymentMethod, setPaymentMethod] =
    React.useState<PaymentMethodInput>("COD");
  const [transactionId, setTransactionId] = React.useState("");
  const [receiptUrl, setReceiptUrl] = React.useState("");
  const [receiptError, setReceiptError] = React.useState<string | null>(null);
  const [copiedField, setCopiedField] = React.useState<string | null>(null);
  const [uploadingReceipt, setUploadingReceipt] = React.useState(false);
  const [submittingOrder, setSubmittingOrder] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);

  const paymentOptions: readonly PaymentCardOption[] = React.useMemo(
    () => [
      {
        value: "COD",
        label: "Cash on Delivery (COD)",
        badge: "Pay on Arrival",
        description: `Pay cash upon Karachi delivery or at ${settings.shopAddress}`,
        icon: Banknote,
      },
      {
        value: "EASYPAISA",
        label: "Easypaisa Direct Transfer",
        badge: "Mobile Wallet",
        description:
          "Send exact PKR total via Easypaisa & submit both Transaction ID and receipt screenshot",
        icon: Smartphone,
      },
      {
        value: "JAZZCASH",
        label: "JazzCash Direct Transfer",
        badge: "Mobile Wallet",
        description:
          "Send exact PKR total via JazzCash & submit both Transaction ID and receipt screenshot",
        icon: Smartphone,
      },
      {
        value: "BANK_TRANSFER",
        label: "Bank Transfer / Raast",
        badge: "IBFT & Raast",
        description:
          "Direct IBFT bank transfer or Raast — Transaction ID & receipt screenshot required",
        icon: Landmark,
      },
    ],
    [settings.shopAddress],
  );

  const cityIsKarachi = isKarachiCity(city);
  const outOfCityBlocked =
    fulfillmentType === "KARACHI_DELIVERY" && !cityIsKarachi;

  const deliveryFeePkr = calculateDeliveryFeePkr(
    fulfillmentType,
    settings.karachiDeliveryFeePkr,
  );
  const totalPkr = Math.max(0, subtotalPkr - discountPkr) + deliveryFeePkr;

  function applySavedAddress(addressId: string): void {
    const selected = savedAddresses.find((a) => a.id === addressId);
    if (!selected) {
      return;
    }
    setFulfillmentType("KARACHI_DELIVERY");
    setCustomerName(selected.recipientName);
    setCustomerPhone(selected.phone);
    setCity(selected.city);
    setKarachiZone(selected.karachiZone);
    setStreetAddress(selected.streetAddress);
    toast.success(`Loaded saved address "${selected.label}".`);
  }

  async function handleCopyAccountValue(
    key: string,
    value: string,
    label: string,
  ): Promise<void> {
    const copied = await copyTextToClipboard(value);
    if (copied) {
      setCopiedField(key);
      toast.success(`${label} copied: ${value}`);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === key ? null : prev));
      }, 2000);
    } else {
      toast.error(`Unable to copy automatically. Please copy manually: ${value}`);
    }
  }

  async function handleReceiptUpload(
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> {
    const inputEl = e.currentTarget;
    const file = inputEl.files?.[0];
    if (!file) {
      return;
    }

    setUploadingReceipt(true);
    setReceiptError(null);
    setServerError(null);

    try {
      const preparedFile = await compressReceiptImageIfNeeded(file);
      if (preparedFile.size > MAX_RECEIPT_IMAGE_BYTES) {
        const msg =
          "Receipt screenshot is larger than 2 MB even after compression. Please upload a smaller or cropped screenshot.";
        setReceiptUrl("");
        setReceiptError(msg);
        toast.error(msg);
        return;
      }

      const formData = new FormData();
      formData.append("file", preparedFile);
      formData.append("paymentMethod", paymentMethod);
      if (transactionId.trim().length > 0) {
        formData.append("transactionId", transactionId.trim());
      }

      const res = await fetch("/api/uploads/receipt", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as { url?: string; message?: string };
      if (!res.ok || !data.url) {
        const msg =
          data.message ??
          "Invalid receipt image. Please upload a valid Easypaisa, JazzCash, or Bank transaction screenshot.";
        setReceiptUrl("");
        setReceiptError(msg);
        toast.error(msg);
        return;
      }

      setReceiptUrl(data.url);
      setReceiptError(null);
      toast.success("Payment receipt screenshot verified and attached.");
    } catch {
      const msg = "Network error verifying payment receipt.";
      setReceiptError(msg);
      toast.error(msg);
    } finally {
      inputEl.value = "";
      setUploadingReceipt(false);
    }
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setServerError(null);

    if (outOfCityBlocked) {
      const msg = `Delivery is strictly limited to Karachi supported zones (flat Rs. ${settings.karachiDeliveryFeePkr}). Please enter Karachi or switch to Rs. 0 Store Pickup.`;
      setServerError(msg);
      toast.error(msg);
      return;
    }

    const trimmedTxId = transactionId.trim();
    const trimmedReceipt = receiptUrl.trim();
    if (paymentMethod !== "COD") {
      const txCheck = validateTransactionId(trimmedTxId);
      if (!txCheck.valid) {
        const msg =
          txCheck.message ??
          "Please enter a valid 10 to 20 character Transaction ID / TID.";
        setServerError(msg);
        toast.error(msg);
        return;
      }

      if (trimmedReceipt.length === 0) {
        const msg =
          "Payment receipt screenshot is required for all Easypaisa, JazzCash, and Bank Transfer orders.";
        setReceiptError(msg);
        setServerError(msg);
        toast.error(msg);
        return;
      }
    }

    setSubmittingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          fulfillmentType,
          customerName,
          customerPhone,
          customerEmail,
          city: fulfillmentType === "STORE_PICKUP" ? "Karachi" : city,
          karachiZone:
            fulfillmentType === "STORE_PICKUP" ? undefined : karachiZone,
          streetAddress:
            fulfillmentType === "STORE_PICKUP" ? undefined : streetAddress,
          customerNotes,
          paymentMethod,
          transactionId:
            paymentMethod === "COD" || trimmedTxId.length === 0
              ? undefined
              : trimmedTxId,
          paymentReceiptUrl:
            paymentMethod === "COD" || trimmedReceipt.length === 0
              ? undefined
              : trimmedReceipt,
          couponCode: coupon?.code,
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await res.json()) as {
        orderNumber?: string;
        message?: string;
      };

      if (res.status === 401) {
        const msg =
          data.message ??
          "Please sign in or create an account to place an order.";
        toast.error(msg);
        router.push("/account?redirect=/checkout");
        return;
      }

      if (!res.ok || !data.orderNumber) {
        const msg = data.message ?? "Could not place order. Please review details.";
        setServerError(msg);
        toast.error(msg);
        return;
      }

      clearCart();
      toast.success(`Order ${data.orderNumber} placed successfully!`);
      router.push(`/order-confirmation/${data.orderNumber}`);
    } catch {
      const msg = "Network error submitting checkout. Please try again.";
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmittingOrder(false);
    }
  }

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <Skeleton className="h-56 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
          <Skeleton className="h-96 rounded-2xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="flex size-20 items-center justify-center rounded-full border border-border bg-card">
          <ShoppingBag className="size-9 text-[#6D28D9]" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-foreground">
          No items ready for checkout
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Add genuine electronics or accessories to your cart before proceeding
          to Karachi delivery or Store Pickup checkout.
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link href="/products">Shop Catalog</Link>
        </Button>
      </div>
    );
  }

  const activeAccount =
    paymentMethod === "EASYPAISA"
      ? settings.paymentAccounts.easypaisa
      : paymentMethod === "JAZZCASH"
        ? settings.paymentAccounts.jazzcash
        : null;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto max-w-7xl px-4 py-10"
      noValidate={false}
    >
      <div className="mb-8 border-b border-border pb-5">
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          Checkout — Karachi &amp; Store Pickup
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Strict Karachi delivery (flat Rs. {settings.karachiDeliveryFeePkr}, no
          free delivery) or free Rs. 0 pickup at {settings.shopAddress}.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-[#EF4444]/50 bg-[#EF4444]/10 p-4 text-sm text-[#B91C1C] dark:text-[#FCA5A5]"
        >
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Fulfillment Option */}
          <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold text-foreground">
              1. Delivery or Store Pickup
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setFulfillmentType("KARACHI_DELIVERY")}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all cursor-pointer ${
                  fulfillmentType === "KARACHI_DELIVERY"
                    ? "border-[#10B981] bg-[#10B981]/10 ring-1 ring-[#10B981]"
                    : "border-border bg-secondary/70 dark:bg-background hover:border-[#10B981]/60"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Truck
                      className="size-4 text-[#059669] dark:text-[#10B981]"
                      aria-hidden="true"
                    />
                    Karachi Local Delivery
                  </span>
                  <Badge variant="emerald">
                    {formatPkr(settings.karachiDeliveryFeePkr)}
                  </Badge>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Flat {formatPkr(settings.karachiDeliveryFeePkr)} across
                  Korangi Crossing, Bhittai Colony &amp; Karachi zones.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFulfillmentType("STORE_PICKUP")}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all cursor-pointer ${
                  fulfillmentType === "STORE_PICKUP"
                    ? "border-[#10B981] bg-[#10B981]/10 ring-1 ring-[#10B981]"
                    : "border-border bg-secondary/70 dark:bg-background hover:border-[#10B981]/60"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Building2
                      className="size-4 text-[#6D28D9] dark:text-[#A78BFA]"
                      aria-hidden="true"
                    />
                    Store Pickup
                  </span>
                  <Badge>Rs. 0</Badge>
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Collect directly at Shop No. W125, Bhittai Colony, Korangi
                  Crossing.
                </p>
              </button>
            </div>

            {fulfillmentType === "STORE_PICKUP" && (
              <div className="rounded-xl border border-[#6D28D9]/35 bg-[#6D28D9]/10 dark:border-[#6D28D9]/50 dark:bg-[#6D28D9]/15 p-4 text-sm">
                <p className="flex items-start gap-2 font-medium text-foreground">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-[#059669] dark:text-[#10B981]"
                    aria-hidden="true"
                  />
                  <span>Pickup Counter: {settings.shopAddress}</span>
                </p>
                <p className="mt-1 text-xs text-text-secondary">
                  Delivery Fee: Rs. 0. Please wait for order confirmation before
                  visiting our Korangi Crossing counter.
                </p>
              </div>
            )}
          </section>

          {/* 2. Contact & Karachi Address */}
          <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-foreground">
                2. Customer Details
              </h2>
              {savedAddresses.length > 0 && (
                <Select onValueChange={applySavedAddress}>
                  <SelectTrigger className="w-56">
                    <SelectValue placeholder="Fill saved Karachi address" />
                  </SelectTrigger>
                  <SelectContent>
                    {savedAddresses.map((addr) => (
                      <SelectItem key={addr.id} value={addr.id}>
                        {addr.label} — {addr.karachiZone}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="checkout-name">Full Name</Label>
                <Input
                  id="checkout-name"
                  required
                  minLength={2}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Muhammad Bilal"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="checkout-phone">Mobile Number (Pakistan)</Label>
                <Input
                  id="checkout-phone"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="03001234567"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="checkout-email">
                Account Email{" "}
                {initialUser?.email && (
                  <span className="text-xs font-normal text-muted-foreground">
                    (Verified from signed-in account)
                  </span>
                )}
              </Label>
              <Input
                id="checkout-email"
                type="email"
                required={Boolean(initialUser?.email)}
                readOnly={Boolean(initialUser?.email)}
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            {fulfillmentType === "KARACHI_DELIVERY" && (
              <div className="space-y-4 border-t border-border pt-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="checkout-city">City (Karachi Only)</Label>
                    <Input
                      id="checkout-city"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Karachi"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="checkout-zone">Karachi Delivery Zone</Label>
                    <Select
                      value={karachiZone}
                      onValueChange={setKarachiZone}
                    >
                      <SelectTrigger id="checkout-zone">
                        <SelectValue placeholder="Select Karachi area" />
                      </SelectTrigger>
                      <SelectContent>
                        {settings.supportedKarachiZones.map((zone) => (
                          <SelectItem key={zone} value={zone}>
                            {zone}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {outOfCityBlocked && (
                  <div
                    role="alert"
                    className="rounded-xl border border-[#F59E0B]/50 bg-[#F59E0B]/10 p-4 text-xs text-[#92400E] dark:text-[#FDE68A]"
                  >
                    <p className="font-semibold">
                      Karachi-Only Delivery Policy
                    </p>
                    <p className="mt-1 leading-relaxed">
                      We currently deliver strictly inside Karachi supported
                      zones (flat {formatPkr(settings.karachiDeliveryFeePkr)},
                      no nationwide shipping). Enter &ldquo;Karachi&rdquo; or
                      collect free via Store Pickup at {settings.shopAddress}.
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="mt-3"
                      onClick={() => setFulfillmentType("STORE_PICKUP")}
                    >
                      Switch to Rs. 0 Store Pickup
                    </Button>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="checkout-address">
                    Complete Street / House / Shop Address
                  </Label>
                  <Textarea
                    id="checkout-address"
                    required
                    minLength={5}
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="House / Flat / Shop No., Street, Sector / Block, nearby landmark"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="checkout-notes">Order Notes (Optional)</Label>
              <Input
                id="checkout-notes"
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="Call before arriving / preferred pickup timing"
              />
            </div>
          </section>

          {/* 3. Pakistani Payment Methods */}
          <section className="space-y-4 rounded-2xl border border-border bg-card p-6">
            <div>
              <h2 className="text-lg font-semibold text-foreground">
                3. Payment Method
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Choose Cash on Delivery or an instant Pakistani digital transfer
                method below.
              </p>
            </div>

            <fieldset className="grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Select payment method</legend>
              {paymentOptions.map((opt) => {
                const selected = paymentMethod === opt.value;
                const Icon = opt.icon;
                return (
                  <label
                    key={opt.value}
                    className={`group relative flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                      selected
                        ? "border-[#10B981] bg-[#10B981]/10 ring-1 ring-[#10B981]"
                        : "border-border bg-secondary/70 dark:bg-background hover:border-[#10B981]/60"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.value}
                      checked={selected}
                      onChange={() => {
                        setPaymentMethod(opt.value);
                        setReceiptError(null);
                        setServerError(null);
                      }}
                      className="sr-only"
                    />
                    <div className="flex w-full items-start justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <span
                          aria-hidden="true"
                          className={`flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            selected
                              ? "border-[#10B981] bg-[#10B981]"
                              : "border-muted-foreground/50 bg-transparent"
                          }`}
                        >
                          {selected && (
                            <span className="size-1.5 rounded-full bg-white" />
                          )}
                        </span>
                        <Icon
                          className={`size-4 shrink-0 ${
                            opt.value === "COD"
                              ? "text-[#059669] dark:text-[#10B981]"
                              : "text-[#6D28D9] dark:text-[#A78BFA]"
                          }`}
                        />
                        <span>{opt.label}</span>
                      </span>
                      <Badge
                        variant={selected ? "emerald" : "secondary"}
                        className="shrink-0 text-[10px]"
                      >
                        {opt.badge}
                      </Badge>
                    </div>
                    <span className="mt-2 pl-6 text-xs leading-relaxed text-muted-foreground">
                      {opt.description}
                    </span>
                  </label>
                );
              })}
            </fieldset>

            {paymentMethod !== "COD" && (
              <div className="space-y-4 rounded-xl border border-[#6D28D9]/35 bg-secondary/60 dark:border-[#6D28D9]/40 dark:bg-background p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#059669] dark:text-[#10B981]">
                      Send Exact Total
                    </p>
                    <p className="font-mono text-lg font-bold text-foreground">
                      {formatPkr(totalPkr)}
                    </p>
                  </div>
                  <Badge variant="secondary">
                    {paymentMethod === "EASYPAISA"
                      ? "Easypaisa Direct"
                      : paymentMethod === "JAZZCASH"
                        ? "JazzCash Direct"
                        : "Bank Transfer / Raast"}
                  </Badge>
                </div>

                {/* Dynamic Store Account Details + One-Click Copy */}
                {activeAccount && (
                  <div className="space-y-3 rounded-lg border border-border bg-card p-4 text-xs">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Account Title
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-foreground">
                          {activeAccount.accountTitle}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Mobile / Account Number
                        </p>
                        <p className="mt-0.5 font-mono text-sm font-bold text-[#059669] dark:text-[#10B981]">
                          {activeAccount.accountNumber}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                      <p className="text-xs text-muted-foreground">
                        {activeAccount.instructions}
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          void handleCopyAccountValue(
                            paymentMethod,
                            activeAccount.accountNumber,
                            paymentMethod === "EASYPAISA"
                              ? "Easypaisa Account Number"
                              : "JazzCash Account Number",
                          )
                        }
                      >
                        {copiedField === paymentMethod ? (
                          <Check
                            className="size-3.5 text-[#10B981]"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy className="size-3.5" aria-hidden="true" />
                        )}
                        {copiedField === paymentMethod
                          ? "Copied"
                          : "Copy Account Number"}
                      </Button>
                    </div>
                  </div>
                )}

                {(paymentMethod === "BANK_TRANSFER" ||
                  paymentMethod === "RAAST") && (
                  <div className="space-y-3 rounded-lg border border-border bg-card p-4 text-xs">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Bank Name
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-foreground">
                          {settings.paymentAccounts.bankTransfer.bankName}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Account Title
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-foreground">
                          {settings.paymentAccounts.bankTransfer.accountTitle}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          IBAN / Account Number
                        </p>
                        <p className="mt-0.5 break-all font-mono text-sm font-bold text-[#059669] dark:text-[#10B981]">
                          {settings.paymentAccounts.bankTransfer.accountNumber}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Raast ID
                        </p>
                        <p className="mt-0.5 font-mono text-sm font-bold text-[#6D28D9] dark:text-[#A78BFA]">
                          {settings.paymentAccounts.bankTransfer.raastId}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                      <p className="text-xs text-muted-foreground">
                        {settings.paymentAccounts.bankTransfer.instructions}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            void handleCopyAccountValue(
                              "BANK_IBAN",
                              settings.paymentAccounts.bankTransfer
                                .accountNumber,
                              "Bank IBAN / Account Number",
                            )
                          }
                        >
                          {copiedField === "BANK_IBAN" ? (
                            <Check
                              className="size-3.5 text-[#10B981]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Copy className="size-3.5" aria-hidden="true" />
                          )}
                          {copiedField === "BANK_IBAN"
                            ? "Copied"
                            : "Copy Account Number"}
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            void handleCopyAccountValue(
                              "RAAST_ID",
                              settings.paymentAccounts.bankTransfer.raastId,
                              "Raast ID",
                            )
                          }
                        >
                          {copiedField === "RAAST_ID" ? (
                            <Check
                              className="size-3.5 text-[#10B981]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Copy className="size-3.5" aria-hidden="true" />
                          )}
                          {copiedField === "RAAST_ID"
                            ? "Copied"
                            : "Copy Raast ID"}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Transaction ID / Reference */}
                <div className="space-y-2">
                  <Label htmlFor="checkout-txid">
                    Transaction ID / TID{" "}
                    <span className="text-[#EF4444]" aria-hidden="true">
                      *
                    </span>
                  </Label>
                  <Input
                    id="checkout-txid"
                    required
                    minLength={10}
                    maxLength={20}
                    value={transactionId}
                    onChange={(e) => {
                      setTransactionId(e.target.value);
                      setServerError(null);
                    }}
                    placeholder="e.g., 9482019482 or FT260419827361"
                  />
                  <p className="text-xs text-muted-foreground">
                    Required: Enter the 10–20 character Transaction ID / TID
                    from your Easypaisa, JazzCash, Raast, or bank transfer
                    receipt.
                  </p>
                </div>

                {/* Required Payment Screenshot Upload */}
                <div className="space-y-2 border-t border-border/70 pt-3">
                  <Label htmlFor="checkout-receipt">
                    Payment Receipt Screenshot (Required · JPEG / PNG / WebP,
                    max 5 MB){" "}
                    <span className="text-[#EF4444]" aria-hidden="true">
                      *
                    </span>
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Upload the full transaction screenshot showing the wallet/bank
                    name, amount, and Transaction ID. Non-receipt images are
                    automatically rejected.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="checkout-receipt"
                      className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-xs font-medium text-foreground transition-colors hover:border-[#10B981] hover:text-[#059669] dark:hover:text-[#10B981]"
                    >
                      <Upload className="size-4" aria-hidden="true" />
                      {uploadingReceipt
                        ? "Verifying Receipt..."
                        : receiptUrl
                          ? "Replace Receipt"
                          : "Upload Payment Screenshot"}
                    </label>
                    <input
                      id="checkout-receipt"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingReceipt}
                      onChange={handleReceiptUpload}
                      className="sr-only"
                    />
                    {receiptUrl && (
                      <div className="flex items-center gap-2 rounded-lg border border-[#10B981]/40 bg-[#10B981]/10 px-2.5 py-1.5 text-xs text-[#047857] dark:text-[#34D399]">
                        <CheckCircle2
                          className="size-3.5"
                          aria-hidden="true"
                        />
                        <span>Receipt verified &amp; attached</span>
                        <button
                          type="button"
                          onClick={() => {
                            setReceiptUrl("");
                            setReceiptError(null);
                          }}
                          aria-label="Remove uploaded receipt"
                          className="text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          <X className="size-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>

                  {receiptError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-[#EF4444]/50 bg-[#EF4444]/10 p-3 text-xs text-[#B91C1C] dark:text-[#FCA5A5]"
                    >
                      <AlertCircle
                        className="mt-0.5 size-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{receiptError}</span>
                    </div>
                  )}

                  {receiptUrl && (
                    <div className="relative mt-2 h-32 w-48 overflow-hidden rounded-lg border border-border bg-card">
                      <Image
                        src={receiptUrl}
                        alt="Uploaded payment receipt preview"
                        fill
                        unoptimized
                        sizes="192px"
                        className="object-contain"
                      />
                    </div>
                  )}
                </div>

                {/* Admin Verification & Dispatch Notice */}
                <div className="flex items-start gap-2.5 rounded-lg border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3 text-xs text-[#92400E] dark:text-[#FDE68A]">
                  <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">
                      Admin Payment Verification Required Before Dispatch
                    </p>
                    <p className="mt-0.5 leading-relaxed">
                      All digital payment orders start with{" "}
                      <strong>PENDING</strong> order status and{" "}
                      <strong>PENDING VERIFICATION</strong> payment status.
                      Dispatch or Store Pickup confirmation begins only after an
                      admin verifies your Transaction ID and receipt screenshot.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Order Review Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-28 space-y-5 rounded-2xl border border-border bg-card p-6">
            <h2 className="text-lg font-bold text-foreground">
              Order Summary ({items.length} item type{items.length > 1 ? "s" : ""})
            </h2>

            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.variantId}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/70 dark:bg-background p-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {item.productTitle}
                    </p>
                    <p className="text-muted-foreground">
                      {item.variantName} &times; {item.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono font-semibold text-[#059669] dark:text-[#10B981]">
                    {formatPkr(item.unitPricePkr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-mono text-foreground">
                  {formatPkr(subtotalPkr)}
                </span>
              </div>
              {discountPkr > 0 && (
                <div className="flex justify-between text-[#059669] dark:text-[#34D399]">
                  <span>Promo ({coupon?.code})</span>
                  <span className="font-mono">
                    &minus;{formatPkr(discountPkr)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>
                  {fulfillmentType === "STORE_PICKUP"
                    ? "Store Pickup Fee"
                    : "Karachi Flat Delivery"}
                </span>
                <span className="font-mono text-foreground">
                  {formatPkr(deliveryFeePkr)}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-3 text-lg font-bold text-foreground">
                <span>Total Payable</span>
                <span className="font-mono text-[#059669] dark:text-[#10B981]">
                  {formatPkr(totalPkr)}
                </span>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              variant="emerald"
              disabled={submittingOrder || uploadingReceipt || outOfCityBlocked}
              className="w-full"
            >
              {submittingOrder
                ? "Confirming Order..."
                : `Place Order — ${formatPkr(totalPkr)}`}
            </Button>

            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
              <ShieldCheck
                className="size-4 text-[#059669] dark:text-[#10B981]"
                aria-hidden="true"
              />
              Atomic stock protection &bull; KSW-2026-XXXX tracking ID
            </p>
          </div>
        </aside>
      </div>
    </form>
  );
}
