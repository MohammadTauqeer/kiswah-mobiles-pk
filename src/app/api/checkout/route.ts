import { NextResponse } from "next/server";
import { handleCheckoutPost } from "@/lib/checkout-handler";

export async function POST(request: Request): Promise<NextResponse> {
  return handleCheckoutPost(request);
}
