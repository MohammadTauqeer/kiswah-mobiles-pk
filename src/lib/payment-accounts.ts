export interface DigitalWalletAccountDTO {
  accountTitle: string;
  accountNumber: string;
  instructions: string;
}

export interface BankRaastAccountDTO {
  bankName: string;
  accountTitle: string;
  accountNumber: string;
  raastId: string;
  instructions: string;
}

export interface PaymentAccountsDTO {
  easypaisa: DigitalWalletAccountDTO;
  jazzcash: DigitalWalletAccountDTO;
  bankTransfer: BankRaastAccountDTO;
}

export const DEFAULT_PAYMENT_ACCOUNTS: PaymentAccountsDTO = {
  easypaisa: {
    accountTitle: "Kiswah Mobiles PK",
    accountNumber: "03002450125",
    instructions:
      "Send the exact PKR total via Easypaisa app and share your Transaction ID or receipt.",
  },
  jazzcash: {
    accountTitle: "Kiswah Mobiles PK",
    accountNumber: "03002450125",
    instructions:
      "Send the exact PKR total via JazzCash app and share your Transaction ID or receipt.",
  },
  bankTransfer: {
    bankName: "Meezan Bank",
    accountTitle: "Kiswah Mobiles PK",
    accountNumber: "PK42MEZN0001230104567890",
    raastId: "03002450125",
    instructions:
      "Transfer via Bank IBFT (IBAN) or zero-fee Raast ID, then submit your Transaction ID or receipt.",
  },
};

export const DEFAULT_PAYMENT_DETAIL_STRINGS = {
  bankTransferDetails: formatBankTransferDetails(DEFAULT_PAYMENT_ACCOUNTS.bankTransfer),
  raastDetails: formatRaastDetails(DEFAULT_PAYMENT_ACCOUNTS.bankTransfer),
  easypaisaDetails: formatWalletDetails("Easypaisa", DEFAULT_PAYMENT_ACCOUNTS.easypaisa),
  jazzcashDetails: formatWalletDetails("JazzCash", DEFAULT_PAYMENT_ACCOUNTS.jazzcash),
} as const;

export function formatWalletDetails(
  provider: "Easypaisa" | "JazzCash",
  account: DigitalWalletAccountDTO,
): string {
  const parts = [
    provider,
    `Account Title: ${account.accountTitle.trim()}`,
    `Account Number: ${account.accountNumber.trim()}`,
  ];
  const note = account.instructions.trim();
  if (note.length > 0) {
    parts.push(`Note: ${note}`);
  }
  return parts.join(" | ");
}

export function formatBankTransferDetails(account: BankRaastAccountDTO): string {
  const parts = [
    account.bankName.trim(),
    `Account Title: ${account.accountTitle.trim()}`,
    `IBAN: ${account.accountNumber.trim()}`,
  ];
  const note = account.instructions.trim();
  if (note.length > 0) {
    parts.push(`Note: ${note}`);
  }
  return parts.join(" | ");
}

export function formatRaastDetails(account: BankRaastAccountDTO): string {
  return `Raast ID: ${account.raastId.trim()} | Title: ${account.accountTitle.trim()}`;
}

export function formatPaymentDetailsStrings(accounts: PaymentAccountsDTO): {
  bankTransferDetails: string;
  raastDetails: string;
  easypaisaDetails: string;
  jazzcashDetails: string;
} {
  return {
    bankTransferDetails: formatBankTransferDetails(accounts.bankTransfer),
    raastDetails: formatRaastDetails(accounts.bankTransfer),
    easypaisaDetails: formatWalletDetails("Easypaisa", accounts.easypaisa),
    jazzcashDetails: formatWalletDetails("JazzCash", accounts.jazzcash),
  };
}

function extractParentheticalTitle(raw: string): string | null {
  const match = raw.match(/\(([^)]+)\)/);
  return match?.[1]?.trim() || null;
}

function extractPhoneOrDigits(raw: string): string | null {
  const ibanMatch = raw.match(/\bPK\d{2}[A-Z0-9]{12,26}\b/i);
  if (ibanMatch) {
    return ibanMatch[0].toUpperCase();
  }
  const phoneMatch = raw.match(/(?:\+92|0)3\d{2}[-\s]?\d{7}/);
  if (phoneMatch) {
    return phoneMatch[0].replace(/[\s-]/g, "");
  }
  const digitsMatch = raw.match(/\b\d{8,24}\b/);
  return digitsMatch?.[0] ?? null;
}

function parseWalletDetails(
  raw: string,
  fallback: DigitalWalletAccountDTO,
): DigitalWalletAccountDTO {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ...fallback };
  }

  let accountTitle = "";
  let accountNumber = "";
  let instructions = "";

  const segments = trimmed.split("|").map((s) => s.trim()).filter(Boolean);
  for (const segment of segments) {
    const colonIdx = segment.indexOf(":");
    if (colonIdx === -1) {
      continue;
    }
    const key = segment.slice(0, colonIdx).trim().toLowerCase();
    const val = segment.slice(colonIdx + 1).trim();

    if (key.includes("title")) {
      accountTitle = val;
    } else if (key.includes("number") || key.includes("mobile") || key.includes("account")) {
      const parenTitle = extractParentheticalTitle(val);
      if (parenTitle && !accountTitle) {
        accountTitle = parenTitle;
      }
      accountNumber = val.replace(/\([^)]*\)/g, "").trim();
    } else if (key.includes("note") || key.includes("instruction")) {
      instructions = val;
    }
  }

  if (!accountTitle) {
    accountTitle = extractParentheticalTitle(trimmed) ?? fallback.accountTitle;
  }
  if (!accountNumber) {
    accountNumber = extractPhoneOrDigits(trimmed) ?? trimmed;
  }

  return {
    accountTitle,
    accountNumber,
    instructions: instructions || fallback.instructions,
  };
}

function parseBankAndRaastDetails(
  bankRaw: string,
  raastRaw: string,
  fallback: BankRaastAccountDTO,
): BankRaastAccountDTO {
  const trimmedBank = bankRaw.trim();
  const trimmedRaast = raastRaw.trim();

  let bankName = "";
  let accountTitle = "";
  let accountNumber = "";
  let raastId = "";
  let instructions = "";

  if (trimmedBank) {
    const segments = trimmedBank.split("|").map((s) => s.trim()).filter(Boolean);
    for (let idx = 0; idx < segments.length; idx += 1) {
      const segment = segments[idx] ?? "";
      const colonIdx = segment.indexOf(":");
      if (colonIdx === -1) {
        if (idx === 0 && !bankName) {
          bankName = segment;
        }
        continue;
      }
      const key = segment.slice(0, colonIdx).trim().toLowerCase();
      const val = segment.slice(colonIdx + 1).trim();

      if (key === "bank" || key === "bank name") {
        bankName = val;
      } else if (key.includes("title")) {
        accountTitle = val;
      } else if (key.includes("iban") || key.includes("account") || key.includes("number")) {
        accountNumber = val;
      } else if (key.includes("raast")) {
        raastId = val;
      } else if (key.includes("note") || key.includes("instruction")) {
        instructions = val;
      }
    }

    if (!accountNumber) {
      accountNumber = extractPhoneOrDigits(trimmedBank) ?? trimmedBank;
    }
  }

  if (trimmedRaast) {
    const segments = trimmedRaast.split("|").map((s) => s.trim()).filter(Boolean);
    for (const segment of segments) {
      const colonIdx = segment.indexOf(":");
      if (colonIdx === -1) {
        continue;
      }
      const key = segment.slice(0, colonIdx).trim().toLowerCase();
      const val = segment.slice(colonIdx + 1).trim();
      if (key.includes("raast")) {
        raastId = val.replace(/\([^)]*\)/g, "").trim();
      } else if (key.includes("title") && !accountTitle) {
        accountTitle = val;
      }
    }

    if (!raastId) {
      raastId = extractPhoneOrDigits(trimmedRaast) ?? trimmedRaast;
    }
    if (!accountTitle) {
      accountTitle = extractParentheticalTitle(trimmedRaast) ?? "";
    }
  }

  return {
    bankName: bankName || fallback.bankName,
    accountTitle: accountTitle || fallback.accountTitle,
    accountNumber: accountNumber || fallback.accountNumber,
    raastId: raastId || fallback.raastId,
    instructions: instructions || fallback.instructions,
  };
}

export function parsePaymentAccounts(raw: {
  bankTransferDetails: string;
  raastDetails: string;
  easypaisaDetails: string;
  jazzcashDetails: string;
}): PaymentAccountsDTO {
  return {
    easypaisa: parseWalletDetails(
      raw.easypaisaDetails,
      DEFAULT_PAYMENT_ACCOUNTS.easypaisa,
    ),
    jazzcash: parseWalletDetails(
      raw.jazzcashDetails,
      DEFAULT_PAYMENT_ACCOUNTS.jazzcash,
    ),
    bankTransfer: parseBankAndRaastDetails(
      raw.bankTransferDetails,
      raw.raastDetails,
      DEFAULT_PAYMENT_ACCOUNTS.bankTransfer,
    ),
  };
}

export function formatPaymentMethodLabel(method: string): string {
  switch (method) {
    case "COD":
      return "Cash on Delivery (COD)";
    case "EASYPAISA":
      return "Easypaisa Direct Transfer";
    case "JAZZCASH":
      return "JazzCash Direct Transfer";
    case "BANK_TRANSFER":
      return "Bank Transfer / Raast";
    case "RAAST":
      return "Raast / Bank Transfer";
    default:
      return method;
  }
}
