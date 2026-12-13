"use client";

import { CheckCircle2, EyeOff, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export interface AdminReviewItem {
  id: string;
  productId: string;
  productTitle: string;
  productSlug: string;
  authorName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: string;
}

interface ReviewsManagerProps {
  initialReviews: AdminReviewItem[];
}

export function ReviewsManager({
  initialReviews,
}: ReviewsManagerProps): React.ReactElement {
  const [items, setItems] = React.useState<AdminReviewItem[]>(initialReviews);
  const [filter, setFilter] = React.useState<"all" | "pending" | "approved">(
    "all",
  );
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const visibleItems = items.filter((rev) => {
    if (filter === "pending") {
      return !rev.isApproved;
    }
    if (filter === "approved") {
      return rev.isApproved;
    }
    return true;
  });

  async function toggleApproval(rev: AdminReviewItem): Promise<void> {
    setBusyId(rev.id);
    try {
      const nextApproved = !rev.isApproved;
      const res = await fetch(`/api/admin/reviews/${rev.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isApproved: nextApproved }),
      });
      const json = (await res.json()) as {
        message?: string;
        review?: AdminReviewItem;
      };
      if (!res.ok || !json.review) {
        toast.error(json.message ?? "Unable to update review.");
        return;
      }
      setItems((prev) =>
        prev.map((item) => (item.id === rev.id ? json.review! : item)),
      );
      toast.success(
        nextApproved
          ? "Review approved for public PDP display."
          : "Review hidden from public PDP.",
      );
    } catch {
      toast.error("Network error moderating review.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(rev: AdminReviewItem): Promise<void> {
    if (!window.confirm(`Delete review by ${rev.authorName}?`)) {
      return;
    }
    setBusyId(rev.id);
    try {
      const res = await fetch(`/api/admin/reviews/${rev.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const json = (await res.json()) as { message?: string };
        toast.error(json.message ?? "Unable to delete review.");
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== rev.id));
      toast.success("Review deleted.");
    } catch {
      toast.error("Network error deleting review.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Trust & Moderation
          </p>
          <h1 className="text-2xl font-bold text-[#FAFAFA]">
            Customer Reviews ({items.length})
          </h1>
          <p className="text-sm text-[#A1A1AA]">
            Approve authentic customer reviews before they appear on product
            detail pages.
          </p>
        </div>

        <Tabs
          value={filter}
          onValueChange={(v) => setFilter(v as "all" | "pending" | "approved")}
        >
          <TabsList>
            <TabsTrigger value="all">All ({items.length})</TabsTrigger>
            <TabsTrigger value="pending">
              Pending ({items.filter((r) => !r.isApproved).length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Approved ({items.filter((r) => r.isApproved).length})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card>
        <CardContent className="p-0">
          {visibleItems.length === 0 ? (
            <p className="p-10 text-center text-sm text-[#A1A1AA]">
              No reviews in this queue.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleItems.map((rev) => (
                  <TableRow key={rev.id}>
                    <TableCell>
                      <Link
                        href={`/products/${rev.productSlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-[#A78BFA] hover:text-[#10B981]"
                      >
                        {rev.productTitle}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs font-medium text-[#FAFAFA]">
                        {rev.authorName}
                      </div>
                      {rev.isVerifiedPurchase && (
                        <Badge variant="emerald" className="mt-0.5 text-[10px]">
                          Verified Buyer
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-[#FBBF24]">
                        <Star className="size-3.5 fill-current" aria-hidden="true" />
                        {rev.rating}/5
                      </span>
                    </TableCell>
                    <TableCell className="max-w-md text-xs text-[#D4D4D8]">
                      {rev.comment}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={rev.isApproved ? "emerald" : "secondary"}
                      >
                        {rev.isApproved ? "Approved" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          type="button"
                          variant={rev.isApproved ? "outline" : "emerald"}
                          size="sm"
                          disabled={busyId === rev.id}
                          onClick={() => toggleApproval(rev)}
                        >
                          {rev.isApproved ? (
                            <>
                              <EyeOff className="size-3.5" aria-hidden="true" />
                              Hide
                            </>
                          ) : (
                            <>
                              <CheckCircle2
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              Approve
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={busyId === rev.id}
                          onClick={() => handleDelete(rev)}
                          aria-label="Delete review"
                          className="text-[#FCA5A5] hover:text-[#EF4444]"
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
