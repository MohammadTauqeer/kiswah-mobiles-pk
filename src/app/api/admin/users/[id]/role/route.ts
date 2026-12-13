import { NextResponse } from "next/server";
import { handleAdminApiError } from "@/lib/api-error";
import { requireAdminRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateUserRoleSchema } from "@/schemas/auth.schema";
import { AuditService } from "@/services/audit.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    await requireAdminRole(["SUPER_ADMIN"]);
    const { id } = await context.params;

    const user = await prisma.user.findUnique({
      where: { id },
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

    if (!user) {
      return NextResponse.json(
        { code: "NOT_FOUND", message: "User not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        user: {
          ...user,
          createdAt: user.createdAt.toISOString(),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    return handleAdminApiError(error, "Unable to load user account.");
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const actor = await requireAdminRole(["SUPER_ADMIN"]);
    const { id } = await context.params;
    const body: unknown = await request.json();
    const parsed = updateUserRoleSchema.parse(body);

    if (id === actor.id && (parsed.role !== "SUPER_ADMIN" || parsed.isActive === false)) {
      return NextResponse.json(
        {
          code: "CONFLICT",
          message:
            "You cannot demote or deactivate your own SUPER_ADMIN account.",
        },
        { status: 409 },
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id },
        data: {
          role: parsed.role,
          ...(parsed.isActive !== undefined
            ? { isActive: parsed.isActive }
            : {}),
        },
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

      await AuditService.record(
        {
          actorId: actor.id,
          actorEmail: actor.email,
          action: "USER_RBAC_UPDATED",
          entityType: "User",
          entityId: user.id,
          summary: `Updated ${user.email} to role ${user.role} (${user.isActive ? "Active" : "Suspended"})`,
          metadata: {
            targetEmail: user.email,
            role: user.role,
            isActive: user.isActive,
          },
        },
        tx,
      );

      return user;
    });

    return NextResponse.json(
      {
        user: {
          ...updated,
          createdAt: updated.createdAt.toISOString(),
        },
      },
      { status: 200 },
    );
  } catch (error) {
    return handleAdminApiError(error, "Unable to update staff role.");
  }
}
