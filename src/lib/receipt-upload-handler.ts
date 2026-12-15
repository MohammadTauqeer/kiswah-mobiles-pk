import { NextResponse } from "next/server";
import { MAX_RECEIPT_IMAGE_BYTES } from "@/schemas/checkout.schema";
import {
  ReceiptVerificationError,
  ReceiptVerificationService,
} from "@/services/receipt-verification.service";
import { localStorageService } from "@/services/storage/local-storage.service";
import {
  StorageValidationError,
  type AllowedImageMimeType,
} from "@/services/storage/storage.interface";

const MIME_TO_EXTENSION: Record<AllowedImageMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function handleReceiptUploadPost(
  request: Request,
): Promise<NextResponse> {
  try {
    const formData = await request.formData();
    const fileEntry = formData.get("file");

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { code: "VALIDATION_ERROR", message: "Missing receipt image field." },
        { status: 400 },
      );
    }

    const txEntry = formData.get("transactionId");
    const transactionId =
      typeof txEntry === "string" && txEntry.trim().length > 0
        ? txEntry.trim()
        : undefined;

    const pmEntry = formData.get("paymentMethod");
    const paymentMethod =
      typeof pmEntry === "string" && pmEntry.trim().length > 0
        ? pmEntry.trim()
        : undefined;

    const { bytes, mimeType } =
      await localStorageService.validateAndReadImage(fileEntry);

    if (bytes.byteLength > MAX_RECEIPT_IMAGE_BYTES) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message:
            "Payment receipt image exceeds the 2 MB limit. Please upload a compressed or cropped screenshot.",
        },
        { status: 400 },
      );
    }

    const verification = await ReceiptVerificationService.verifyReceiptBytes(
      bytes,
      mimeType,
      {
        transactionId,
        paymentMethod,
      },
    );

    const base64 = Buffer.from(bytes).toString("base64");
    const dataUrl = `data:${mimeType};base64,${base64}`;
    const extension = MIME_TO_EXTENSION[mimeType];

    return NextResponse.json(
      {
        url: dataUrl,
        fileName: `receipt.${extension}`,
        mimeType,
        sizeBytes: bytes.byteLength,
        verifiedIndicators: verification.matchedIndicators,
        tidMatched: verification.tidMatched,
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      error instanceof StorageValidationError ||
      error instanceof ReceiptVerificationError
    ) {
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.status },
      );
    }

    return NextResponse.json(
      {
        code: "INTERNAL_ERROR",
        message: "Failed to verify and upload payment receipt.",
      },
      { status: 500 },
    );
  }
}
