import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { brandInputSchema } from "@/schemas/catalog.schema";
import { BrandService } from "@/services/brand.service";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const brands = await BrandService.listAllBrands();
    return NextResponse.json({ brands }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to load brands.");
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const body: unknown = await request.json();
    const parsed = brandInputSchema.parse(body);
    const brand = await BrandService.createBrand(parsed, {
      id: actor.id,
      email: actor.email,
    });
    return NextResponse.json({ brand }, { status: 201 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to create brand.");
  }
}
