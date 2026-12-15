import zlib from "node:zlib";
import { afterAll, describe, expect, it } from "vitest";
import { POST as uploadReceiptSingular } from "@/app/api/upload/receipt/route";
import { POST as uploadReceiptPlural } from "@/app/api/uploads/receipt/route";
import { DEFAULT_PAYMENT_ACCOUNTS } from "@/lib/payment-accounts";
import {
  ReceiptVerificationError,
  ReceiptVerificationService,
  analyzeReceiptOcrText,
  extractImageDimensions,
  validateReceiptDimensions,
} from "@/services/receipt-verification.service";
import { localStorageService } from "@/services/storage/local-storage.service";

const FONT_5X9: Record<string, string[]> = {
  A: ["00100", "01010", "10001", "10001", "11111", "10001", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "10001", "11110", "10001", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "10000", "11110", "10000", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "10000", "11110", "10000", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10000", "10111", "10001", "10001", "10001", "01110"],
  H: ["10001", "10001", "10001", "10001", "11111", "10001", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "00100", "00100", "01110"],
  K: ["10001", "10010", "10100", "11000", "11000", "10100", "10010", "10001", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001", "10001", "10001"],
  N: ["10001", "11001", "11001", "10101", "10101", "10011", "10011", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "10001", "11110", "10000", "10000", "10000", "10000"],
  R: ["11110", "10001", "10001", "10001", "11110", "10100", "10010", "10001", "10001"],
  S: ["01111", "10000", "10000", "10000", "01110", "00001", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  W: ["10001", "10001", "10001", "10001", "10101", "10101", "10101", "11011", "10001"],
  Y: ["10001", "10001", "01010", "01010", "00100", "00100", "00100", "00100", "00100"],
  "0": ["01110", "10001", "10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00001", "00110", "01000", "10000", "10000", "11111"],
  "3": ["01110", "10001", "00001", "00001", "01110", "00001", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "10010", "11111", "00010", "00010", "00010"],
  "5": ["11111", "10000", "10000", "11110", "00001", "00001", "00001", "10001", "01110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00010", "00100", "00100", "01000", "01000", "01000"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

function crc32(buf: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i] ?? 0;
    for (let k = 0; k < 8; k += 1) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Buffer {
  const typeBytes = Buffer.from(type, "ascii");
  const lenBytes = Buffer.alloc(4);
  lenBytes.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBytes, Buffer.from(data)]);
  const crcBytes = Buffer.alloc(4);
  crcBytes.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBytes, typeBytes, Buffer.from(data), crcBytes]);
}

function createTextPng(
  width: number,
  height: number,
  lines: string[],
): Buffer {
  const pixels = new Uint8Array(width * height).fill(255);
  const scale = 4;
  const charAdvance = 30;
  const lineAdvance = 56;

  lines.forEach((line, lineIdx) => {
    const startY = 40 + lineIdx * lineAdvance;
    const upper = line.toUpperCase();
    for (let charIdx = 0; charIdx < upper.length; charIdx += 1) {
      const ch = upper[charIdx] ?? " ";
      const glyph = FONT_5X9[ch] ?? FONT_5X9[" "];
      const startX = 32 + charIdx * charAdvance;
      for (let gy = 0; gy < 9; gy += 1) {
        const row = glyph?.[gy] ?? "00000";
        for (let gx = 0; gx < 5; gx += 1) {
          if (row[gx] === "1") {
            for (let sy = 0; sy < scale; sy += 1) {
              for (let sx = 0; sx < scale; sx += 1) {
                const px = startX + gx * scale + sx;
                const py = startY + gy * scale + sy;
                if (px >= 0 && px < width && py >= 0 && py < height) {
                  pixels[py * width + px] = 0;
                }
              }
            }
          }
        }
      }
    }
  });

  const smoothed = new Uint8Array(pixels);
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      let sum = 0;
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          sum += pixels[(y + dy) * width + x + dx] ?? 255;
        }
      }
      smoothed[y * width + x] = Math.round(sum / 9);
    }
  }

  const rawRows = Buffer.alloc(height * (1 + width));
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (1 + width);
    rawRows[rowStart] = 0;
    rawRows.set(smoothed.subarray(y * width, (y + 1) * width), rowStart + 1);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", zlib.deflateSync(rawRows)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

describe("Receipt verification service & upload routes", () => {
  const uploadedUrlsToCleanup: string[] = [];

  afterAll(async () => {
    for (const url of uploadedUrlsToCleanup) {
      await localStorageService.deleteImage(url);
    }
  });

  it("extracts PNG dimensions and rejects tiny or extreme-aspect-ratio images", () => {
    const tinyPng = createTextPng(80, 80, ["HELLO"]);
    expect(extractImageDimensions(tinyPng, "image/png")).toEqual({
      width: 80,
      height: 80,
    });
    expect(() =>
      validateReceiptDimensions(extractImageDimensions(tinyPng, "image/png")),
    ).toThrow(ReceiptVerificationError);

    const bannerPng = createTextPng(1200, 150, ["WIDE BANNER"]);
    expect(() =>
      validateReceiptDimensions(extractImageDimensions(bannerPng, "image/png")),
    ).toThrow(ReceiptVerificationError);

    const phonePng = createTextPng(500, 800, ["RECEIPT"]);
    expect(
      validateReceiptDimensions(extractImageDimensions(phonePng, "image/png")),
    ).toEqual({ width: 500, height: 800 });
  });

  it("enforces at least two payment indicators and TID matching in OCR analysis", () => {
    expect(() =>
      analyzeReceiptOcrText("Vacation sunset photo at Clifton beach", {
        paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
      }),
    ).toThrow(ReceiptVerificationError);

    expect(() =>
      analyzeReceiptOcrText("Random product sticker Rs. 1500", {
        paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
      }),
    ).toThrow(ReceiptVerificationError);

    const validResult = analyzeReceiptOcrText(
      "easypaisa Transaction Successful Amount PKR 5000 TID: 1426701420 To 03002450125",
      {
        transactionId: "TID-1426701420",
        paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
      },
    );
    expect(validResult.matchedIndicators.length).toBeGreaterThanOrEqual(2);
    expect(validResult.tidMatched).toBe(true);

    expect(() =>
      analyzeReceiptOcrText(
        "JazzCash Transfer Successful Rs. 4500 TID: 1122334455",
        {
          transactionId: "1426701420",
          paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
        },
      ),
    ).toThrow(ReceiptVerificationError);
  });

  it("rejects non-receipt photos in verifyReceiptBytes using custom/mocked OCR", async () => {
    const validSizedPng = createTextPng(450, 700, ["SELFIE"]);
    await expect(
      ReceiptVerificationService.verifyReceiptBytes(validSizedPng, "image/png", {
        paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
        ocrExtractor: async () => "Birthday cake celebration photo 2026",
      }),
    ).rejects.toThrow(ReceiptVerificationError);
  });

  it("rejects non-receipt PNG and accepts genuine Easypaisa receipt PNG with real Tesseract OCR via /api/upload/receipt and /api/uploads/receipt", async () => {
    const nonReceiptPng = createTextPng(680, 520, [
      "HELLO WORLD",
      "RANDOM PHOTO",
      "SUNSET BEACH",
    ]);

    const badForm = new FormData();
    badForm.append(
      "file",
      new File([new Uint8Array(nonReceiptPng)], "random-photo.png", {
        type: "image/png",
      }),
    );

    const badRes = await uploadReceiptSingular(
      new Request("http://localhost:3000/api/upload/receipt", {
        method: "POST",
        body: badForm,
      }),
    );
    expect(badRes.status).toBe(400);
    const badJson = (await badRes.json()) as { code: string; message: string };
    expect(badJson.code).toBe("INVALID_PAYMENT_RECEIPT");
    expect(badJson.message.toLowerCase()).toContain("easypaisa");

    const receiptPng = createTextPng(680, 520, [
      "EASYPAISA",
      "TRANSACTION SUCCESSFUL",
      "AMOUNT PKR 5000",
      "TID 1426701420",
      "TO 03002450125",
    ]);

    const mismatchForm = new FormData();
    mismatchForm.append(
      "file",
      new File([new Uint8Array(receiptPng)], "easypaisa-receipt.png", {
        type: "image/png",
      }),
    );
    mismatchForm.append("transactionId", "8877665544");

    const mismatchRes = await uploadReceiptPlural(
      new Request("http://localhost:3000/api/uploads/receipt", {
        method: "POST",
        body: mismatchForm,
      }),
    );
    expect(mismatchRes.status).toBe(400);

    const goodForm = new FormData();
    goodForm.append(
      "file",
      new File([new Uint8Array(receiptPng)], "easypaisa-receipt.png", {
        type: "image/png",
      }),
    );
    goodForm.append("transactionId", "TID-1426701420");
    goodForm.append("paymentMethod", "EASYPAISA");

    const goodRes = await uploadReceiptPlural(
      new Request("http://localhost:3000/api/uploads/receipt", {
        method: "POST",
        body: goodForm,
      }),
    );
    expect(goodRes.status).toBe(201);
    const goodJson = (await goodRes.json()) as {
      url: string;
      tidMatched: boolean;
      verifiedIndicators: string[];
    };
    expect(goodJson.url).toMatch(/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/);
    expect(goodJson.tidMatched).toBe(true);
    expect(goodJson.verifiedIndicators.length).toBeGreaterThanOrEqual(2);

    const storedVerification =
      await ReceiptVerificationService.verifyStoredReceiptFile(goodJson.url, {
        transactionId: "TID-1426701420",
        paymentMethod: "EASYPAISA",
        paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
      });
    expect(storedVerification.tidMatched).toBe(true);
    expect(storedVerification.matchedIndicators.length).toBeGreaterThanOrEqual(
      2,
    );

    const spoofedMimeDataUrl = goodJson.url.replace(
      "data:image/png;base64,",
      "data:image/jpeg;base64,",
    );
    await expect(
      ReceiptVerificationService.verifyStoredReceiptFile(spoofedMimeDataUrl, {
        paymentAccounts: DEFAULT_PAYMENT_ACCOUNTS,
      }),
    ).rejects.toThrow(ReceiptVerificationError);
  });
});
