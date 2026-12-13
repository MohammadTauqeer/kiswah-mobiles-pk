import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { ProductService } from "@/services/product.service";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;

    const duplicated = await ProductService.duplicateProduct(id, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ product: duplicated }, { status: 201 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to duplicate product.");
  }
}
