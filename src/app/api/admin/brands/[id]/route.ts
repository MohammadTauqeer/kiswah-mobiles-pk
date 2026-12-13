import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { brandInputSchema } from "@/schemas/catalog.schema";
import { BrandService } from "@/services/brand.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = brandInputSchema.partial().parse(body);
    const brand = await BrandService.updateBrand(id, parsed, {
      id: actor.id,
      email: actor.email,
    });
    return NextResponse.json({ brand }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to update brand.");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    await BrandService.deleteBrand(id, {
      id: actor.id,
      email: actor.email,
    });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to delete brand.");
  }
}
