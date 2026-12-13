import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";

export const metadata: Metadata = {
  title: "Admin CMS Login",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLoginPage(): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (user && isAdminRole(user.role)) {
    redirect("/admin");
  }

  return (
    <div className="dark">
      <React.Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#09090B] text-sm text-[#A1A1AA]">
            Loading Admin Sign In...
          </div>
        }
      >
        <AdminLoginForm />
      </React.Suspense>
    </div>
  );
}
