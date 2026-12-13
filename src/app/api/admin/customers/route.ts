import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { CustomerService } from "@/services/customer.service";

export async function GET(request: Request): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN", "ORDER_MANAGER"]);
    const url = new URL(request.url);
    const sp = url.searchParams;

    const result = await CustomerService.listCustomers({
      q: sp.get("q") ?? undefined,
      status: (sp.get("status") as "ALL" | "ACTIVE" | "SUSPENDED" | null) ?? "ALL",
      page: sp.get("page") ? Number(sp.get("page")) : 1,
      limit: sp.get("limit") ? Number(sp.get("limit")) : 25,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleAdminApiError(error, "Unable to list registered customers.");
  }
}
