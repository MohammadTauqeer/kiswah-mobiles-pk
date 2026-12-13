import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";
import { AdminForbiddenView } from "@/components/admin/AdminForbiddenView";
import { BannersManager } from "@/components/admin/BannersManager";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";
import { BannerService } from "@/services/banner.service";

export const metadata: Metadata = {
  title: "Admin Hero Banners",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminBannersPage(): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "CATALOG_MANAGER") {
    return <AdminForbiddenView requiredRoles="SUPER_ADMIN or CATALOG_MANAGER" />;
  }

  const banners = await BannerService.listAllBanners();
  return <BannersManager initialBanners={banners} />;
}
