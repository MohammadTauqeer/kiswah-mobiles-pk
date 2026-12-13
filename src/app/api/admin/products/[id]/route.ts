import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { updateProductSchema } from "@/schemas/catalog.schema";
import { ProductService } from "@/services/product.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    const product = await ProductService.getProductById(id);

    if (!product) {
      return NextResponse.json(
        { code: "NOT_FOUND", message: "Product not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to load product.");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateProductSchema.parse(body);

    const updated = await ProductService.updateProduct(id, parsed, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to update product.");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const { id } = await context.params;

    const outcome = await ProductService.deleteOrArchiveProduct(id, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ outcome }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to remove product.");
  }
}
