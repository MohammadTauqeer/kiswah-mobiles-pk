import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface AdminForbiddenViewProps {
  requiredRoles: string;
}

export function AdminForbiddenView({
  requiredRoles,
}: AdminForbiddenViewProps): React.ReactElement {
  return (
    <Card className="mx-auto max-w-lg border-[#EF4444]/40">
      <CardContent className="flex flex-col items-center p-8 text-center">
        <div className="flex size-12 items-center justify-center rounded-full border border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-[#FAFAFA]">
          Restricted Admin Section
        </h1>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          This section requires <span className="font-mono text-[#FAFAFA]">{requiredRoles}</span> permissions. Your current staff role does not have access.
        </p>
        <Button asChild variant="outline" className="mt-6">
          <Link href="/admin">Return to Overview</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
