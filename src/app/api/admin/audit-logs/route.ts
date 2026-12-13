import { NextRequest, NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { AuditService } from "@/services/audit.service";

export async function GET(request: NextRequest): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN"]);
    const rawLimit = request.nextUrl.searchParams.get("limit");
    const limit = rawLimit ? Number(rawLimit) || 50 : 50;
    const logs = await AuditService.listRecent(limit);

    return NextResponse.json({ logs }, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to load audit logs.");
  }
}
