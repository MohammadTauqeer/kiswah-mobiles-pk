import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";
import { AdminForbiddenView } from "@/components/admin/AdminForbiddenView";
import {
  GovernanceManager,
  type AdminUserAccountDTO,
} from "@/components/admin/GovernanceManager";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import { AuditService } from "@/services/audit.service";

export const metadata: Metadata = {
  title: "Admin Staff & Audit Governance",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminGovernancePage(): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  if (user.role !== "SUPER_ADMIN") {
    return <AdminForbiddenView requiredRoles="SUPER_ADMIN" />;
  }

  const [rawUsers, logs] = await Promise.all([
    prisma.user.findMany({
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
    }),
    AuditService.listRecent(100),
  ]);

  const users: AdminUserAccountDTO[] = rawUsers.map((u) => ({
    ...u,
    createdAt: u.createdAt.toISOString(),
  }));

  return (
    <GovernanceManager
      currentActorId={user.id}
      initialUsers={users}
      initialLogs={logs}
    />
  );
}
