import crypto from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createWorker } from "tesseract.js";
import {
  DEFAULT_PAYMENT_ACCOUNTS,
  type PaymentAccountsDTO,
} from "@/lib/payment-accounts";
import {
  MAX_RECEIPT_DATA_URL_LENGTH,
  MAX_RECEIPT_IMAGE_BYTES,
  SAFE_RECEIPT_DATA_URL_REGEX,
  SAFE_RECEIPT_PATH_REGEX,
  validateTransactionId,
} from "@/schemas/checkout.schema";
import { StoreSettingsService } from "@/services/settings.service";
import type { AllowedImageMimeType } from "@/services/storage/storage.interface";

const MIN_RECEIPT_WIDTH = 200;
const MIN_RECEIPT_HEIGHT = 200;
const MAX_RECEIPT_WIDTH = 6000;
const MAX_RECEIPT_HEIGHT = 6000;
const MIN_ASPECT_RATIO = 0.3;
const MAX_ASPECT_RATIO = 2.4;
const MIN_PAYMENT_INDICATORS = 2;
const OCR_CACHE_MAX_ENTRIES = 100;

const TESSERACT_CACHE_DIR = path.resolve(
  os.tmpdir(),
  "kiswah-tesseract-cache",
);

const INVALID_RECEIPT_MESSAGE =
  "Uploaded image does not appear to be a genuine payment receipt. Please upload a valid Easypaisa, JazzCash, or Bank transaction screenshot showing the payment details.";

const ocrTextCache = new Map<string, string>();

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface ReceiptVerificationOptions {
  transactionId?: string;
  paymentMethod?: string;
  paymentAccounts?: PaymentAccountsDTO;
  ocrExtractor?: (bytes: Uint8Array) => Promise<string>;
}

export interface ReceiptVerificationResult {
  dimensions: ImageDimensions;
  ocrText: string;
  matchedIndicators: string[];
  tidMatched: boolean;
}

export class ReceiptVerificationError extends Error {
  public readonly status = 400 as const;
  public readonly code = "INVALID_PAYMENT_RECEIPT" as const;

  constructor(message: string) {
    super(message);
    this.name = "ReceiptVerificationError";
  }
}

function readUInt16BE(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] ?? 0) << 8) | (bytes[offset + 1] ?? 0);
}

function readUInt16LE(bytes: Uint8Array, offset: number): number {
  return (bytes[offset] ?? 0) | ((bytes[offset + 1] ?? 0) << 8);
}

function readUInt32BE(bytes: Uint8Array, offset: number): number {
  return (
    (((bytes[offset] ?? 0) << 24) >>> 0) |
    ((bytes[offset + 1] ?? 0) << 16) |
    ((bytes[offset + 2] ?? 0) << 8) |
    (bytes[offset + 3] ?? 0)
  );
}

function readAscii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.slice(start, start + length));
}

/**
 * Extracts pixel dimensions directly from PNG, JPEG, or WebP headers.
 */
export function extractImageDimensions(
  bytes: Uint8Array,
  mimeType: AllowedImageMimeType,
): ImageDimensions | null {
  if (mimeType === "image/png") {
    if (bytes.length < 24 || readAscii(bytes, 12, 4) !== "IHDR") {
      return null;
    }
    const width = readUInt32BE(bytes, 16);
    const height = readUInt32BE(bytes, 20);
    return width > 0 && height > 0 ? { width, height } : null;
  }

  if (mimeType === "image/webp") {
    if (
      bytes.length < 30 ||
      readAscii(bytes, 0, 4) !== "RIFF" ||
      readAscii(bytes, 8, 4) !== "WEBP"
    ) {
      return null;
    }

    const chunk = readAscii(bytes, 12, 4);
    if (chunk === "VP8 ") {
      if (
        bytes[23] !== 0x9d ||
        bytes[24] !== 0x01 ||
        bytes[25] !== 0x2a
      ) {
        return null;
      }
      const width = readUInt16LE(bytes, 26) & 0x3fff;
      const height = readUInt16LE(bytes, 28) & 0x3fff;
      return width > 0 && height > 0 ? { width, height } : null;
    }

    if (chunk === "VP8L") {
      if (bytes[20] !== 0x2f) {
        return null;
      }
      const b0 = bytes[21] ?? 0;
      const b1 = bytes[22] ?? 0;
      const b2 = bytes[23] ?? 0;
      const b3 = bytes[24] ?? 0;
      const width = 1 + (((b1 & 0x3f) << 8) | b0);
      const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
      return width > 0 && height > 0 ? { width, height } : null;
    }

    if (chunk === "VP8X") {
      const width =
        1 +
        ((bytes[24] ?? 0) | ((bytes[25] ?? 0) << 8) | ((bytes[26] ?? 0) << 16));
      const height =
        1 +
        ((bytes[27] ?? 0) | ((bytes[28] ?? 0) << 8) | ((bytes[29] ?? 0) << 16));
      return width > 0 && height > 0 ? { width, height } : null;
    }

    return null;
  }

  if (mimeType === "image/jpeg") {
    if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
      return null;
    }

    let offset = 2;
    while (offset + 4 < bytes.length) {
      if (bytes[offset] !== 0xff) {
        break;
      }
      while (offset < bytes.length && bytes[offset] === 0xff) {
        offset += 1;
      }
      if (offset >= bytes.length) {
        break;
      }

      const marker = bytes[offset] ?? 0;
      offset += 1;

      if (marker === 0xd8 || marker === 0x01) {
        continue;
      }
      if (marker === 0xd9 || marker === 0xda) {
        break;
      }
      if (offset + 2 > bytes.length) {
        break;
      }

      const segmentLength = readUInt16BE(bytes, offset);
      if (segmentLength < 2 || offset + segmentLength > bytes.length) {
        break;
      }

      const isSof =
        marker >= 0xc0 &&
        marker <= 0xcf &&
        marker !== 0xc4 &&
        marker !== 0xc8 &&
        marker !== 0xcc;

      if (isSof && offset + 7 <= bytes.length) {
        const height = readUInt16BE(bytes, offset + 3);
        const width = readUInt16BE(bytes, offset + 5);
        return width > 0 && height > 0 ? { width, height } : null;
      }

      offset += segmentLength;
    }
  }

  return null;
}

export function validateReceiptDimensions(
  dimensions: ImageDimensions | null,
): ImageDimensions {
  if (!dimensions) {
    throw new ReceiptVerificationError(
      "Could not verify receipt image dimensions. Please upload a valid Easypaisa, JazzCash, or Bank transaction screenshot.",
    );
  }

  const { width, height } = dimensions;
  if (
    width < MIN_RECEIPT_WIDTH ||
    height < MIN_RECEIPT_HEIGHT ||
    width > MAX_RECEIPT_WIDTH ||
    height > MAX_RECEIPT_HEIGHT
  ) {
    throw new ReceiptVerificationError(
      `Receipt screenshot resolution (${width}x${height}) is invalid. Please upload a clear Easypaisa, JazzCash, or Bank transaction screenshot (at least ${MIN_RECEIPT_WIDTH}x${MIN_RECEIPT_HEIGHT}px).`,
    );
  }

  const aspectRatio = width / height;
  if (aspectRatio < MIN_ASPECT_RATIO || aspectRatio > MAX_ASPECT_RATIO) {
    throw new ReceiptVerificationError(
      "Image aspect ratio does not match a mobile or bank payment receipt screenshot. Please upload a valid Easypaisa, JazzCash, or Bank transaction screenshot.",
    );
  }

  return dimensions;
}

const PAYMENT_INDICATOR_PATTERNS: ReadonlyArray<{
  name: string;
  pattern: RegExp;
}> = [
  { name: "easypaisa", pattern: /\beasy\s*paisa\b/i },
  { name: "jazzcash", pattern: /\bjazz\s*cash\b/i },
  { name: "raast", pattern: /\braast\b/i },
  { name: "transaction", pattern: /\btransactions?\b/i },
  { name: "tid", pattern: /\bt\.?\s*id\b/i },
  { name: "trx", pattern: /\btrx\b/i },
  { name: "rs", pattern: /(?:^|[\s:(])rs\.?(?=\s*[\d,.]|\b)/i },
  { name: "pkr", pattern: /\bpkr\b/i },
  { name: "successful", pattern: /\bsuccess(?:ful|fully)?\b/i },
  { name: "transfer", pattern: /\btransfer(?:red)?\b/i },
  { name: "amount", pattern: /\bamount\b/i },
];

function collectStoreAccountIdentifiers(accounts: PaymentAccountsDTO): {
  accountTokens: string[];
  accountTitles: string[];
} {
  const rawNumbers = [
    accounts.easypaisa.accountNumber,
    accounts.jazzcash.accountNumber,
    accounts.bankTransfer.accountNumber,
    accounts.bankTransfer.raastId,
  ];

  const accountTokens = new Set<string>();
  for (const raw of rawNumbers) {
    const clean = raw.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    if (clean.length >= 7) {
      accountTokens.add(clean);
      if (clean.startsWith("03") && clean.length === 11) {
        accountTokens.add(clean.slice(1));
      }
    }
  }

  const rawTitles = [
    accounts.easypaisa.accountTitle,
    accounts.jazzcash.accountTitle,
    accounts.bankTransfer.accountTitle,
  ];
  const accountTitles = new Set<string>();
  for (const rawTitle of rawTitles) {
    const cleanTitle = rawTitle.trim().toLowerCase().replace(/\s+/g, " ");
    if (cleanTitle.length >= 4) {
      accountTitles.add(cleanTitle);
    }
  }
  accountTitles.add("kiswah mobiles");
  accountTitles.add("kiswah");

  return {
    accountTokens: Array.from(accountTokens),
    accountTitles: Array.from(accountTitles),
  };
}

function extractDetectedTidDigits(
  ocrText: string,
  storeAccountNumbers: readonly string[],
): string[] {
  const candidates = new Set<string>();

  const labeledTidRegex =
    /(?:tid|t\.?\s*id|trx(?:\s*id)?|tx\s*id|transaction\s*(?:id|no|number|#)|ref(?:erence)?(?:\s*(?:id|no|number))?)\s*[:#-]?\s*([A-Z0-9][A-Z0-9\s-]{4,24})/gi;

  for (const match of ocrText.matchAll(labeledTidRegex)) {
    const rawCandidate = match[1] ?? "";
    const digits = rawCandidate.replace(/\D/g, "");
    if (digits.length >= 6 && digits.length <= 20) {
      candidates.add(digits);
    }
  }

  const standaloneDigitsRegex = /\b\d[\d\s-]{6,22}\d\b/g;
  for (const match of ocrText.matchAll(standaloneDigitsRegex)) {
    const digits = match[0].replace(/\D/g, "");
    if (digits.length < 8 || digits.length > 20) {
      continue;
    }
    const isStoreAccount = storeAccountNumbers.some(
      (acc) => acc === digits || digits.endsWith(acc) || acc.endsWith(digits),
    );
    if (!isStoreAccount) {
      candidates.add(digits);
    }
  }

  return Array.from(candidates);
}

/**
 * Evaluates extracted OCR text against Pakistani payment receipt indicators,
 * store account identifiers, and entered Transaction ID digits (when detected).
 */
export function analyzeReceiptOcrText(
  ocrText: string,
  options: {
    transactionId?: string;
    paymentAccounts?: PaymentAccountsDTO;
  } = {},
): { matchedIndicators: string[]; tidMatched: boolean } {
  const normalizedText = ocrText
    .toLowerCase()
    .replace(/[\r\n]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (normalizedText.length < 8) {
    throw new ReceiptVerificationError(INVALID_RECEIPT_MESSAGE);
  }

  const matchedIndicators: string[] = [];
  for (const check of PAYMENT_INDICATOR_PATTERNS) {
    if (check.pattern.test(normalizedText)) {
      matchedIndicators.push(check.name);
    }
  }

  const accounts = options.paymentAccounts ?? DEFAULT_PAYMENT_ACCOUNTS;
  const { accountTokens, accountTitles } =
    collectStoreAccountIdentifiers(accounts);
  const ocrAlnum = normalizedText.replace(/[^a-z0-9]/g, "");

  if (accountTokens.some((token) => ocrAlnum.includes(token))) {
    matchedIndicators.push("store_account_number");
  }

  if (accountTitles.some((title) => normalizedText.includes(title))) {
    matchedIndicators.push("store_account_title");
  }

  if (matchedIndicators.length < MIN_PAYMENT_INDICATORS) {
    throw new ReceiptVerificationError(INVALID_RECEIPT_MESSAGE);
  }

  let tidMatched = false;
  const trimmedTx = options.transactionId?.trim() ?? "";

  if (trimmedTx.length > 0) {
    const txCheck = validateTransactionId(trimmedTx);
    if (!txCheck.valid) {
      throw new ReceiptVerificationError(
        txCheck.message ??
          "Invalid Transaction ID. Please enter a valid 10 to 20 character Transaction ID / TID.",
      );
    }

    const enteredDigits = trimmedTx.replace(/\D/g, "");
    const enteredAlnum = trimmedTx.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
    const ocrDigitsOnly = ocrText.replace(/\D/g, "");

    const directMatch =
      (enteredAlnum.length >= 10 && ocrAlnum.includes(enteredAlnum)) ||
      (enteredDigits.length >= 6 && ocrDigitsOnly.includes(enteredDigits));

    if (directMatch) {
      tidMatched = true;
    } else if (enteredDigits.length >= 6) {
      const detectedTids = extractDetectedTidDigits(ocrText, accountTokens);
      if (detectedTids.length > 0) {
        const anyCandidateMatches = detectedTids.some(
          (candidate) =>
            candidate === enteredDigits ||
            candidate.includes(enteredDigits) ||
            enteredDigits.includes(candidate),
        );
        if (!anyCandidateMatches) {
          throw new ReceiptVerificationError(
            "The Transaction ID on the uploaded receipt does not match the Transaction ID you entered. Please upload the matching Easypaisa, JazzCash, or Bank transaction screenshot.",
          );
        }
        tidMatched = true;
      }
    }
  }

  return { matchedIndicators, tidMatched };
}

function cacheOcrResult(hash: string, text: string): void {
  if (ocrTextCache.size >= OCR_CACHE_MAX_ENTRIES) {
    const oldestKey = ocrTextCache.keys().next().value;
    if (oldestKey) {
      ocrTextCache.delete(oldestKey);
    }
  }
  ocrTextCache.set(hash, text);
}

async function runTesseractOcr(bytes: Uint8Array): Promise<string> {
  const hash = crypto.createHash("sha256").update(bytes).digest("hex");
  const cached = ocrTextCache.get(hash);
  if (cached !== undefined) {
    return cached;
  }

  await fs.mkdir(TESSERACT_CACHE_DIR, { recursive: true });
  const worker = await createWorker("eng", undefined, {
    cachePath: TESSERACT_CACHE_DIR,
    logger: () => {},
  });

  try {
    const result = await worker.recognize(Buffer.from(bytes));
    const text = result.data?.text ?? "";
    cacheOcrResult(hash, text);
    return text;
  } finally {
    await worker.terminate();
  }
}

function detectMimeTypeFromMagicBytes(
  bytes: Uint8Array,
): AllowedImageMimeType | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return "image/jpeg";
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    readAscii(bytes, 0, 4) === "RIFF" &&
    readAscii(bytes, 8, 4) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export class ReceiptVerificationService {
  public static async verifyReceiptBytes(
    bytes: Uint8Array,
    mimeType: AllowedImageMimeType,
    options: ReceiptVerificationOptions = {},
  ): Promise<ReceiptVerificationResult> {
    const dimensions = validateReceiptDimensions(
      extractImageDimensions(bytes, mimeType),
    );

    const paymentAccounts =
      options.paymentAccounts ??
      (await StoreSettingsService.getPublicSettings()).paymentAccounts;

    let ocrText = "";
    try {
      ocrText = options.ocrExtractor
        ? await options.ocrExtractor(bytes)
        : await runTesseractOcr(bytes);
    } catch (error) {
      if (error instanceof ReceiptVerificationError) {
        throw error;
      }
      throw new ReceiptVerificationError(
        "Unable to read payment details from the uploaded screenshot. Please upload a valid Easypaisa, JazzCash, or Bank transaction screenshot.",
      );
    }

    const analysis = analyzeReceiptOcrText(ocrText, {
      transactionId: options.transactionId,
      paymentAccounts,
    });

    return {
      dimensions,
      ocrText,
      matchedIndicators: analysis.matchedIndicators,
      tidMatched: analysis.tidMatched,
    };
  }

  public static async verifyStoredReceiptFile(
    receiptUrl: string,
    options: ReceiptVerificationOptions = {},
  ): Promise<ReceiptVerificationResult> {
    const trimmed = receiptUrl.trim();
    const dataUrlMatch = SAFE_RECEIPT_DATA_URL_REGEX.exec(trimmed);

    if (dataUrlMatch) {
      if (trimmed.length > MAX_RECEIPT_DATA_URL_LENGTH) {
        throw new ReceiptVerificationError(
          "Uploaded payment receipt exceeds the 2 MB limit. Please upload a compressed screenshot.",
        );
      }

      const declaredMime =
        `image/${dataUrlMatch[1]}` as AllowedImageMimeType;
      const base64Payload = dataUrlMatch[2] ?? "";
      if (base64Payload.length === 0 || base64Payload.length % 4 !== 0) {
        throw new ReceiptVerificationError(
          "Uploaded payment receipt data URL is malformed.",
        );
      }

      const bytes = new Uint8Array(Buffer.from(base64Payload, "base64"));
      if (bytes.byteLength === 0 || bytes.byteLength > MAX_RECEIPT_IMAGE_BYTES) {
        throw new ReceiptVerificationError(
          "Uploaded payment receipt exceeds the 2 MB limit. Please upload a compressed screenshot.",
        );
      }

      const detectedMime = detectMimeTypeFromMagicBytes(bytes);
      if (!detectedMime || detectedMime !== declaredMime) {
        throw new ReceiptVerificationError(
          "Uploaded receipt image signature does not match the declared format.",
        );
      }

      return ReceiptVerificationService.verifyReceiptBytes(
        bytes,
        detectedMime,
        options,
      );
    }

    if (!SAFE_RECEIPT_PATH_REGEX.test(trimmed) || trimmed.endsWith("/.gitkeep")) {
      throw new ReceiptVerificationError("Invalid payment receipt upload path.");
    }

    const receiptsDir = path.resolve(
      process.cwd(),
      "public",
      "uploads",
      "receipts",
    );
    const fileName = path.basename(trimmed);
    const resolvedPath = path.resolve(receiptsDir, fileName);

    if (!resolvedPath.startsWith(receiptsDir + path.sep)) {
      throw new ReceiptVerificationError("Invalid payment receipt upload path.");
    }

    let bytes: Uint8Array;
    try {
      bytes = await fs.readFile(resolvedPath);
    } catch {
      throw new ReceiptVerificationError(
        "Uploaded payment receipt file was not found. Please upload a valid Easypaisa, JazzCash, or Bank transaction screenshot.",
      );
    }

    const mimeType = detectMimeTypeFromMagicBytes(bytes);
    if (!mimeType) {
      throw new ReceiptVerificationError(
        "Uploaded receipt file is not a valid JPEG, PNG, or WebP image.",
      );
    }

    return ReceiptVerificationService.verifyReceiptBytes(
      bytes,
      mimeType,
      options,
    );
  }
}
