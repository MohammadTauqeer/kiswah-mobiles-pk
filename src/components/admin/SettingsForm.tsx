"use client";

import { Building2, Landmark, Plus, Save, Smartphone, X } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatPkr } from "@/lib/currency";
import type { PublicStoreSettingsDTO } from "@/services/settings.service";

export interface SettingsFormProps {
  initialSettings: PublicStoreSettingsDTO;
}

export function SettingsForm({
  initialSettings,
}: SettingsFormProps): React.ReactElement {
  const [storeName, setStoreName] = React.useState(initialSettings.storeName);
  const [shopAddress, setShopAddress] = React.useState(
    initialSettings.shopAddress,
  );
  const [supportPhone, setSupportPhone] = React.useState(
    initialSettings.supportPhone,
  );
  const [supportEmail, setSupportEmail] = React.useState(
    initialSettings.supportEmail,
  );
  const [karachiDeliveryFeePkr, setKarachiDeliveryFeePkr] = React.useState(
    initialSettings.karachiDeliveryFeePkr,
  );
  const [zones, setZones] = React.useState<string[]>(
    initialSettings.supportedKarachiZones,
  );
  const [newZone, setNewZone] = React.useState("");

  // Easypaisa Direct Transfer
  const [easypaisaTitle, setEasypaisaTitle] = React.useState(
    initialSettings.paymentAccounts.easypaisa.accountTitle,
  );
  const [easypaisaNumber, setEasypaisaNumber] = React.useState(
    initialSettings.paymentAccounts.easypaisa.accountNumber,
  );
  const [easypaisaNote, setEasypaisaNote] = React.useState(
    initialSettings.paymentAccounts.easypaisa.instructions,
  );

  // JazzCash Direct Transfer
  const [jazzcashTitle, setJazzcashTitle] = React.useState(
    initialSettings.paymentAccounts.jazzcash.accountTitle,
  );
  const [jazzcashNumber, setJazzcashNumber] = React.useState(
    initialSettings.paymentAccounts.jazzcash.accountNumber,
  );
  const [jazzcashNote, setJazzcashNote] = React.useState(
    initialSettings.paymentAccounts.jazzcash.instructions,
  );

  // Bank Transfer / Raast
  const [bankName, setBankName] = React.useState(
    initialSettings.paymentAccounts.bankTransfer.bankName,
  );
  const [bankTitle, setBankTitle] = React.useState(
    initialSettings.paymentAccounts.bankTransfer.accountTitle,
  );
  const [bankAccountNumber, setBankAccountNumber] = React.useState(
    initialSettings.paymentAccounts.bankTransfer.accountNumber,
  );
  const [raastId, setRaastId] = React.useState(
    initialSettings.paymentAccounts.bankTransfer.raastId,
  );
  const [bankNote, setBankNote] = React.useState(
    initialSettings.paymentAccounts.bankTransfer.instructions,
  );

  const [saving, setSaving] = React.useState(false);

  function addZone(): void {
    const trimmed = newZone.trim();
    if (!trimmed) {
      return;
    }
    if (zones.some((z) => z.toLowerCase() === trimmed.toLowerCase())) {
      toast.info("This Karachi zone is already active.");
      return;
    }
    setZones([...zones, trimmed]);
    setNewZone("");
  }

  function removeZone(zoneToRemove: string): void {
    if (zones.length <= 1) {
      toast.error("At least one Karachi delivery zone must remain active.");
      return;
    }
    setZones(zones.filter((z) => z !== zoneToRemove));
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeName,
          shopAddress,
          supportPhone,
          supportEmail,
          karachiDeliveryFeePkr: Number(karachiDeliveryFeePkr),
          supportedKarachiZones: zones,
          paymentAccounts: {
            easypaisa: {
              accountTitle: easypaisaTitle,
              accountNumber: easypaisaNumber,
              instructions: easypaisaNote,
            },
            jazzcash: {
              accountTitle: jazzcashTitle,
              accountNumber: jazzcashNumber,
              instructions: jazzcashNote,
            },
            bankTransfer: {
              bankName,
              accountTitle: bankTitle,
              accountNumber: bankAccountNumber,
              raastId,
              instructions: bankNote,
            },
          },
        }),
      });
      const json = (await res.json()) as {
        message?: string;
        settings?: PublicStoreSettingsDTO;
      };
      if (!res.ok) {
        toast.error(json.message ?? "Unable to save store settings.");
        return;
      }
      if (json.settings) {
        setEasypaisaTitle(json.settings.paymentAccounts.easypaisa.accountTitle);
        setEasypaisaNumber(json.settings.paymentAccounts.easypaisa.accountNumber);
        setEasypaisaNote(json.settings.paymentAccounts.easypaisa.instructions);
        setJazzcashTitle(json.settings.paymentAccounts.jazzcash.accountTitle);
        setJazzcashNumber(json.settings.paymentAccounts.jazzcash.accountNumber);
        setJazzcashNote(json.settings.paymentAccounts.jazzcash.instructions);
        setBankName(json.settings.paymentAccounts.bankTransfer.bankName);
        setBankTitle(json.settings.paymentAccounts.bankTransfer.accountTitle);
        setBankAccountNumber(json.settings.paymentAccounts.bankTransfer.accountNumber);
        setRaastId(json.settings.paymentAccounts.bankTransfer.raastId);
        setBankNote(json.settings.paymentAccounts.bankTransfer.instructions);
      }
      toast.success("Store settings saved and logged to AuditLog.");
    } catch {
      toast.error("Network error saving store settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Super Admin Configuration
          </p>
          <h1 className="text-2xl font-bold text-[#FAFAFA]">Store Settings</h1>
          <p className="text-sm text-[#A1A1AA]">
            Manage Karachi delivery fees, active zones, shop pickup address, and
            Pakistani payment accounts displayed at checkout.
          </p>
        </div>

        <Button type="submit" variant="emerald" disabled={saving}>
          <Save className="size-4" aria-hidden="true" />
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="size-4 text-[#10B981]" aria-hidden="true" />
              Store Identity &amp; Karachi Delivery Fee
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="set-name">Store Name *</Label>
              <Input
                id="set-name"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="set-address">
                Physical Shop &amp; Pickup Address *
              </Label>
              <Input
                id="set-address"
                required
                value={shopAddress}
                onChange={(e) => setShopAddress(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="set-phone">Support Phone *</Label>
                <Input
                  id="set-phone"
                  required
                  value={supportPhone}
                  onChange={(e) => setSupportPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-email">Support Email *</Label>
                <Input
                  id="set-email"
                  type="email"
                  required
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="set-fee">
                Flat Karachi Local Delivery Fee (PKR) *
              </Label>
              <Input
                id="set-fee"
                type="number"
                min={0}
                max={10000}
                required
                value={karachiDeliveryFeePkr}
                onChange={(e) =>
                  setKarachiDeliveryFeePkr(Math.max(0, Number(e.target.value) || 0))
                }
              />
              <p className="text-xs text-[#10B981]">
                Active rate: {formatPkr(karachiDeliveryFeePkr)} · Store Pickup
                is always Rs. 0.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Supported Karachi Delivery Zones ({zones.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={newZone}
                onChange={(e) => setNewZone(e.target.value)}
                placeholder="Add Karachi neighborhood (e.g., Malir Cantt)"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addZone();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addZone}>
                <Plus className="size-4" aria-hidden="true" />
                Add
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              {zones.map((zone) => (
                <Badge
                  key={zone}
                  variant="secondary"
                  className="gap-1.5 py-1 pr-1.5 pl-2.5"
                >
                  <span>{zone}</span>
                  <button
                    type="button"
                    onClick={() => removeZone(zone)}
                    aria-label={`Remove zone ${zone}`}
                    className="rounded-full p-0.5 text-[#A1A1AA] hover:text-[#EF4444] cursor-pointer"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pakistani Payment Account Details */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[#FAFAFA]">
            Pakistani Payment Account Details (Checkout)
          </h2>
          <p className="text-xs text-[#A1A1AA]">
            Customers see these account titles, mobile/account numbers, IBAN, and
            Raast ID with a one-click Copy button when choosing digital transfer.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Easypaisa */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Smartphone
                  className="size-4 text-[#10B981]"
                  aria-hidden="true"
                />
                Easypaisa Direct Transfer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="set-ep-title">Account Title *</Label>
                <Input
                  id="set-ep-title"
                  required
                  value={easypaisaTitle}
                  onChange={(e) => setEasypaisaTitle(e.target.value)}
                  placeholder="Kiswah Mobiles PK"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-ep-number">Mobile / Account Number *</Label>
                <Input
                  id="set-ep-number"
                  required
                  value={easypaisaNumber}
                  onChange={(e) => setEasypaisaNumber(e.target.value)}
                  placeholder="03002450125"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-ep-note">Transfer Note (Optional)</Label>
                <Textarea
                  id="set-ep-note"
                  rows={2}
                  value={easypaisaNote}
                  onChange={(e) => setEasypaisaNote(e.target.value)}
                  placeholder="Send exact total via Easypaisa app"
                />
              </div>
            </CardContent>
          </Card>

          {/* JazzCash */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Smartphone
                  className="size-4 text-[#A78BFA]"
                  aria-hidden="true"
                />
                JazzCash Direct Transfer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="set-jc-title">Account Title *</Label>
                <Input
                  id="set-jc-title"
                  required
                  value={jazzcashTitle}
                  onChange={(e) => setJazzcashTitle(e.target.value)}
                  placeholder="Kiswah Mobiles PK"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-jc-number">Mobile / Account Number *</Label>
                <Input
                  id="set-jc-number"
                  required
                  value={jazzcashNumber}
                  onChange={(e) => setJazzcashNumber(e.target.value)}
                  placeholder="03002450125"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-jc-note">Transfer Note (Optional)</Label>
                <Textarea
                  id="set-jc-note"
                  rows={2}
                  value={jazzcashNote}
                  onChange={(e) => setJazzcashNote(e.target.value)}
                  placeholder="Send exact total via JazzCash app"
                />
              </div>
            </CardContent>
          </Card>

          {/* Bank Transfer / Raast */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Landmark
                  className="size-4 text-[#10B981]"
                  aria-hidden="true"
                />
                Bank Transfer / Raast
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="set-bank-name">Bank Name *</Label>
                <Input
                  id="set-bank-name"
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Meezan Bank"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-bank-title">Account Title *</Label>
                <Input
                  id="set-bank-title"
                  required
                  value={bankTitle}
                  onChange={(e) => setBankTitle(e.target.value)}
                  placeholder="Kiswah Mobiles PK"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-bank-iban">IBAN / Account Number *</Label>
                <Input
                  id="set-bank-iban"
                  required
                  value={bankAccountNumber}
                  onChange={(e) => setBankAccountNumber(e.target.value)}
                  placeholder="PK42MEZN0001230104567890"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-raast-id">Raast ID *</Label>
                <Input
                  id="set-raast-id"
                  required
                  value={raastId}
                  onChange={(e) => setRaastId(e.target.value)}
                  placeholder="03002450125"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="set-bank-note">Transfer Note (Optional)</Label>
                <Textarea
                  id="set-bank-note"
                  rows={2}
                  value={bankNote}
                  onChange={(e) => setBankNote(e.target.value)}
                  placeholder="Use IBFT or zero-fee Raast ID"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
