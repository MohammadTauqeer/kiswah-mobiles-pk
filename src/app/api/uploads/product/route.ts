import { NextResponse } from "next/server";
import { AuthError, requireAdminRole } from "@/lib/auth";
import { localStorageService } from "@/services/storage/local-storage.service";
import { StorageValidationError } from "@/services/storage/storage.interface";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);

    const formData = await request.formData();
    const fileEntry = formData.get("file");

    if (!(fileEntry instanceof File)) {
      return NextResponse.json(
        { code: "VALIDATION_ERROR", message: "Missing image file field." },
        { status: 400 },
      );
    }

    const stored = await localStorageService.uploadImage(fileEntry, "products");
    return NextResponse.json(
      {
        url: stored.url,
        fileName: stored.fileName,
        sizeBytes: stored.sizeBytes,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.status },
      );
    }
    if (error instanceof StorageValidationError) {
      return NextResponse.json(
        { code: error.code, message: error.message },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Failed to upload product image." },
      { status: 500 },
    );
  }
}
