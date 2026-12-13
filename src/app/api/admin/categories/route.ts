import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { categoryInputSchema } from "@/schemas/catalog.schema";
import { CategoryService } from "@/services/category.service";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const categories = await CategoryService.listAllCategories();
    return NextResponse.json({ categories }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to load categories.");
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const body: unknown = await request.json();
    const parsed = categoryInputSchema.parse(body);
    const category = await CategoryService.createCategory(parsed, {
      id: actor.id,
      email: actor.email,
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to create category.");
  }
}
