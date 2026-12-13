"use client";

import { AlertTriangle, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { KiswahLogoMark } from "@/components/brand/KiswahLogoMark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isAdminRole, type SessionUserRole } from "@/lib/jwt";
import { SHOP_ADDRESS, SHOP_NAME } from "@/lib/karachi-zones";

export function AdminLoginForm(): React.ReactElement {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const errorParam = searchParams.get("error");

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(
    errorParam === "forbidden"
      ? "Your account does not have Admin CMS permissions."
      : null,
  );

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as {
        message?: string;
        user?: { role: SessionUserRole; name: string };
      };

      if (!res.ok || !data.user) {
        const msg = data.message ?? "Invalid admin credentials.";
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      if (!isAdminRole(data.user.role)) {
        await fetch("/api/auth/logout", { method: "POST" });
        const msg =
          "Customer accounts cannot access the Admin CMS. Please sign in with a staff role.";
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      toast.success(`Welcome back, ${data.user.name}.`);
      const safeTarget =
        redirectParam &&
        redirectParam.startsWith("/admin") &&
        !redirectParam.startsWith("/admin/login")
          ? redirectParam
          : "/admin";
      router.push(safeTarget);
      router.refresh();
    } catch {
      const msg = "Network error while signing in.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090B] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#27272A] bg-[#111116] p-6 shadow-2xl sm:p-8">
        <div className="flex items-center gap-3">
          <KiswahLogoMark size={44} />
          <div>
            <p className="text-xs font-semibold tracking-wider uppercase text-[#10B981]">
              {SHOP_NAME}
            </p>
            <h1 className="text-xl font-bold text-[#FAFAFA]">
              Admin CMS Sign In
            </h1>
          </div>
        </div>

        <p className="mt-3 text-sm text-[#A1A1AA]">
          Role-protected control plane for catalog, Karachi order fulfillment,
          payment receipt verification, and store governance.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-sm text-[#FCA5A5]"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-email">Staff Email</Label>
            <Input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@kiswah-mobiles.pk"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              required
              minLength={6}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter staff password"
            />
          </div>

          <Button
            type="submit"
            variant="emerald"
            className="w-full"
            disabled={loading}
          >
            <Lock className="size-4" aria-hidden="true" />
            {loading ? "Signing in..." : "Sign In to Admin CMS"}
          </Button>
        </form>

        <div className="mt-6 border-t border-[#27272A] pt-4 text-center text-xs text-[#A1A1AA]">
          <p>{SHOP_ADDRESS}</p>
          <Link
            href="/"
            className="mt-2 inline-block text-[#A78BFA] hover:text-[#10B981] transition-colors"
          >
            Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
