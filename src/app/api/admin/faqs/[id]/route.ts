import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { faqInputSchema } from "@/schemas/settings.schema";
import { FaqService } from "@/services/faq.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = faqInputSchema.partial().parse(body);

    const faq = await FaqService.updateFaq(id, parsed, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ faq }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to update FAQ.");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    await FaqService.deleteFaq(id, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to delete FAQ.");
  }
}
