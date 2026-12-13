import { redirect } from "next/navigation";
import * as React from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole, type AdminRole } from "@/lib/jwt";

export const dynamic = "force-dynamic";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}): Promise<React.ReactElement> {
  const user = await getCurrentUser();

  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  return (
    <div className="dark min-h-screen bg-[#09090B] text-[#FAFAFA] lg:flex">
      <AdminSidebar
        user={{
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role as AdminRole,
        }}
      />
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 print:p-0">
        {children}
      </main>
    </div>
  );
}
