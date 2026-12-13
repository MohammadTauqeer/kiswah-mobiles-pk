import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { reorderImagesSchema } from "@/schemas/catalog.schema";
import { ProductService } from "@/services/product.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = reorderImagesSchema.parse(body);

    await ProductService.reorderImages(id, parsed, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to reorder product images.");
  }
}
