import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { bannerInputSchema } from "@/schemas/catalog.schema";
import { BannerService } from "@/services/banner.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = bannerInputSchema.partial().parse(body);
    const banner = await BannerService.updateBanner(id, parsed, {
      id: actor.id,
      email: actor.email,
    });
    return NextResponse.json({ banner }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to update hero banner.");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    await BannerService.deleteBanner(id, {
      id: actor.id,
      email: actor.email,
    });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to delete hero banner.");
  }
}
