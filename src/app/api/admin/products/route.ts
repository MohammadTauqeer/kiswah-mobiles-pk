import { ProductStatus } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import {
  createProductSchema,
  productStatusSchema,
} from "@/schemas/catalog.schema";
import { ProductService } from "@/services/product.service";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);

    const sp = request.nextUrl.searchParams;
    const rawStatus = sp.get("status");
    let parsedStatus: ProductStatus | undefined;
    if (rawStatus && rawStatus !== "ALL") {
      parsedStatus = productStatusSchema.parse(rawStatus);
    }

    const result = await ProductService.listAdminProducts({
      q: sp.get("q") ?? undefined,
      status: parsedStatus,
      categoryId: sp.get("categoryId") ?? undefined,
      brandId: sp.get("brandId") ?? undefined,
      page: sp.get("page") ? Number(sp.get("page")) : undefined,
      limit: sp.get("limit") ? Number(sp.get("limit")) : undefined,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to list catalog products.");
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const body: unknown = await request.json();
    const parsed = createProductSchema.parse(body);
    const created = await ProductService.createProduct(parsed, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to create product.");
  }
}
