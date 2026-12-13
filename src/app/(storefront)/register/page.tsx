import type { Metadata } from "next";
import * as React from "react";
import { CustomerAuthForm } from "@/components/storefront/CustomerAuthForm";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Create Customer Account",
};

export default function CustomerRegisterPage(): React.ReactElement {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-10">
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      }
    >
      <CustomerAuthForm mode="register" />
    </React.Suspense>
  );
}
