"use client";

import { AlertTriangle } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function AdminDashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}): React.ReactElement {
  return (
    <Card className="mx-auto max-w-lg border-[#EF4444]/40">
      <CardContent className="flex flex-col items-center p-8 text-center">
        <AlertTriangle className="size-8 text-[#EF4444]" aria-hidden="true" />
        <h2 className="mt-4 text-lg font-bold text-[#FAFAFA]">
          Admin CMS Error
        </h2>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          {error.message || "Something went wrong while loading this admin view."}
        </p>
        <Button type="button" variant="emerald" className="mt-6" onClick={reset}>
          Try Again
        </Button>
      </CardContent>
    </Card>
  );
}
