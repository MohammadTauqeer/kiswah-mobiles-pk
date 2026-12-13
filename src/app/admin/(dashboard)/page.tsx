import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import * as React from "react";
import { KpiCards } from "@/components/admin/KpiCards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCurrentUser } from "@/lib/auth";
import { formatPkr } from "@/lib/currency";
import { isAdminRole, type AdminRole } from "@/lib/jwt";
import { SHOP_ADDRESS } from "@/lib/karachi-zones";
import { AdminAnalyticsService } from "@/services/admin-analytics.service";

export const metadata: Metadata = {
  title: "Admin Dashboard Overview",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage(): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  const role = user.role as AdminRole;
  const summary = await AdminAnalyticsService.getDashboardSummary(role);
  const canViewOrders = role === "SUPER_ADMIN" || role === "ORDER_MANAGER";
  const canViewCatalog = role === "SUPER_ADMIN" || role === "CATALOG_MANAGER";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Kiswah-Mobiles.PK Operations
          </p>
          <h1 className="text-2xl font-bold text-[#FAFAFA] sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Origin Hub: {SHOP_ADDRESS}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canViewCatalog && (
            <Button asChild variant="emerald" size="sm">
              <Link href="/admin/products/new">+ Add Product</Link>
            </Button>
          )}
          {canViewOrders && (
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/orders">View Orders Queue</Link>
            </Button>
          )}
        </div>
      </div>

      <KpiCards summary={summary} role={role} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {canViewOrders && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Recent Orders</CardTitle>
              <Link
                href="/admin/orders"
                className="text-xs font-medium text-[#10B981] hover:underline"
              >
                View all
              </Link>
            </CardHeader>
            <CardContent>
              {summary.recentOrders.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#A1A1AA]">
                  No customer orders placed yet.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Payment</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.recentOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs">
                          <Link
                            href={`/admin/orders?q=${encodeURIComponent(order.orderNumber)}`}
                            className="text-[#A78BFA] hover:text-[#10B981]"
                          >
                            {order.orderNumber}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <div className="text-xs font-medium">
                            {order.customerName}
                          </div>
                          <div className="text-[11px] text-[#A1A1AA]">
                            {order.customerPhone}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              order.paymentStatus === "VERIFIED"
                                ? "emerald"
                                : order.paymentStatus === "REJECTED"
                                  ? "destructive"
                                  : "secondary"
                            }
                            className="text-[10px]"
                          >
                            {order.paymentMethod}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-[10px]">
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-semibold text-[#10B981]">
                          {formatPkr(order.totalPkr)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}

        {canViewCatalog && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="text-base">Low-Stock Alerts</CardTitle>
              <Link
                href="/admin/products"
                className="text-xs font-medium text-[#10B981] hover:underline"
              >
                Manage stock
              </Link>
            </CardHeader>
            <CardContent>
              {summary.lowStockVariants.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#A1A1AA]">
                  All active product variants are above their low-stock
                  thresholds.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product / Variant</TableHead>
                      <TableHead>SKU</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="text-right">Stock</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.lowStockVariants.map((item) => (
                      <TableRow key={item.variantId}>
                        <TableCell>
                          <Link
                            href={`/admin/products/${item.productId}`}
                            className="text-xs font-medium text-[#FAFAFA] hover:text-[#10B981]"
                          >
                            {item.productTitle}
                          </Link>
                          <div className="text-[11px] text-[#A1A1AA]">
                            {item.variantName}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-[#A1A1AA]">
                          {item.sku}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs">
                          {formatPkr(item.pricePkr)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge
                            variant={
                              item.stock === 0 ? "destructive" : "default"
                            }
                            className="font-mono text-[10px]"
                          >
                            {item.stock} / {item.lowStockThreshold}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
