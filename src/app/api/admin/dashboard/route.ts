import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import type { AdminRole } from "@/lib/jwt";
import { AdminAnalyticsService } from "@/services/admin-analytics.service";

export async function GET(): Promise<NextResponse> {
  try {
    const user = await requireAdminRole([
      "SUPER_ADMIN",
      "CATALOG_MANAGER",
      "ORDER_MANAGER",
    ]);

    const summary = await AdminAnalyticsService.getDashboardSummary(
      user.role as AdminRole,
    );

    return NextResponse.json(summary, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to load admin dashboard KPIs.");
  }
}
