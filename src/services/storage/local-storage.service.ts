import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  StorageValidationError,
  type AllowedImageMimeType,
  type IStorageService,
  type StoredFileResult,
  type UploadFolder,
} from "@/services/storage/storage.interface";

const MIME_TO_EXTENSION: Record<AllowedImageMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function matchesMagicBytes(
  buffer: Uint8Array,
  mimeType: AllowedImageMimeType,
): boolean {
  if (mimeType === "image/jpeg") {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mimeType === "image/webp") {
    return (
      buffer.length >= 12 &&
      buffer[0] === 0x52 &&
      buffer[1] === 0x49 &&
      buffer[2] === 0x46 &&
      buffer[3] === 0x46 &&
      buffer[8] === 0x57 &&
      buffer[9] === 0x45 &&
      buffer[10] === 0x42 &&
      buffer[11] === 0x50
    );
  }

  return false;
}

export class LocalDiskStorageService implements IStorageService {
  private readonly uploadsRoot: string;

  constructor(uploadsRoot?: string) {
    this.uploadsRoot =
      uploadsRoot ?? path.resolve(process.cwd(), "public", "uploads");
  }

  private resolveSafeTargetPath(folder: UploadFolder, fileName: string): string {
    const folderDir = path.resolve(this.uploadsRoot, folder);
    const resolvedFile = path.resolve(folderDir, path.basename(fileName));

    if (!resolvedFile.startsWith(folderDir + path.sep)) {
      throw new StorageValidationError("Invalid upload destination path.");
    }

    return resolvedFile;
  }

  public async validateAndReadImage(file: File): Promise<{
    bytes: Uint8Array;
    mimeType: AllowedImageMimeType;
  }> {
    if (!file || file.size === 0) {
      throw new StorageValidationError("Please choose an image file to upload.");
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new StorageValidationError(
        "Image file exceeds the maximum allowed size of 5 MB.",
      );
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as AllowedImageMimeType)) {
      throw new StorageValidationError(
        "Only JPEG, PNG, and WebP images are supported.",
      );
    }

    const mimeType = file.type as AllowedImageMimeType;
    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);

    if (!matchesMagicBytes(bytes, mimeType)) {
      throw new StorageValidationError(
        "File signature does not match the declared image format.",
      );
    }

    return { bytes, mimeType };
  }

  public async saveImageBytes(
    bytes: Uint8Array,
    mimeType: AllowedImageMimeType,
    folder: UploadFolder,
  ): Promise<StoredFileResult> {
    const extension = MIME_TO_EXTENSION[mimeType];
    const fileName = `${crypto.randomUUID()}.${extension}`;
    const targetPath = this.resolveSafeTargetPath(folder, fileName);

    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, bytes);

    return {
      url: `/uploads/${folder}/${fileName}`,
      fileName,
      mimeType,
      sizeBytes: bytes.byteLength,
    };
  }

  public async uploadImage(
    file: File,
    folder: UploadFolder,
  ): Promise<StoredFileResult> {
    const { bytes, mimeType } = await this.validateAndReadImage(file);
    return this.saveImageBytes(bytes, mimeType, folder);
  }

  public async deleteImage(url: string): Promise<void> {
    const normalized = url.replace(/\\/g, "/").trim();
    const match = /^\/uploads\/(products|receipts)\/([a-zA-Z0-9._-]+)$/.exec(
      normalized,
    );
    if (!match) {
      return;
    }

    const folder = match[1] as UploadFolder;
    const fileName = match[2];
    if (!fileName || fileName === ".gitkeep") {
      return;
    }

    const targetPath = this.resolveSafeTargetPath(folder, fileName);
    try {
      await fs.unlink(targetPath);
    } catch (error) {
      const nodeError = error as NodeJS.ErrnoException;
      if (nodeError.code !== "ENOENT") {
        throw error;
      }
    }
  }
}

export const localStorageService = new LocalDiskStorageService();
