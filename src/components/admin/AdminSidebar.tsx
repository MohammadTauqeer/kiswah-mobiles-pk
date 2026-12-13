"use client";

import {
  Award,
  ExternalLink,
  FolderTree,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  Shield,
  ShoppingBag,
  TicketPercent,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { toast } from "sonner";
import { KiswahLogoMark } from "@/components/brand/KiswahLogoMark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { AdminRole } from "@/lib/jwt";
import { SHOP_NAME } from "@/lib/karachi-zones";
import { cn } from "@/lib/utils";

export interface AdminSidebarUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
}

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: readonly AdminRole[];
}

const NAV_ITEMS: readonly NavItem[] = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["SUPER_ADMIN", "CATALOG_MANAGER", "ORDER_MANAGER"],
  },
  {
    label: "Orders & Slips",
    href: "/admin/orders",
    icon: ShoppingBag,
    roles: ["SUPER_ADMIN", "ORDER_MANAGER"],
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
    roles: ["SUPER_ADMIN", "ORDER_MANAGER"],
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Package,
    roles: ["SUPER_ADMIN", "CATALOG_MANAGER"],
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: FolderTree,
    roles: ["SUPER_ADMIN", "CATALOG_MANAGER"],
  },
  {
    label: "Brands",
    href: "/admin/brands",
    icon: Award,
    roles: ["SUPER_ADMIN", "CATALOG_MANAGER"],
  },
  {
    label: "Hero Banners",
    href: "/admin/banners",
    icon: ImageIcon,
    roles: ["SUPER_ADMIN", "CATALOG_MANAGER"],
  },
  {
    label: "Coupons",
    href: "/admin/coupons",
    icon: TicketPercent,
    roles: ["SUPER_ADMIN", "CATALOG_MANAGER"],
  },
  {
    label: "FAQs",
    href: "/admin/faqs",
    icon: HelpCircle,
    roles: ["SUPER_ADMIN", "CATALOG_MANAGER"],
  },
  {
    label: "Reviews",
    href: "/admin/reviews",
    icon: MessageSquare,
    roles: ["SUPER_ADMIN", "CATALOG_MANAGER"],
  },
  {
    label: "Store Settings",
    href: "/admin/settings",
    icon: Settings,
    roles: ["SUPER_ADMIN"],
  },
  {
    label: "Staff & Audit Logs",
    href: "/admin/governance",
    icon: Shield,
    roles: ["SUPER_ADMIN"],
  },
];

function getRoleBadgeVariant(
  role: AdminRole,
): "emerald" | "default" | "secondary" {
  if (role === "SUPER_ADMIN") {
    return "emerald";
  }
  if (role === "CATALOG_MANAGER") {
    return "default";
  }
  return "secondary";
}

interface SidebarBodyProps {
  user: AdminSidebarUser;
  pathname: string;
  loggingOut: boolean;
  onLogout: () => Promise<void>;
  onNavigate?: () => void;
}

function SidebarBody({
  user,
  pathname,
  loggingOut,
  onLogout,
  onNavigate,
}: SidebarBodyProps): React.ReactElement {
  const visibleItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role),
  );

  return (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="border-b border-[#27272A] px-4 py-4">
          <Link
            href="/admin"
            onClick={onNavigate}
            className="flex items-center gap-2.5"
          >
            <KiswahLogoMark size={36} />
            <div>
              <p className="text-xs font-semibold tracking-wider uppercase text-[#10B981]">
                {SHOP_NAME}
              </p>
              <p className="text-base font-bold text-[#FAFAFA]">Admin CMS</p>
            </div>
          </Link>
          <div className="mt-3 flex flex-col gap-1.5 rounded-lg border border-[#27272A] bg-[#09090B] p-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-medium text-[#FAFAFA]">
                {user.name}
              </span>
              <Badge variant={getRoleBadgeVariant(user.role)} className="text-[10px]">
                {user.role}
              </Badge>
            </div>
            <span className="truncate text-[11px] text-[#A1A1AA]">
              {user.email}
            </span>
          </div>
        </div>

        <nav aria-label="Admin CMS navigation" className="space-y-1 p-3">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`) ||
                  (item.href === "/admin/governance" &&
                    pathname === "/admin/staff");

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "border border-[#6D28D9]/60 bg-[#6D28D9]/20 text-[#FAFAFA]"
                    : "border border-transparent text-[#A1A1AA] hover:border-[#10B981]/50 hover:bg-[#10B981]/10 hover:text-[#10B981]",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#27272A] p-3">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-lg border border-[#27272A] bg-[#09090B] px-3 py-2 text-xs font-medium text-[#A1A1AA] transition-colors hover:border-[#10B981] hover:text-[#10B981]"
        >
          <span>View Storefront</span>
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </Link>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full justify-start"
          onClick={onLogout}
          disabled={loggingOut}
        >
          <LogOut className="size-4" aria-hidden="true" />
          {loggingOut ? "Signing out..." : "Sign Out"}
        </Button>
      </div>
    </div>
  );
}

export function AdminSidebar({
  user,
}: {
  user: AdminSidebarUser;
}): React.ReactElement {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);

  async function handleLogout(): Promise<void> {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.success("Signed out of Admin CMS.");
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="print:hidden hidden w-64 shrink-0 border-r border-[#27272A] bg-[#111116] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          <SidebarBody
            user={user}
            pathname={pathname}
            loggingOut={loggingOut}
            onLogout={handleLogout}
          />
        </div>
      </aside>

      {/* Mobile Topbar & Drawer */}
      <header className="print:hidden sticky top-0 z-30 flex items-center justify-between border-b border-[#27272A] bg-[#111116]/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div className="flex items-center gap-2">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Open admin navigation"
              >
                <Menu className="size-4" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="dark w-72 p-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Admin Navigation</SheetTitle>
                <SheetDescription>
                  Navigate across Kiswah-Mobiles.PK CMS sections.
                </SheetDescription>
              </SheetHeader>
              <SidebarBody
                user={user}
                pathname={pathname}
                loggingOut={loggingOut}
                onLogout={handleLogout}
                onNavigate={() => setMobileOpen(false)}
              />
            </SheetContent>
          </Sheet>
          <div className="flex items-center gap-2">
            <KiswahLogoMark size={28} />
            <div>
              <p className="text-xs font-semibold text-[#10B981]">{SHOP_NAME}</p>
              <p className="text-sm font-bold text-[#FAFAFA]">Admin CMS</p>
            </div>
          </div>
        </div>

        <Badge variant={getRoleBadgeVariant(user.role)} className="text-[10px]">
          {user.role}
        </Badge>
      </header>
    </>
  );
}
