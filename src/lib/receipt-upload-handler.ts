import { NextResponse } from "next/server";
import {
  ReceiptVerificationError,
  ReceiptVerificationService,
} from "@/services/receipt-verification.service";
import { localStorageService } from "@/services/storage/local-storage.service";
import { StorageValidationError } from "@/services/storage/storage.interface";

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

    const verification = await ReceiptVerificationService.verifyReceiptBytes(
      bytes,
      mimeType,
      {
        transactionId,
        paymentMethod,
      },
    );

    const stored = await localStorageService.saveImageBytes(
      bytes,
      mimeType,
      "receipts",
    );

    return NextResponse.json(
      {
        url: stored.url,
        fileName: stored.fileName,
        sizeBytes: stored.sizeBytes,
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
