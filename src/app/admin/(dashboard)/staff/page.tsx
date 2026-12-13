import type { Metadata } from "next";
import * as React from "react";
import AdminGovernancePage from "@/app/admin/(dashboard)/governance/page";

export const metadata: Metadata = {
  title: "Admin Staff Governance",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminStaffPage(): Promise<React.ReactElement> {
  return AdminGovernancePage();
}
