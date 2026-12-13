import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { faqInputSchema } from "@/schemas/settings.schema";
import { FaqService } from "@/services/faq.service";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const faqs = await FaqService.listAllFaqs();
    return NextResponse.json({ faqs }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to list FAQs.");
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const body: unknown = await request.json();
    const parsed = faqInputSchema.parse(body);

    const faq = await FaqService.createFaq(parsed, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ faq }, { status: 201 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to create FAQ.");
  }
}
