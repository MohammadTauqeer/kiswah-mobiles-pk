import { NextRequest, NextResponse } from "next/server";
import { productSearchQuerySchema } from "@/schemas/catalog.schema";
import { ProductService } from "@/services/product.service";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    const sp = request.nextUrl.searchParams;
    const rawParams = {
      q: sp.get("q") ?? undefined,
      category: sp.get("category") ?? undefined,
      brand: sp.get("brand") ?? undefined,
      minPrice: sp.get("minPrice") ?? undefined,
      maxPrice: sp.get("maxPrice") ?? undefined,
      badge: sp.get("badge") ?? undefined,
      inStock: sp.get("inStock") ?? undefined,
      featured: sp.get("featured") ?? undefined,
      flashDeal: sp.get("flashDeal") ?? undefined,
      sort: sp.get("sort") ?? undefined,
      page: sp.get("page") ?? undefined,
      limit: sp.get("limit") ?? undefined,
    };

    const parsed = productSearchQuerySchema.safeParse(rawParams);
    if (!parsed.success) {
      return NextResponse.json(
        {
          code: "VALIDATION_ERROR",
          message: "Invalid catalog filter parameters.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const result = await ProductService.searchProducts(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      { code: "INTERNAL_ERROR", message: "Unable to query catalog products." },
      { status: 500 },
    );
  }
}
