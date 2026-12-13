"use client";

import { OrderStatus } from "@prisma/client";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Printer,
  Search,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { PaymentVerifyDialog } from "@/components/admin/PaymentVerifyDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPkr } from "@/lib/currency";
import type {
  AdminOrderDTO,
  PaginatedAdminOrdersDTO,
} from "@/services/order.service";

interface OrderTableProps {
  initialOrders: PaginatedAdminOrdersDTO;
  initialQuery?: string;
}

const NEXT_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PACKED", "CANCELLED"],
  PACKED: ["DISPATCHED", "CANCELLED"],
  DISPATCHED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

function statusBadgeVariant(
  status: OrderStatus,
): "emerald" | "default" | "destructive" | "secondary" {
  if (status === "DELIVERED") {
    return "emerald";
  }
  if (status === "CANCELLED") {
    return "destructive";
  }
  if (status === "PENDING") {
    return "secondary";
  }
  return "default";
}

export function OrderTable({
  initialOrders,
  initialQuery = "",
}: OrderTableProps): React.ReactElement {
  const [data, setData] = React.useState<PaginatedAdminOrdersDTO>(initialOrders);
  const [q, setQ] = React.useState(initialQuery);
  const [status, setStatus] = React.useState("ALL");
  const [paymentMethod, setPaymentMethod] = React.useState("ALL");
  const [paymentStatus, setPaymentStatus] = React.useState("ALL");
  const [fulfillmentType, setFulfillmentType] = React.useState("ALL");
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(false);
  const [busyId, setBusyId] = React.useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] =
    React.useState<AdminOrderDTO | null>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  const fetchOrders = React.useCallback(
    async (overrides: {
      nextQ?: string;
      nextStatus?: string;
      nextMethod?: string;
      nextPayStatus?: string;
      nextFulfillment?: string;
      nextPage?: number;
    }): Promise<void> => {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        const qVal = overrides.nextQ ?? q;
        const stVal = overrides.nextStatus ?? status;
        const pmVal = overrides.nextMethod ?? paymentMethod;
        const psVal = overrides.nextPayStatus ?? paymentStatus;
        const ftVal = overrides.nextFulfillment ?? fulfillmentType;
        const pVal = overrides.nextPage ?? page;

        if (qVal.trim()) {
          sp.set("q", qVal.trim());
        }
        if (stVal !== "ALL") {
          sp.set("status", stVal);
        }
        if (pmVal !== "ALL") {
          sp.set("paymentMethod", pmVal);
        }
        if (psVal !== "ALL") {
          sp.set("paymentStatus", psVal);
        }
        if (ftVal !== "ALL") {
          sp.set("fulfillmentType", ftVal);
        }
        sp.set("page", String(pVal));
        sp.set("limit", "25");

        const res = await fetch(`/api/admin/orders?${sp.toString()}`);
        if (!res.ok) {
          toast.error("Unable to fetch orders.");
          return;
        }
        const json = (await res.json()) as PaginatedAdminOrdersDTO;
        setData(json);
      } catch {
        toast.error("Network error loading orders.");
      } finally {
        setLoading(false);
      }
    },
    [q, status, paymentMethod, paymentStatus, fulfillmentType, page],
  );

  function handleSearch(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    setPage(1);
    void fetchOrders({ nextPage: 1 });
  }

  async function handleStatusTransition(
    order: AdminOrderDTO,
    nextStatus: OrderStatus,
  ): Promise<void> {
    if (
      nextStatus === "CANCELLED" &&
      !window.confirm(
        `Cancel order ${order.orderNumber}? Reserved stock will be atomically restored.`,
      )
    ) {
      return;
    }

    setBusyId(order.id);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nextStatus }),
      });
      const json = (await res.json()) as {
        message?: string;
        order?: AdminOrderDTO;
      };
      if (!res.ok || !json.order) {
        toast.error(json.message ?? "Unable to update order status.");
        return;
      }

      setData((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.id === order.id ? json.order! : item,
        ),
      }));
      toast.success(
        nextStatus === "CANCELLED"
          ? `Order ${order.orderNumber} cancelled and stock restored.`
          : `Order ${order.orderNumber} moved to ${nextStatus}.`,
      );
    } catch {
      toast.error("Network error updating order status.");
    } finally {
      setBusyId(null);
    }
  }

  function handleOrderUpdated(updated: AdminOrderDTO): void {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === updated.id ? updated : item,
      ),
    }));
    setSelectedOrder(updated);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
          Karachi Fulfillment & Verification
        </p>
        <h1 className="text-2xl font-bold text-[#FAFAFA]">
          Orders ({data.total.toLocaleString("en-US")})
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          Verify Bank Transfer, Raast, Easypaisa & JazzCash receipts, advance
          order stages, restore stock on cancellation, and print COD slips.
        </p>
      </div>

      <Card>
        <CardContent className="p-4">
          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 gap-3 md:grid-cols-6"
          >
            <div className="relative md:col-span-2">
              <Search
                className="absolute top-3 left-3 size-4 text-[#A1A1AA]"
                aria-hidden="true"
              />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Order ID (KSW-...), phone, customer, Txn ID..."
                className="pl-9"
              />
            </div>

            <Select
              value={status}
              onValueChange={(val) => {
                setStatus(val);
                setPage(1);
                void fetchOrders({ nextStatus: val, nextPage: 1 });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                <SelectItem value="PACKED">Packed</SelectItem>
                <SelectItem value="DISPATCHED">Dispatched</SelectItem>
                <SelectItem value="DELIVERED">Delivered</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={paymentMethod}
              onValueChange={(val) => {
                setPaymentMethod(val);
                setPage(1);
                void fetchOrders({ nextMethod: val, nextPage: 1 });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Payments</SelectItem>
                <SelectItem value="COD">COD</SelectItem>
                <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                <SelectItem value="RAAST">Raast</SelectItem>
                <SelectItem value="EASYPAISA">Easypaisa</SelectItem>
                <SelectItem value="JAZZCASH">JazzCash</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={paymentStatus}
              onValueChange={(val) => {
                setPaymentStatus(val);
                setPage(1);
                void fetchOrders({ nextPayStatus: val, nextPage: 1 });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Verification" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Verification</SelectItem>
                <SelectItem value="PENDING_VERIFICATION">
                  Pending Receipt Check
                </SelectItem>
                <SelectItem value="VERIFIED">Verified</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
                <SelectItem value="NOT_REQUIRED">COD (Not Required)</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex gap-2">
              <Select
                value={fulfillmentType}
                onValueChange={(val) => {
                  setFulfillmentType(val);
                  setPage(1);
                  void fetchOrders({ nextFulfillment: val, nextPage: 1 });
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Fulfillment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Modes</SelectItem>
                  <SelectItem value="KARACHI_DELIVERY">
                    Karachi Delivery
                  </SelectItem>
                  <SelectItem value="STORE_PICKUP">Store Pickup</SelectItem>
                </SelectContent>
              </Select>
              <Button type="submit" variant="secondary" disabled={loading}>
                Go
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {data.items.length === 0 ? (
            <p className="p-12 text-center text-sm text-[#A1A1AA]">
              No orders match your filter criteria.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer / Zone</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Fulfillment Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((order) => {
                  const transitions = NEXT_TRANSITIONS[order.status];
                  return (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div className="font-mono text-xs font-semibold text-[#A78BFA]">
                          {order.orderNumber}
                        </div>
                        <div className="text-[11px] text-[#A1A1AA]">
                          {new Date(order.createdAt).toLocaleString("en-PK", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="text-xs font-medium text-[#FAFAFA]">
                          {order.customerName}
                        </div>
                        <div className="font-mono text-[11px] text-[#A1A1AA]">
                          {order.customerPhone}
                        </div>
                        <div className="text-[11px] text-[#10B981]">
                          {order.fulfillmentType === "STORE_PICKUP"
                            ? "Store Pickup (Rs. 0)"
                            : order.karachiZone ?? "Karachi"}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-medium text-[#FAFAFA]">
                            {order.paymentMethod}
                          </span>
                          <Badge
                            variant={
                              order.paymentStatus === "VERIFIED"
                                ? "emerald"
                                : order.paymentStatus === "REJECTED"
                                  ? "destructive"
                                  : "secondary"
                            }
                            className="w-fit text-[10px]"
                          >
                            {order.paymentStatus}
                          </Badge>
                        </div>
                      </TableCell>

                      <TableCell className="font-mono text-xs font-semibold text-[#10B981]">
                        {formatPkr(order.totalPkr)}
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={statusBadgeVariant(order.status)}>
                            {order.status}
                          </Badge>
                          {transitions.length > 0 && (
                            <Select
                              value=""
                              disabled={busyId === order.id}
                              onValueChange={(nextVal) =>
                                void handleStatusTransition(
                                  order,
                                  nextVal as OrderStatus,
                                )
                              }
                            >
                              <SelectTrigger className="h-7 w-36 text-xs">
                                <SelectValue placeholder="Advance..." />
                              </SelectTrigger>
                              <SelectContent>
                                {transitions.map((nextOpt) => (
                                  <SelectItem key={nextOpt} value={nextOpt}>
                                    → {nextOpt}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedOrder(order);
                              setDialogOpen(true);
                            }}
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            Inspect
                          </Button>
                          <Button asChild variant="secondary" size="sm">
                            <Link href={`/admin/orders/${order.id}/slip`}>
                              <Printer className="size-3.5" aria-hidden="true" />
                              Slip
                            </Link>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {data.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-[#A1A1AA]">
          <span>
            Page {data.page} of {data.totalPages} ({data.total} orders)
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => {
                const next = page - 1;
                setPage(next);
                void fetchOrders({ nextPage: next });
              }}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              Prev
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= data.totalPages || loading}
              onClick={() => {
                const next = page + 1;
                setPage(next);
                void fetchOrders({ nextPage: next });
              }}
            >
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}

      <PaymentVerifyDialog
        order={selectedOrder}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onOrderUpdated={handleOrderUpdated}
      />
    </div>
  );
}
