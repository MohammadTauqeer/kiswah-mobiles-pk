import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN"]);

    const users = await prisma.user.findMany({
      orderBy: [{ role: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        users: users.map((u) => ({
          ...u,
          createdAt: u.createdAt.toISOString(),
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    return handleAdminApiError(error, "Unable to list staff and user accounts.");
  }
}
