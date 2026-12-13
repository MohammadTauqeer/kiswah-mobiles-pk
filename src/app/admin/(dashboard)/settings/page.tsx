import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";
import { AdminForbiddenView } from "@/components/admin/AdminForbiddenView";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";
import { StoreSettingsService } from "@/services/settings.service";

export const metadata: Metadata = {
  title: "Admin Store Settings",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage(): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  if (user.role !== "SUPER_ADMIN") {
    return <AdminForbiddenView requiredRoles="SUPER_ADMIN" />;
  }

  const settings = await StoreSettingsService.getPublicSettings();
  return <SettingsForm initialSettings={settings} />;
}
