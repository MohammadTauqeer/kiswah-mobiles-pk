import { describe, expect, it } from "vitest";
import {
  DEFAULT_PAYMENT_ACCOUNTS,
  formatPaymentDetailsStrings,
  parsePaymentAccounts,
} from "@/lib/payment-accounts";
import { updateStoreSettingsSchema } from "@/schemas/settings.schema";

describe("Pakistani payment account parsing & settings schema", () => {
  it("parses legacy seeded StoreSettings payment strings into structured account fields", () => {
    const parsed = parsePaymentAccounts({
      bankTransferDetails:
        "Meezan Bank | Account Title: Kiswah Mobiles PK | IBAN: PK42MEZN0001230104567890",
      raastDetails: "Raast ID: 03002450125 | Title: Kiswah Mobiles PK",
      easypaisaDetails:
        "Easypaisa Mobile Account: 03002450125 (Kiswah Mobiles PK)",
      jazzcashDetails:
        "JazzCash Mobile Account: 03002450125 (Kiswah Mobiles PK)",
    });

    expect(parsed.easypaisa.accountTitle).toBe("Kiswah Mobiles PK");
    expect(parsed.easypaisa.accountNumber).toBe("03002450125");
    expect(parsed.jazzcash.accountTitle).toBe("Kiswah Mobiles PK");
    expect(parsed.jazzcash.accountNumber).toBe("03002450125");
    expect(parsed.bankTransfer.bankName).toBe("Meezan Bank");
    expect(parsed.bankTransfer.accountTitle).toBe("Kiswah Mobiles PK");
    expect(parsed.bankTransfer.accountNumber).toBe("PK42MEZN0001230104567890");
    expect(parsed.bankTransfer.raastId).toBe("03002450125");
  });

  it("round-trips structured paymentAccounts through formatPaymentDetailsStrings and parsePaymentAccounts", () => {
    const customAccounts = {
      easypaisa: {
        accountTitle: "Kiswah Electronics KHI",
        accountNumber: "03112233445",
        instructions: "Mention Order ID in Easypaisa remarks.",
      },
      jazzcash: {
        accountTitle: "Kiswah Mobile Desk",
        accountNumber: "03019988776",
        instructions: "Instant wallet transfer.",
      },
      bankTransfer: {
        bankName: "HBL",
        accountTitle: "Kiswah Enterprises",
        accountNumber: "PK99HABB0009998887776665",
        raastId: "03019988776",
        instructions: "IBFT or Raast accepted.",
      },
    };

    const serialized = formatPaymentDetailsStrings(customAccounts);
    const parsed = parsePaymentAccounts(serialized);

    expect(parsed).toEqual(customAccounts);
  });

  it("validates structured paymentAccounts in updateStoreSettingsSchema", () => {
    const valid = updateStoreSettingsSchema.safeParse({
      storeName: "Kiswah-Mobiles.PK",
      shopAddress: "Shop No. W125, Bhittai Colony, Korangi Crossing, Karachi",
      supportPhone: "+92-300-2450125",
      supportEmail: "support@kiswah-mobiles.pk",
      karachiDeliveryFeePkr: 500,
      supportedKarachiZones: ["Bhittai Colony", "Korangi Crossing"],
      paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
    });

    expect(valid.success).toBe(true);
  });
});
