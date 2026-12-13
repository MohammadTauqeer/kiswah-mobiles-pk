import { Prisma } from "@prisma/client";
import {
  DEFAULT_KARACHI_DELIVERY_FEE_PKR,
  DEFAULT_KARACHI_ZONES,
  SHOP_ADDRESS,
  SHOP_NAME,
} from "@/lib/karachi-zones";
import {
  DEFAULT_PAYMENT_ACCOUNTS,
  DEFAULT_PAYMENT_DETAIL_STRINGS,
  formatPaymentDetailsStrings,
  parsePaymentAccounts,
  type PaymentAccountsDTO,
} from "@/lib/payment-accounts";
import { prisma } from "@/lib/prisma";
import {
  updateStoreSettingsSchema,
  type UpdateStoreSettingsInput,
} from "@/schemas/settings.schema";
import { AuditService } from "@/services/audit.service";

export interface PublicStoreSettingsDTO {
  storeName: string;
  shopAddress: string;
  supportPhone: string;
  supportEmail: string;
  karachiDeliveryFeePkr: number;
  supportedKarachiZones: string[];
  paymentInstructions: {
    bankTransfer: string;
    raast: string;
    easypaisa: string;
    jazzcash: string;
  };
  paymentAccounts: PaymentAccountsDTO;
  updatedAt: string;
}

export interface SettingsActor {
  id: string;
  email: string;
}

function parseKarachiZones(raw: Prisma.JsonValue): string[] {
  if (Array.isArray(raw)) {
    const zones = raw.filter(
      (item): item is string => typeof item === "string" && item.trim().length > 0,
    );
    if (zones.length > 0) {
      return zones;
    }
  }
  return [...DEFAULT_KARACHI_ZONES];
}

function buildPublicSettingsDTO(record: {
  storeName: string;
  shopAddress: string;
  supportPhone: string;
  supportEmail: string;
  karachiDeliveryFeePkr: number;
  supportedKarachiZones: Prisma.JsonValue;
  bankTransferDetails: string;
  raastDetails: string;
  easypaisaDetails: string;
  jazzcashDetails: string;
  updatedAt: Date;
}): PublicStoreSettingsDTO {
  return {
    storeName: record.storeName,
    shopAddress: record.shopAddress,
    supportPhone: record.supportPhone,
    supportEmail: record.supportEmail,
    karachiDeliveryFeePkr: record.karachiDeliveryFeePkr,
    supportedKarachiZones: parseKarachiZones(record.supportedKarachiZones),
    paymentInstructions: {
      bankTransfer: record.bankTransferDetails,
      raast: record.raastDetails,
      easypaisa: record.easypaisaDetails,
      jazzcash: record.jazzcashDetails,
    },
    paymentAccounts: parsePaymentAccounts({
      bankTransferDetails: record.bankTransferDetails,
      raastDetails: record.raastDetails,
      easypaisaDetails: record.easypaisaDetails,
      jazzcashDetails: record.jazzcashDetails,
    }),
    updatedAt: record.updatedAt.toISOString(),
  };
}

export class StoreSettingsService {
  public static async getPublicSettings(): Promise<PublicStoreSettingsDTO> {
    const existing = await prisma.storeSettings.findUnique({
      where: { id: "default" },
    });

    if (!existing) {
      return {
        storeName: SHOP_NAME,
        shopAddress: SHOP_ADDRESS,
        supportPhone: "+92-300-2450125",
        supportEmail: "support@kiswah-mobiles.pk",
        karachiDeliveryFeePkr: DEFAULT_KARACHI_DELIVERY_FEE_PKR,
        supportedKarachiZones: [...DEFAULT_KARACHI_ZONES],
        paymentInstructions: {
          bankTransfer: DEFAULT_PAYMENT_DETAIL_STRINGS.bankTransferDetails,
          raast: DEFAULT_PAYMENT_DETAIL_STRINGS.raastDetails,
          easypaisa: DEFAULT_PAYMENT_DETAIL_STRINGS.easypaisaDetails,
          jazzcash: DEFAULT_PAYMENT_DETAIL_STRINGS.jazzcashDetails,
        },
        paymentAccounts: {
          easypaisa: { ...DEFAULT_PAYMENT_ACCOUNTS.easypaisa },
          jazzcash: { ...DEFAULT_PAYMENT_ACCOUNTS.jazzcash },
          bankTransfer: { ...DEFAULT_PAYMENT_ACCOUNTS.bankTransfer },
        },
        updatedAt: new Date(0).toISOString(),
      };
    }

    return buildPublicSettingsDTO(existing);
  }

  public static async updateSettings(
    rawInput: UpdateStoreSettingsInput,
    actor: SettingsActor,
  ): Promise<PublicStoreSettingsDTO> {
    const data = updateStoreSettingsSchema.parse(rawInput);

    const formattedDetails = data.paymentAccounts
      ? formatPaymentDetailsStrings(data.paymentAccounts)
      : {
          bankTransferDetails: data.bankTransferDetails!,
          raastDetails: data.raastDetails!,
          easypaisaDetails: data.easypaisaDetails!,
          jazzcashDetails: data.jazzcashDetails!,
        };

    const updated = await prisma.$transaction(async (tx) => {
      const record = await tx.storeSettings.upsert({
        where: { id: "default" },
        create: {
          id: "default",
          storeName: data.storeName,
          shopAddress: data.shopAddress,
          supportPhone: data.supportPhone,
          supportEmail: data.supportEmail,
          karachiDeliveryFeePkr: data.karachiDeliveryFeePkr,
          supportedKarachiZones: data.supportedKarachiZones,
          bankTransferDetails: formattedDetails.bankTransferDetails,
          raastDetails: formattedDetails.raastDetails,
          easypaisaDetails: formattedDetails.easypaisaDetails,
          jazzcashDetails: formattedDetails.jazzcashDetails,
        },
        update: {
          storeName: data.storeName,
          shopAddress: data.shopAddress,
          supportPhone: data.supportPhone,
          supportEmail: data.supportEmail,
          karachiDeliveryFeePkr: data.karachiDeliveryFeePkr,
          supportedKarachiZones: data.supportedKarachiZones,
          bankTransferDetails: formattedDetails.bankTransferDetails,
          raastDetails: formattedDetails.raastDetails,
          easypaisaDetails: formattedDetails.easypaisaDetails,
          jazzcashDetails: formattedDetails.jazzcashDetails,
        },
      });

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "SETTINGS_UPDATED",
          entityType: "StoreSettings",
          entityId: "default",
          summary: `Updated StoreSettings (Karachi delivery fee: Rs. ${data.karachiDeliveryFeePkr}, ${data.supportedKarachiZones.length} active zones)`,
          metadata: {
            karachiDeliveryFeePkr: data.karachiDeliveryFeePkr,
            zoneCount: data.supportedKarachiZones.length,
          },
        },
        tx,
      );

      return record;
    });

    return buildPublicSettingsDTO(updated);
  }
}
