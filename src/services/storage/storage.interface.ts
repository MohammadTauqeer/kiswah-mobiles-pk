export type UploadFolder = "products" | "receipts";

export interface StoredFileResult {
  url: string;
  fileName: string;
  mimeType: AllowedImageMimeType;
  sizeBytes: number;
}

export type AllowedImageMimeType = "image/jpeg" | "image/png" | "image/webp";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_MIME_TYPES: readonly AllowedImageMimeType[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export class StorageValidationError extends Error {
  public readonly status = 400 as const;
  public readonly code = "VALIDATION_ERROR" as const;

  constructor(message: string) {
    super(message);
    this.name = "StorageValidationError";
  }
}

export interface IStorageService {
  uploadImage(file: File, folder: UploadFolder): Promise<StoredFileResult>;
  deleteImage(url: string): Promise<void>;
}
