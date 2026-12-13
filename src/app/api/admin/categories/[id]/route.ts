import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { categoryInputSchema } from "@/schemas/catalog.schema";
import { CategoryService } from "@/services/category.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = categoryInputSchema.partial().parse(body);
    const category = await CategoryService.updateCategory(id, parsed, {
      id: actor.id,
      email: actor.email,
    });
    return NextResponse.json({ category }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to update category.");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    await CategoryService.deleteCategory(id, {
      id: actor.id,
      email: actor.email,
    });
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to delete category.");
  }
}
