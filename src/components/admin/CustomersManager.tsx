"use client";

import { ChevronLeft, ChevronRight, Search, ShoppingBag, Users } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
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
import type { PaginatedAdminCustomersDTO } from "@/services/customer.service";

interface CustomersManagerProps {
  initialCustomers: PaginatedAdminCustomersDTO;
}

export function CustomersManager({
  initialCustomers,
}: CustomersManagerProps): React.ReactElement {
  const [data, setData] =
    React.useState<PaginatedAdminCustomersDTO>(initialCustomers);
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState<"ALL" | "ACTIVE" | "SUSPENDED">(
    "ALL",
  );
  const [page, setPage] = React.useState(1);
  const [loading, setLoading] = React.useState(false);

  const fetchCustomers = React.useCallback(
    async (overrides: {
      nextQ?: string;
      nextStatus?: "ALL" | "ACTIVE" | "SUSPENDED";
      nextPage?: number;
    }): Promise<void> => {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        const qVal = overrides.nextQ ?? q;
        const stVal = overrides.nextStatus ?? status;
        const pVal = overrides.nextPage ?? page;

        if (qVal.trim()) {
          sp.set("q", qVal.trim());
        }
        sp.set("status", stVal);
        sp.set("page", String(pVal));
        sp.set("limit", "25");

        const res = await fetch(`/api/admin/customers?${sp.toString()}`);
        if (!res.ok) {
          toast.error("Unable to load registered customers.");
          return;
        }
        const json = (await res.json()) as PaginatedAdminCustomersDTO;
        setData(json);
      } catch {
        toast.error("Network error loading customers.");
      } finally {
        setLoading(false);
      }
    },
    [q, status, page],
  );

  function handleSearch(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    setPage(1);
    void fetchCustomers({ nextPage: 1 });
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
          Customer Directory
        </p>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-[#FAFAFA]">
          <Users className="size-6 text-[#10B981]" aria-hidden="true" />
          Registered Customers ({data.total.toLocaleString("en-US")})
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          View registered CUSTOMER accounts, order counts, total PKR spend, and
          recent order activity.
        </p>
      </div>

      <Card>
        <CardContent className="p-4">
          <form
            onSubmit={handleSearch}
            className="grid grid-cols-1 gap-3 md:grid-cols-4"
          >
            <div className="relative md:col-span-2">
              <Search
                className="absolute top-3 left-3 size-4 text-[#A1A1AA]"
                aria-hidden="true"
              />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search customer name, email, or phone..."
                className="pl-9"
              />
            </div>

            <Select
              value={status}
              onValueChange={(val) => {
                const nextStatus = val as "ALL" | "ACTIVE" | "SUSPENDED";
                setStatus(nextStatus);
                setPage(1);
                void fetchCustomers({ nextStatus, nextPage: 1 });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Account Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Accounts</SelectItem>
                <SelectItem value="ACTIVE">Active Only</SelectItem>
                <SelectItem value="SUSPENDED">Suspended Only</SelectItem>
              </SelectContent>
            </Select>

            <Button type="submit" variant="secondary" disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {data.items.length === 0 ? (
            <p className="p-12 text-center text-sm text-[#A1A1AA]">
              No registered customer accounts match your criteria.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Orders</TableHead>
                  <TableHead>Total Spent</TableHead>
                  <TableHead>Last Order</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Orders Queue</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div className="text-sm font-medium text-[#FAFAFA]">
                        {customer.name}
                      </div>
                      <div className="text-xs text-[#A1A1AA]">
                        {customer.email}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-[#D4D4D8]">
                      {customer.phone ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={customer.orderCount > 0 ? "emerald" : "secondary"}
                        className="font-mono"
                      >
                        {customer.orderCount}{" "}
                        {customer.orderCount === 1 ? "order" : "orders"}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold text-[#10B981]">
                      {formatPkr(customer.totalSpentPkr)}
                    </TableCell>
                    <TableCell className="text-xs text-[#A1A1AA]">
                      {customer.lastOrderAt
                        ? new Date(customer.lastOrderAt).toLocaleDateString(
                            "en-PK",
                            { dateStyle: "medium" },
                          )
                        : "No orders yet"}
                    </TableCell>
                    <TableCell className="text-xs text-[#A1A1AA]">
                      {new Date(customer.createdAt).toLocaleDateString("en-PK", {
                        dateStyle: "medium",
                      })}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={customer.isActive ? "emerald" : "destructive"}
                      >
                        {customer.isActive ? "Active" : "Suspended"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {customer.orderCount > 0 && customer.phone ? (
                        <Button asChild variant="outline" size="sm">
                          <Link
                            href={`/admin/orders?q=${encodeURIComponent(customer.phone)}`}
                          >
                            <ShoppingBag
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            View Orders
                          </Link>
                        </Button>
                      ) : (
                        <span className="text-xs text-[#71717A]">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {data.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-[#A1A1AA]">
          <span>
            Page {data.page} of {data.totalPages} ({data.total} customers)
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
                void fetchCustomers({ nextPage: next });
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
                void fetchCustomers({ nextPage: next });
              }}
            >
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
