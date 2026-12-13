import { NextResponse } from "next/server";
import { handleReceiptUploadPost } from "@/lib/receipt-upload-handler";

export async function POST(request: Request): Promise<NextResponse> {
  return handleReceiptUploadPost(request);
}
