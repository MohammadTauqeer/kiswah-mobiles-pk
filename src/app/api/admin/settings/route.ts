import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { updateStoreSettingsSchema } from "@/schemas/settings.schema";
import { StoreSettingsService } from "@/services/settings.service";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN"]);
    const settings = await StoreSettingsService.getPublicSettings();
    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to load store settings.");
  }
}

export async function PUT(request: Request): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN"]);
    const body: unknown = await request.json();
    const parsed = updateStoreSettingsSchema.parse(body);

    const settings = await StoreSettingsService.updateSettings(parsed, {
      id: actor.id,
      email: actor.email,
    });

    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to update store settings.");
  }
}
