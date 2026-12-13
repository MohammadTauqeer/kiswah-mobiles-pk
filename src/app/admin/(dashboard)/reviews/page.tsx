import type { Metadata } from "next";
import { redirect } from "next/navigation";
import * as React from "react";
import { AdminForbiddenView } from "@/components/admin/AdminForbiddenView";
import {
  ReviewsManager,
  type AdminReviewItem,
} from "@/components/admin/ReviewsManager";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Admin Reviews Moderation",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage(): Promise<React.ReactElement> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  if (user.role !== "SUPER_ADMIN" && user.role !== "CATALOG_MANAGER") {
    return <AdminForbiddenView requiredRoles="SUPER_ADMIN or CATALOG_MANAGER" />;
  }

  const rows = await prisma.productReview.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      product: { select: { id: true, title: true, slug: true } },
    },
  });

  const reviews: AdminReviewItem[] = rows.map((r) => ({
    id: r.id,
    productId: r.productId,
    productTitle: r.product.title,
    productSlug: r.product.slug,
    authorName: r.authorName,
    rating: r.rating,
    comment: r.comment,
    isVerifiedPurchase: r.isVerifiedPurchase,
    isApproved: r.isApproved,
    createdAt: r.createdAt.toISOString(),
  }));

  return <ReviewsManager initialReviews={reviews} />;
}
