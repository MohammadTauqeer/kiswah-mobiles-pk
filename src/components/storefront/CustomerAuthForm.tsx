"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  isCheckoutRedirectPath,
  sanitizeRedirectPath,
} from "@/lib/auth-redirect";

interface CustomerAuthFormProps {
  mode: "login" | "register";
  redirectTo?: string | null;
  allowModeToggle?: boolean;
}

export function CustomerAuthForm({
  mode,
  redirectTo = null,
  allowModeToggle = false,
}: CustomerAuthFormProps): React.ReactElement {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeMode, setActiveMode] = React.useState<"login" | "register">(
    mode,
  );
  const isRegister = activeMode === "register";

  const resolvedRedirect = sanitizeRedirectPath(
    redirectTo ?? searchParams.get("redirect"),
  );
  const showCheckoutBanner = isCheckoutRedirectPath(resolvedRedirect);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? { name, email, phone, password }
        : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        toast.error(data.message ?? "Authentication failed.");
        return;
      }

      toast.success(
        isRegister
          ? "Account created! Welcome to Kiswah-Mobiles.PK."
          : "Signed in successfully.",
      );
      router.push(resolvedRedirect ?? "/account");
      router.refresh();
    } catch {
      toast.error("Network error during authentication.");
    } finally {
      setLoading(false);
    }
  }

  const redirectQuery = resolvedRedirect
    ? `?redirect=${encodeURIComponent(resolvedRedirect)}`
    : "";

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        {showCheckoutBanner && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#10B981]/45 bg-[#10B981]/10 p-3.5 text-xs text-[#047857] dark:text-[#6EE7B7]"
          >
            <ShoppingBag
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-foreground">
                Sign in required to complete checkout
              </p>
              <p className="mt-0.5 leading-relaxed">
                Please sign in or create an account to place your order. Your
                cart items remain saved and you will be redirected back to
                checkout automatically.
              </p>
            </div>
          </div>
        )}

        {allowModeToggle && (
          <div
            className="mb-5 grid grid-cols-2 gap-2 rounded-xl border border-border bg-secondary/70 p-1"
            role="tablist"
            aria-label="Account authentication mode"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isRegister}
              onClick={() => setActiveMode("login")}
              className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                !isRegister
                  ? "bg-[#10B981] text-white dark:text-[#09090B]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isRegister}
              onClick={() => setActiveMode("register")}
              className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                isRegister
                  ? "bg-[#10B981] text-white dark:text-[#09090B]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        <p className="text-xs font-semibold tracking-wider uppercase text-[#059669] dark:text-[#10B981]">
          Kiswah-Mobiles.PK Customer Portal
        </p>
        <h1 className="mt-1 text-2xl font-bold text-foreground">
          {isRegister ? "Create Customer Account" : "Sign In to Account"}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {isRegister
            ? "Create an account to complete checkout, save Karachi delivery addresses, and track all orders."
            : "Sign in to complete checkout, view past orders, and use saved Karachi addresses."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister && (
            <>
              <div className="space-y-2">
                <Label htmlFor="auth-name">Full Name</Label>
                <Input
                  id="auth-name"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Ayesha Khan"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="auth-phone">Pakistani Mobile Number</Label>
                <Input
                  id="auth-phone"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03001234567"
                />
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="auth-email">Email Address</Label>
            <Input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="auth-password">Password</Label>
            <Input
              id="auth-password"
              type="password"
              required
              minLength={isRegister ? 8 : 6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                isRegister ? "Minimum 8 characters" : "Enter password"
              }
            />
          </div>

          <Button
            type="submit"
            variant="emerald"
            disabled={loading}
            className="w-full"
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? showCheckoutBanner
                  ? "Create Account & Continue to Checkout"
                  : "Create Account"
                : showCheckoutBanner
                  ? "Sign In & Continue to Checkout"
                  : "Sign In"}
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          {isRegister ? (
            <>
              Already have an account?{" "}
              {allowModeToggle ? (
                <button
                  type="button"
                  onClick={() => setActiveMode("login")}
                  className="cursor-pointer text-[#059669] hover:underline dark:text-[#10B981]"
                >
                  Sign In
                </button>
              ) : (
                <Link
                  href={`/login${redirectQuery}`}
                  className="text-[#059669] hover:underline dark:text-[#10B981]"
                >
                  Sign In
                </Link>
              )}
            </>
          ) : (
            <>
              New to Kiswah-Mobiles.PK?{" "}
              {allowModeToggle ? (
                <button
                  type="button"
                  onClick={() => setActiveMode("register")}
                  className="cursor-pointer text-[#059669] hover:underline dark:text-[#10B981]"
                >
                  Create an account
                </button>
              ) : (
                <Link
                  href={`/register${redirectQuery}`}
                  className="text-[#059669] hover:underline dark:text-[#10B981]"
                >
                  Create an account
                </Link>
              )}
            </>
          )}
        </p>
      </div>
    </div>
  );
}
