import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { bannerInputSchema } from "@/schemas/catalog.schema";
import { BannerService } from "@/services/banner.service";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const banners = await BannerService.listAllBanners();
    return NextResponse.json({ banners }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to load hero banners.");
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN", "CATALOG_MANAGER"]);
    const body: unknown = await request.json();
    const parsed = bannerInputSchema.parse(body);
    const banner = await BannerService.createBanner(parsed, {
      id: actor.id,
      email: actor.email,
    });
    return NextResponse.json({ banner }, { status: 201 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to create hero banner.");
  }
}
