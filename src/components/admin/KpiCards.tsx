import {
  AlertTriangle,
  Banknote,
  Clock,
  PackageCheck,
  ShoppingCart,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { formatPkr } from "@/lib/currency";
import type { AdminRole } from "@/lib/jwt";
import type { AdminDashboardSummaryDTO } from "@/services/admin-analytics.service";

interface KpiCardsProps {
  summary: AdminDashboardSummaryDTO;
  role: AdminRole;
}

export function KpiCards({ summary, role }: KpiCardsProps): React.ReactElement {
  const showOrders = role === "SUPER_ADMIN" || role === "ORDER_MANAGER";
  const showCatalog = role === "SUPER_ADMIN" || role === "CATALOG_MANAGER";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {showOrders && (
        <Card className="emerald-hover-surface">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Total Revenue
              </span>
              <Banknote className="size-4 text-[#10B981]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[#FAFAFA]">
              {formatPkr(summary.totalRevenuePkr)}
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Non-cancelled PKR orders
            </p>
          </CardContent>
        </Card>
      )}

      {showOrders && (
        <Card className="emerald-hover-surface">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Total Orders
              </span>
              <ShoppingCart className="size-4 text-[#A78BFA]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[#FAFAFA]">
              {summary.totalOrders.toLocaleString("en-US")}
            </p>
            <Link
              href="/admin/orders"
              className="mt-1 inline-block text-xs text-[#10B981] hover:underline"
            >
              Manage fulfillment queue →
            </Link>
          </CardContent>
        </Card>
      )}

      {showOrders && (
        <Card className="emerald-hover-surface">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Pending COD & Receipts
              </span>
              <Clock className="size-4 text-[#F59E0B]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[#FAFAFA]">
              {summary.pendingCodOrders + summary.pendingPaymentVerifications}
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              {summary.pendingCodOrders} COD pending ·{" "}
              {summary.pendingPaymentVerifications} receipt(s) to verify
            </p>
          </CardContent>
        </Card>
      )}

      {showCatalog && (
        <Card className="emerald-hover-surface">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Low-Stock Alerts
              </span>
              <AlertTriangle
                className={`size-4 ${summary.lowStockCount > 0 ? "text-[#EF4444]" : "text-[#10B981]"}`}
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[#FAFAFA]">
              {summary.lowStockCount}
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Variants at or below threshold
            </p>
          </CardContent>
        </Card>
      )}

      {showCatalog && (
        <Card className="emerald-hover-surface">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Active Products
              </span>
              <PackageCheck className="size-4 text-[#10B981]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-[#FAFAFA]">
              {summary.totalActiveProducts.toLocaleString("en-US")}
            </p>
            <Link
              href="/admin/products"
              className="mt-1 inline-block text-xs text-[#10B981] hover:underline"
            >
              Browse & edit catalog →
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
